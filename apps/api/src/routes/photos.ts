import type { FastifyInstance } from "fastify";
import { Readable } from "node:stream";
import type { ReadableStream as WebReadableStream } from "node:stream/web";
import { blurhashColors, hexToRgb, paletteDistance, rgbToHex, toHsl, unsplashColorFor, type UnsplashColor } from "@huefont/core";
import { env } from "../env";
import { ScanError } from "../net/safe-fetch";

/** Website use cases offered as chips in the UI. Anything else is refused so the cache stays small. */
export const PHOTO_THEMES = {
  hero: { keyword: "background", orientation: "landscape" },
  abstract: { keyword: "abstract", orientation: "landscape" },
  workspace: { keyword: "desk setup", orientation: "landscape" },
  technology: { keyword: "technology", orientation: "landscape" },
  people: { keyword: "people portrait", orientation: "landscape" },
  product: { keyword: "product flat lay", orientation: "squarish" },
  architecture: { keyword: "architecture", orientation: "portrait" },
  nature: { keyword: "landscape", orientation: "landscape" },
} as const;
type Theme = keyof typeof PHOTO_THEMES;

/**
 * Unsplash partially matches multi-word queries and falls back to colour-only matches (e.g. purple buildings
 * when searching "pastel purple office team"). Subject themes verify the photo description actually matches.
 */
const THEME_MATCH: Partial<Record<Theme, RegExp>> = {
  abstract: /\b(abstract|gradient|texture|pattern|wave|waves|minimal|liquid|smoke|paint|render|3d|geometric|blur|ripple|light|glow|pastel|mesh)\b/i,
  workspace: /\b(desk|workspace|office|laptop|computer|keyboard|monitor|notebook|study|workstation|table)\b/i,
  technology: /\b(tech|technology|computer|laptop|phone|smartphone|screen|code|circuit|server|digital|robot|device|keyboard|hardware|cyber|electronic|vr|headset|camera|chip)\b/i,
  people: /\b(person|people|woman|women|man|men|girl|boy|portrait|face|faces|team|teams|group|friends|colleague|coworker|worker|employee|human|smiling|smile|meeting|couple|student|designer|developer|model|lady|guy)\b/i,
  product: /\b(product|bottle|cosmetic|skincare|shoe|watch|bag|box|packaging|headphones|cup|mug|jar|perfume|ceramic|gadget|flat lay|lipstick|serum|camera)\b/i,
  architecture: /\b(building|buildings|architecture|facade|tower|skyscraper|bridge|interior|wall|stairs|staircase|hall|museum|concrete|arch|roof|window|house|structure)\b/i,
  nature: /\b(nature|landscape|mountain|mountains|forest|tree|trees|ocean|sea|sky|cloud|clouds|sunset|sunrise|lake|river|flower|flowers|plant|leaf|leaves|desert|valley|hill|beach|water|field)\b/i,
};

/**
 * Unsplash matches short queries best, and its colour filter alone pulls in unrelated photos
 * (black is mostly dark food shots), so the colour also goes into the words: "dark background", "blue technology".
 */
const COLOUR_WORDS: Record<UnsplashColor, string> = {
  black: "dark",
  white: "white",
  black_and_white: "monochrome",
  yellow: "yellow",
  orange: "orange",
  red: "red",
  purple: "purple",
  magenta: "pink",
  green: "green",
  teal: "teal",
  blue: "blue",
};

export interface PhotoSuggestion {
  id: string;
  /** Distance from the whole palette in Delta E; lower is closer. */
  distance: number;
  /** The photo's main colours, from its BlurHash. */
  swatches: string[];
  width: number;
  height: number;
  alt: string;
  thumb: string;
  full: string;
  page: string;
  author: string;
  authorUrl: string;
}

interface UnsplashPhoto {
  id: string;
  color: string | null;
  blur_hash: string | null;
  width: number;
  height: number;
  alt_description: string | null;
  description: string | null;
  urls: { small: string; regular: string };
  links: { html: string };
  user: { name: string; links: { html: string } };
}

type Rgb = [number, number, number];
type Cached = Omit<PhotoSuggestion, "distance" | "swatches"> & { grid: Rgb[] };

const UTM = "utm_source=huefont&utm_medium=referral";
const withUtm = (url: string) => url + (url.includes("?") ? "&" : "?") + UTM;

