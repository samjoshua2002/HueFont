import PQueue from "p-queue";
import sharp from "sharp";
import { chromium, type Browser, type Page } from "playwright";
import {
  buildReport,
  collectPageData,
  quantize,
  toHex,
  type ColorReport,
  type RawPageData,
  type ScanReport,
} from "@huefont/core";
import { env } from "../env";
import { hostIsPublic, safeFetch, ScanError, USER_AGENT } from "../net/safe-fetch";
import { parseCss } from "./css";
import type { Emit } from "./emit";

const VIEWPORT = { width: 1440, height: 900 };
const MAX_PREVIEW_HEIGHT = 7200;
const PREVIEW_WIDTH = 720;

export const scanQueue = new PQueue({ concurrency: env.maxConcurrentScans });

let browserPromise: Promise<Browser> | null = null;

function getBrowser(): Promise<Browser> {
  if (!browserPromise) {
    browserPromise = chromium
      .launch({ args: ["--disable-dev-shm-usage", "--disable-gpu", "--no-first-run", "--mute-audio"] })
      .then((browser) => {
        browser.on("disconnected", () => {
          browserPromise = null;
        });
        return browser;
      })
      .catch((err) => {
        browserPromise = null;
        throw err;
      });
  }
  return browserPromise;
}

/** Start Chromium at boot so the first scan doesn't pay for it. */
export function warmBrowser(): void {
  getBrowser().catch((err) => console.error("Chromium failed to start:", err.message));
}

export async function closeBrowser(): Promise<void> {
  const b = await browserPromise?.catch(() => null);
  await b?.close().catch(() => {});
}

async function toPreview(buffer: Buffer): Promise<{ image: string; width: number; height: number }> {
  const img = sharp(buffer).resize({ width: PREVIEW_WIDTH, withoutEnlargement: true }).jpeg({ quality: 64, mozjpeg: true });
  const { data, info } = await img.toBuffer({ resolveWithObject: true });
  return { image: `data:image/jpeg;base64,${data.toString("base64")}`, width: info.width, height: info.height };
}

async function paletteFromImage(buffer: Buffer): Promise<ColorReport[]> {
  const { data } = await sharp(buffer).resize(96, 60, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const swatches = quantize(data, 3, 8);
  const total = swatches.reduce((s, c) => s + c.count, 0) || 1;
  // Neighbouring boxes can average to the same hex; merge those.
  const byHex = new Map<string, ColorReport>();
  for (const s of swatches) {
    const hex = toHex({ r: s.rgb[0], g: s.rgb[1], b: s.rgb[2] });
    const prev = byHex.get(hex);
    if (prev) prev.share += s.count / total;
    else byHex.set(hex, { hex, rgb: s.rgb, alpha: 1, share: s.count / total, roles: ["image"], variables: [] });
  }
  return [...byHex.values()];
}

async function autoScroll(page: Page): Promise<void> {
  await page.evaluate(async (maxHeight) => {
    const step = Math.round(window.innerHeight * 0.85);
    const limit = Math.min(document.documentElement.scrollHeight, maxHeight);
    for (let y = 0; y < limit; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 140));
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 250));
  }, MAX_PREVIEW_HEIGHT);
}

const withTimeout = <T>(p: Promise<T>, ms: number, fallback: T) =>
  Promise.race([p, new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms))]);

