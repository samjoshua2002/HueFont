import type { FastifyInstance } from "fastify";
import { ZipArchive } from "archiver";
import PQueue from "p-queue";
import { safeFetch, ScanError } from "../net/safe-fetch";

const ALLOWED_TYPES = /^(image\/|font\/|application\/(font-|x-font-|vnd\.ms-fontobject|octet-stream))/;
const ASSET_EXT = /\.(png|jpe?g|gif|webp|avif|svg|ico|bmp|woff2?|ttf|otf|eot)(\?|#|$)/i;

function safeFilename(name: string): string {
  return name.replace(/[^\w.\-() ]+/g, "_").replace(/^\.+/, "").slice(0, 120) || "file";
}

export async function assetRoutes(app: FastifyInstance) {
  /** Proxy one image or font file so the browser can display, measure or zip it. */
  app.get<{ Querystring: { url?: string; download?: string; name?: string } }>(
    "/v1/asset",
    { config: { rateLimit: { max: 240, timeWindow: "1 minute" } } },
    async (req, reply) => {
      let target: URL;
      try {
        target = new URL(req.query.url ?? "");
      } catch {
        throw new ScanError("invalid_url", "Missing or invalid url.");
      }
      const file = await safeFetch(target, { maxBytes: 15 * 1024 * 1024, timeoutMs: 15_000 });
      const type = file.contentType.split(";")[0].trim();
      if (!ALLOWED_TYPES.test(type) && !ASSET_EXT.test(target.pathname)) {
        throw new ScanError("fetch_failed", "Only images and fonts can be fetched.", 415);
      }
      reply
        .header("content-type", type || "application/octet-stream")
        .header("cache-control", "public, max-age=86400, immutable")
        .header("x-content-type-options", "nosniff")
        // Stop SVGs from running scripts if someone opens the proxy URL directly.
        .header("content-security-policy", "default-src 'none'; style-src 'unsafe-inline'; sandbox")
        .header("cross-origin-resource-policy", "cross-origin");
      if (req.query.download) {
        const name = safeFilename(req.query.name ?? target.pathname.split("/").pop() ?? "asset");
        reply.header("content-disposition", `attachment; filename="${name}"`);
      }
      return reply.send(file.body);
    },
  );

  /** Bundle chosen assets plus generated files (palette, tokens) into one ZIP. */
  app.post<{
    Body: { name?: string; assets?: { url: string; name: string; folder?: string }[]; files?: Record<string, string> };
  }>("/v1/zip", { config: { rateLimit: { max: 10, timeWindow: "1 minute" } }, bodyLimit: 8 * 1024 * 1024 }, async (req, reply) => {
    const assets = (req.body?.assets ?? []).slice(0, 200);
    const files = req.body?.files ?? {};
    const zipName = safeFilename((req.body?.name ?? "brand-kit").replace(/\.zip$/i, "")) + ".zip";

    const archive = new ZipArchive({ zlib: { level: 6 } });
    const usedNames = new Set<string>();
    const unique = (path: string) => {
      let candidate = path;
      for (let i = 2; usedNames.has(candidate.toLowerCase()); i++) candidate = path.replace(/(\.[^./]+)?$/, `-${i}$1`);
      usedNames.add(candidate.toLowerCase());
      return candidate;
    };

    for (const [name, content] of Object.entries(files).slice(0, 20)) {
      if (typeof content === "string" && content.length < 2_000_000) archive.append(content, { name: unique(safeFilename(name)) });
    }

    const skipped: string[] = [];
    const queue = new PQueue({ concurrency: 6 });
    let total = 0;
    const MAX_TOTAL = 80 * 1024 * 1024;

    await Promise.all(
      assets.map((a) =>
        queue.add(async () => {
          const folder = a.folder ? safeFilename(a.folder) + "/" : "";
          const name = safeFilename(a.name);
          try {
            if (a.url.startsWith("data:")) {
              const [meta, data] = a.url.split(",", 2);
              const buf = meta.includes(";base64") ? Buffer.from(data, "base64") : Buffer.from(decodeURIComponent(data), "utf8");
              archive.append(buf, { name: unique(folder + (name.includes(".") ? name : `${name}.svg`)) });
              return;
            }
            const file = await safeFetch(a.url, { maxBytes: 15 * 1024 * 1024, timeoutMs: 15_000 });
            total += file.body.length;
            if (total > MAX_TOTAL) throw new Error("ZIP size limit reached");
            const ext = name.includes(".") ? "" : "." + (file.contentType.match(/\/(png|jpe?g|gif|webp|avif|svg|x-icon|vnd\.microsoft\.icon)/)?.[1]?.replace(/svg.*/, "svg").replace(/x-icon|vnd\.microsoft\.icon/, "ico") ?? "bin");
            archive.append(file.body, { name: unique(folder + name + ext) });
          } catch (err) {
            skipped.push(`${a.url} — ${(err as Error).message}`);
          }
        }),
      ),
    );
    if (skipped.length) archive.append(`These files couldn't be downloaded:\n\n${skipped.join("\n")}\n`, { name: "skipped.txt" });

    reply
      .header("content-type", "application/zip")
      .header("content-disposition", `attachment; filename="${zipName}"`)
      .header("access-control-expose-headers", "content-disposition");
    void archive.finalize();
    return reply.send(archive);
  });
}
