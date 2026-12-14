import type { AssetReport, AssetType } from "./types";

const TYPE_RANK: Record<AssetType, number> = { logo: 0, icon: 1, social: 2, svg: 3, image: 4, background: 5 };

/** A readable filename for an asset URL, e.g. "hero-banner.webp". */
export function assetName(url: string, fallback = "asset"): string {
  if (url.startsWith("data:")) {
    const ext = url.match(/^data:image\/([a-z0-9.+-]+)/i)?.[1]?.replace("svg+xml", "svg") ?? "bin";
    return `${fallback}.${ext}`;
  }
  try {
    const u = new URL(url);
    // Next.js / Vercel image optimiser: /_next/image?url=/hero.png
    const inner = u.searchParams.get("url");
    const path = inner ? new URL(inner, u).pathname : u.pathname;
    const last = decodeURIComponent(path.split("/").filter(Boolean).pop() ?? "");
    return last || fallback;
  } catch {
    return fallback;
  }
}

/** Remove duplicates (same URL) and keep the most specific type; logos first. */
export function dedupeAssets(assets: AssetReport[], limit = 300): AssetReport[] {
  const map = new Map<string, AssetReport>();
  for (const a of assets) {
    if (!a.url || a.url.startsWith("blob:")) continue;
    const key = a.svg ? `svg:${hash(a.svg)}` : a.url;
    const existing = map.get(key);
    if (!existing || TYPE_RANK[a.type] < TYPE_RANK[existing.type]) {
      map.set(key, { ...existing, ...a, width: a.width ?? existing?.width, height: a.height ?? existing?.height });
    }
  }
  return [...map.values()].sort((a, b) => TYPE_RANK[a.type] - TYPE_RANK[b.type]).slice(0, limit);
}

export function looksLikeLogo(hints: string): boolean {
  return /logo|brand|wordmark|logotype/i.test(hints);
}

function hash(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