/** Render the page in headless Chromium and measure what is actually on screen. */
export async function fullScan(url: URL, emit: Emit, signal?: AbortSignal): Promise<ScanReport> {
  const startedAt = Date.now();
  const warnings: string[] = [];

  emit({ type: "stage", stage: "connecting", message: "Starting a browser" });
  const browser = await getBrowser();
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
    userAgent: USER_AGENT,
    bypassCSP: true,
    serviceWorkers: "block",
    acceptDownloads: false,
    locale: "en-US",
  });
  // tsx/esbuild may wrap functions in __name(); make it a no-op inside the page.
  await context.addInitScript({ content: "globalThis.__name = globalThis.__name || ((f) => f);" });

  await context.route("**/*", async (route) => {
    const req = route.request();
    const type = req.resourceType();
    if (type === "media" || type === "websocket" || type === "eventsource") return route.abort();
    let u: URL;
    try {
      u = new URL(req.url());
    } catch {
      return route.abort();
    }
    if (u.protocol === "data:" || u.protocol === "blob:") return route.continue();
    if (u.protocol !== "http:" && u.protocol !== "https:") return route.abort();
    if (!(await hostIsPublic(u.hostname))) return route.abort("blockedbyclient");
    return route.continue();
  });

  const onAbort = () => context.close().catch(() => {});
  signal?.addEventListener("abort", onAbort, { once: true });

  try {
    const page = await context.newPage();
    emit({ type: "stage", stage: "loading", message: `Loading ${url.hostname}` });

    let response;
    try {
      response = await page.goto(url.href, { waitUntil: "domcontentloaded", timeout: 25_000 });
    } catch (err) {
      const msg = (err as Error).message;
      if (/ERR_NAME_NOT_RESOLVED/.test(msg)) throw new ScanError("fetch_failed", `Couldn't find ${url.hostname}. Check the spelling.`, 502);
      if (/Timeout/i.test(msg)) throw new ScanError("timeout", `${url.hostname} took too long to load.`, 504);
      if (/ERR_BLOCKED_BY_CLIENT/.test(msg)) throw new ScanError("blocked_host", `${url.hostname} resolves to a private network address, so it can't be scanned from here. On some campus or office networks public sites resolve privately; the hosted HueFont server will see the public address.`);
      throw new ScanError("fetch_failed", `Couldn't load ${url.hostname}.`, 502);
    }
    const status = response?.status() ?? 0;
    if (status >= 400) {
      // Firewalls (Akamai, Cloudflare…) answer bots with a tiny error page; don't report that page's styles as the brand.
      const probe = await page
        .evaluate(() => ({ title: document.title, textLength: document.body?.innerText.length ?? 0 }))
        .catch(() => ({ title: "", textLength: 0 }));
      if (probe.textLength < 600 || /access denied|forbidden|attention required|just a moment|captcha|blocked|not acceptable/i.test(probe.title)) {
        throw new ScanError(
          "fetch_failed",
          `${url.hostname} blocked the scan (${status}${probe.title ? ` “${probe.title}”` : ""}). Its firewall doesn't allow automated visits, so there's nothing reliable to measure.`,
          502,
        );
      }
      warnings.push(`${url.hostname} responded with ${status}. It may block automated visits, so results can be incomplete.`);
    }

    await withTimeout(page.waitForLoadState("load"), 10_000, undefined);
    await withTimeout(page.evaluate(() => document.fonts.ready.then(() => true)), 6_000, false);

    // First look: the viewport, sent straight away so the UI has something to show.
    const firstShot = await page.screenshot({ type: "jpeg", quality: 70 });
    emit({ type: "preview", ...(await toPreview(firstShot)) });

    emit({ type: "stage", stage: "loading", message: "Scrolling to load lazy content" });
    await withTimeout(autoScroll(page), 12_000, undefined);
    await withTimeout(page.waitForLoadState("networkidle"), 4_000, undefined);
    await withTimeout(page.evaluate(() => document.fonts.ready.then(() => true)), 4_000, false);

    const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    const fullShot = await page.screenshot({
      type: "jpeg",
      quality: 65,
      fullPage: true,
      clip: { x: 0, y: 0, width: VIEWPORT.width, height: Math.min(Math.max(pageHeight, VIEWPORT.height), MAX_PREVIEW_HEIGHT) },
    });
    const preview = await toPreview(fullShot);
    emit({ type: "preview", ...preview });

    emit({ type: "stage", stage: "measuring", message: "Measuring fonts and colours" });
    const raw: RawPageData = await page.evaluate(collectPageData, { maxElements: 6000, maxY: MAX_PREVIEW_HEIGHT });
    emit({ type: "annotations", items: raw.annotations ?? [], pageWidth: VIEWPORT.width, elementCount: raw.elementCount ?? 0 });

    // Read @font-face rules from cross-origin stylesheets the page itself couldn't access.
    emit({ type: "stage", stage: "reading-styles", message: "Reading font files" });
    const extraFontFiles: RawPageData["fontFiles"] = [];
    await Promise.allSettled(
      raw.unreadableSheets.slice(0, 12).map(async (href) => {
        const css = await safeFetch(href, { maxBytes: 2 * 1024 * 1024, timeoutMs: 8_000, signal });
        extraFontFiles.push(...parseCss(css.body.toString("utf8"), css.url).fontFaces);
      }),
    );

    emit({ type: "stage", stage: "collecting-assets", message: "Collecting logos, icons and images" });
    const imagePalette = await paletteFromImage(firstShot);

    emit({ type: "stage", stage: "finishing", message: "Building your report" });
    const report = buildReport({
      raw,
      url: url.href,
      mode: "full",
      startedAt,
      extraFontFiles,
      imagePalette,
      screenshot: preview.image,
      warnings,
    });
    emit({ type: "fonts", fonts: report.fonts });
    emit({ type: "colors", colors: report.colors });
    emit({ type: "assets", count: report.assets.length });
    return report;
  } finally {
    signal?.removeEventListener("abort", onAbort);
    await context.close().catch(() => {});
  }
}