/** Unsplash allows 50 requests an hour on a demo key, so each theme+colour search is reused for 6 hours. */
const CACHE_MS = 6 * 60 * 60 * 1000;
const cache = new Map<string, { at: number; photos: Cached[] }>();

/**
 * How light or deep the palette is as a whole. Unsplash colour filters ignore lightness, so a pastel pink
 * palette would otherwise get saturated red photos; the tone goes into the search words instead.
 */
type Tone = "pastel" | "dark" | "";
function toneFor(palette: string[]): Tone {
  // Colours come biggest first, so the main ones count most: a pale photo with a few dark details is still pale.
  let sum = 0;
  let weight = 0;
  palette.forEach((hex, i) => {
    const w = palette.length - i;
    sum += toHsl(hexToRgb(hex))[2] * w;
    weight += w;
  });
  const avg = sum / weight;
  if (avg > 0.64) return "pastel";
  if (avg < 0.3) return "dark";
  return "";
}

async function searchUnsplash(theme: Theme, color: UnsplashColor, tone: Tone): Promise<Cached[]> {
  const key = `${theme}:${color}:${tone}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.photos;

  const { keyword, orientation } = PHOTO_THEMES[theme];
  // "pastel red" finds little; pale reds are what people call pink.
  const word = tone === "pastel" && color === "red" ? "pink" : COLOUR_WORDS[color];
  const query = [tone && !(tone === "dark" && color === "black") ? tone : "", word, keyword].filter(Boolean).join(" ");
  const params = new URLSearchParams({ query, color, orientation, per_page: "30", content_filter: "high" });
  const res = await fetch(`https://api.unsplash.com/search/photos?${params}`, {
    headers: { Authorization: `Client-ID ${env.unsplashAccessKey}`, "Accept-Version": "v1" },
    signal: AbortSignal.timeout(10_000),
  });
  if (res.status === 403 || res.status === 429) {
    throw new ScanError("rate_limited", "Photo suggestions are busy right now. Try again in a few minutes.", 429);
  }
  if (!res.ok) throw new ScanError("fetch_failed", "Couldn't load photos from Unsplash. Try again.", 502);

  const body = (await res.json()) as { results: UnsplashPhoto[] };
  const matcher = THEME_MATCH[theme];
  const photos = body.results
    .filter((p) => {
      if (!matcher) return true;
      const text = `${p.alt_description ?? ""} ${p.description ?? ""}`.trim();
      return text.length > 0 && matcher.test(text);
    })
    .map((p) => {
      const grid = blurhashColors(p.blur_hash ?? "");
      return {
        id: p.id,
        grid: grid.length ? grid : [hexToRgb(p.color ?? "#808080")],
        width: p.width,
        height: p.height,
        alt: p.alt_description ?? p.description ?? `${query} photo`,
        thumb: p.urls.small,
        full: p.urls.regular,
        page: withUtm(p.links.html),
        author: p.user.name,
        authorUrl: withUtm(p.user.links.html),
      };
    });
  cache.set(key, { at: Date.now(), photos });
  return photos;
}

/**
 * The Unsplash colour filters worth searching for a palette: the two hues most of its colours
 * fall under. Greys and near-blacks count for less, as almost every photo has some.
 */
function filtersFor(palette: string[]): UnsplashColor[] {
  const score = new Map<UnsplashColor, number>();
  for (const hex of palette) {
    const f = unsplashColorFor(hex);
    const [, s, l] = toHsl(hexToRgb(hex));
    const neutral = f === "black" || f === "white" || f === "black_and_white";
    score.set(f, (score.get(f) ?? 0) + (neutral ? 0.6 : 1 + s * (1 - Math.abs(l - 0.5))));
  }
  return [...score.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([f]) => f);
}

/** A few distinct colours from a photo's grid, for the strip under each photo. */
function swatchesOf(grid: Rgb[]): string[] {
  const out: string[] = [];
  for (const rgb of grid) {
    if (out.every((o) => paletteDistance([o], [rgb]) > 14)) out.push(rgbToHex(rgb));
    if (out.length === 5) break;
  }
  return out;
}

