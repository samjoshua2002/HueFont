import type { FastifyInstance } from "fastify";
import type { ScanEvent, ScanMode } from "@huefont/core";
import { isAllowedOrigin } from "../env";
import { normalizeUrl, ScanError } from "../net/safe-fetch";
import { runScan } from "../scan";

const parseMode = (m: unknown): ScanMode => (m === "quick" ? "quick" : "full");

export async function analyzeRoutes(app: FastifyInstance) {
  const rateLimit = { max: 12, timeWindow: "1 minute" };

  /** Plain JSON: POST /v1/analyze { url, mode } */
  app.post<{ Body: { url?: string; mode?: string } }>("/v1/analyze", { config: { rateLimit } }, async (req) => {
    const url = normalizeUrl(req.body?.url ?? "");
    return runScan(url, parseMode(req.body?.mode), () => {});
  });

  /** Live progress as Server-Sent Events: GET /v1/analyze/stream?url=…&mode=full */
  app.get<{ Querystring: { url?: string; mode?: string } }>(
    "/v1/analyze/stream",
    { config: { rateLimit } },
    async (req, reply) => {
      const url = normalizeUrl(req.query.url ?? "");
      const mode = parseMode(req.query.mode);
      const origin = req.headers.origin;

      reply.hijack();
      const res = reply.raw;
      res.writeHead(200, {
        "content-type": "text/event-stream; charset=utf-8",
        "cache-control": "no-cache, no-transform",
        connection: "keep-alive",
        "x-accel-buffering": "no",
        ...(origin && isAllowedOrigin(origin) ? { "access-control-allow-origin": origin, vary: "Origin" } : {}),
      });

      const controller = new AbortController();
      let closed = false;
      req.raw.on("close", () => {
        closed = true;
        controller.abort();
      });

      const send = (event: ScanEvent) => {
        if (closed) return;
        res.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
      };
      const heartbeat = setInterval(() => !closed && res.write(": keep-alive\n\n"), 15_000);

      try {
        const report = await runScan(url, mode, send, controller.signal);
        send({ type: "done", report });
      } catch (err) {
        const e = err instanceof ScanError ? err : new ScanError("internal", "Something went wrong while scanning. Try again.", 500);
        if (!(err instanceof ScanError)) req.log.error(err);
        send({ type: "error", error: e.message, code: e.code });
      } finally {
        clearInterval(heartbeat);
        if (!closed) res.end();
      }
    },
  );
}