export async function photoRoutes(app: FastifyInstance) {
  await app.register(photoDownloadRoute);

  /** GET /v1/photos?colors=0B6690,1F2A38,4CC0EC&theme=hero — Unsplash photos that match the palette as a whole. */
  app.get<{ Querystring: { colors?: string; hex?: string; theme?: string } }>(
    "/v1/photos",
    { config: { rateLimit: { max: 60, timeWindow: "1 minute" } } },
    async (req) => {
      if (!env.unsplashAccessKey) throw new ScanError("internal", "Photo suggestions aren't set up on this server.", 503);
      const raw = (req.query.colors ?? req.query.hex ?? "").split(",").slice(0, 8);
      const palette = raw.map((c) => `#${c.trim().replace(/^#/, "")}`.toUpperCase());
      if (!palette.length || palette.some((c) => !/^#[0-9A-F]{6}$/.test(c))) {
        throw new ScanError("invalid_url", "Give colours as 6-digit hex codes, separated by commas.", 400);
      }
      const theme = (req.query.theme ?? "hero").toLowerCase() as Theme;
      if (!Object.hasOwn(PHOTO_THEMES, theme)) {
        throw new ScanError("invalid_url", `Theme must be one of: ${Object.keys(PHOTO_THEMES).join(", ")}.`, 400);
      }

      const filters = filtersFor(palette);
      const tone = toneFor(palette);
      // Toned searches ("pastel pink …") can come back thin, so the plain ones join in and the ranking sorts it out.
      const tones: Tone[] = tone ? [tone, ""] : [""];
      const results = await Promise.all(filters.flatMap((f) => tones.map((t) => searchUnsplash(theme, f, t))));
      const seen = new Set<string>();
      const photos = results
        .flat()
        .filter((p) => !seen.has(p.id) && !!seen.add(p.id))
        .map(({ grid, ...p }) => ({
          ...p,
          distance: Math.round(paletteDistance(palette, grid) * 10) / 10,
          swatches: swatchesOf(grid),
        }))
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 15);
      return { palette, theme, filters, tone, photos };
    },
  );
}

function downloadFilename(rawName: string | undefined, id: string, ext: string): string {
  const slug = (rawName ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
  const base = slug && !slug.endsWith(id) ? `${slug}-${id}` : slug || `unsplash-${id}`;
  return `${base}.${ext}`;
}

export async function photoDownloadRoute(app: FastifyInstance) {
  /**
   * GET /v1/photos/:id/download — Unsplash's terms require telling them when a photo is downloaded.
   * This registers the download and sends the browser the full-size file as an attachment.
   */
  app.get<{ Params: { id: string }; Querystring: { name?: string } }>(
    "/v1/photos/:id/download",
    { config: { rateLimit: { max: 30, timeWindow: "1 minute" } } },
    async (req, reply) => {
      if (!env.unsplashAccessKey) throw new ScanError("internal", "Photo suggestions aren't set up on this server.", 503);
      const { id } = req.params;
      if (!/^[A-Za-z0-9_-]{4,32}$/.test(id)) throw new ScanError("invalid_url", "That isn't an Unsplash photo id.", 400);
      const res = await fetch(`https://api.unsplash.com/photos/${id}/download`, {
        headers: { Authorization: `Client-ID ${env.unsplashAccessKey}`, "Accept-Version": "v1" },
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) throw new ScanError("fetch_failed", "Couldn't get that photo from Unsplash.", 502);
      const { url } = (await res.json()) as { url?: string };
      if (!url || !url.startsWith("https://images.unsplash.com/")) throw new ScanError("fetch_failed", "Unsplash sent an unexpected link.", 502);

      const target = new URL(url);
      if (target.hostname !== "images.unsplash.com") throw new ScanError("fetch_failed", "Unsplash sent an unexpected link.", 502);
      const ext = (target.searchParams.get("fm") || "jpg").replace(/[^a-z0-9]/gi, "") || "jpg";
      const filename = downloadFilename(req.query.name, id, ext);

      // Unsplash's Imgix CDN returns Content-Disposition: attachment when `dl` is set.
      if (!target.searchParams.has("s")) {
        target.searchParams.set("dl", filename);
        return reply.redirect(target.toString());
      }

      const fileRes = await fetch(target.toString(), { signal: AbortSignal.timeout(30_000) });
      if (!fileRes.ok || !fileRes.body) throw new ScanError("fetch_failed", "Couldn't download that photo from Unsplash.", 502);
      reply
        .header("content-type", fileRes.headers.get("content-type") || "image/jpeg")
        .header("content-disposition", `attachment; filename="${filename}"`)
        .header("x-content-type-options", "nosniff");
      return reply.send(Readable.fromWeb(fileRes.body as unknown as WebReadableStream));
    },
  );
}
