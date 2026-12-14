import * as cheerio from "cheerio";
import { buildReport, looksLikeLogo, type AssetReport, type RawPageData, type ScanReport } from "@huefont/core";
import { safeFetch, ScanError } from "../net/safe-fetch";
import { analyzeRules, backgroundUrls, parseCss, type CssRuleInfo, type UsageIndex } from "./css";
import type { Emit } from "./emit";

const MAX_SHEETS = 30;

/** Fetch HTML + CSS and analyse without a browser. ~1–3 s, but misses JS-rendered styles. */
export async function quickScan(url: URL, emit: Emit, signal?: AbortSignal): Promise<ScanReport> {
  const startedAt = Date.now();
  const warnings: string[] = [];

  emit({ type: "stage", stage: "connecting", message: `Connecting to ${url.hostname}` });
  const page = await safeFetch(url, { maxBytes: 6 * 1024 * 1024, accept: "text/html,application/xhtml+xml", signal });
  if (!page.contentType.includes("html")) {
    throw new ScanError("fetch_failed", `${url.hostname} didn't return a web page (got ${page.contentType || "unknown content"}).`, 422);
  }
  const html = page.body.toString("utf8");
  const finalUrl = page.url;
  const $ = cheerio.load(html);
  const abs = (u: string | undefined) => {
    if (!u) return undefined;
    try {
      return new URL(u.trim(), finalUrl).href;
    } catch {
      return undefined;
    }
  };

  /* ---------- usage index from the HTML ---------- */
  const index: UsageIndex = { tags: new Map(), classes: new Map(), ids: new Map(), texts: new Map() };
  $("body *").each((_, el) => {
    if (el.type !== "tag") return;
    const tag = el.tagName.toLowerCase();
    index.tags.set(tag, (index.tags.get(tag) ?? 0) + 1);
    for (const c of ($(el).attr("class") ?? "").split(/\s+/)) if (c) index.classes.set(c, (index.classes.get(c) ?? 0) + 1);
    const id = $(el).attr("id");
    if (id) index.ids.set(id, (index.ids.get(id) ?? 0) + 1);
    if (!index.texts.has(tag) && /^(h[1-6]|p|a|button|label|small|blockquote|code)$/.test(tag)) {
      const text = $(el).text().replace(/\s+/g, " ").trim();
      if (text.length > 2) index.texts.set(tag, text.slice(0, 90));
    }
  });

  /* ---------- stylesheets ---------- */
  emit({ type: "stage", stage: "reading-styles", message: "Reading stylesheets" });
  const sheetUrls = new Set<string>();
  $("link[rel~='stylesheet'][href], link[rel='preload'][as='style'][href]").each((_, el) => {
    const href = abs($(el).attr("href"));
    if (href) sheetUrls.add(href);
  });

  const rules: CssRuleInfo[] = [];
  const fontFiles: RawPageData["fontFiles"] = [];
  const addCss = (text: string, base: string) => {
    const parsed = parseCss(text, base);
    rules.push(...parsed.rules);
    fontFiles.push(...parsed.fontFaces);
    return parsed.imports;
  };

  let pendingImports: string[] = [];
  $("style").each((_, el) => {
    pendingImports.push(...addCss($(el).html() ?? "", finalUrl));
  });

  // Inline style="" attributes count as one rule each, scoped to the element's tag.
  $("[style]").each((_, el) => {
    if (el.type !== "tag") return;
    const parsed = parseCss(`${el.tagName.toLowerCase()}{${$(el).attr("style")}}`, finalUrl);
    rules.push(...parsed.rules);
  });

  const fetched = new Set<string>();
  const fetchSheets = async (urls: string[]) => {
    const todo = urls.filter((u) => !fetched.has(u)).slice(0, MAX_SHEETS - fetched.size);
    todo.forEach((u) => fetched.add(u));
    const results = await Promise.allSettled(
      todo.map((u) => safeFetch(u, { maxBytes: 3 * 1024 * 1024, accept: "text/css,*/*;q=0.1", timeoutMs: 10_000, signal })),
    );
    const imports: string[] = [];
    results.forEach((r, i) => {
      if (r.status === "fulfilled") imports.push(...addCss(r.value.body.toString("utf8"), r.value.url));
      else warnings.push(`Couldn't load stylesheet ${todo[i]}`);
    });
    return imports;
  };

  pendingImports.push(...(await fetchSheets([...sheetUrls])));
  for (let depth = 0; depth < 2 && pendingImports.length; depth++) {
    pendingImports.forEach((u) => sheetUrls.add(u));
    pendingImports = await fetchSheets(pendingImports);
  }

  emit({ type: "stage", stage: "measuring", message: `Analysing ${rules.length.toLocaleString()} style rules` });
  const analysed = analyzeRules(rules, index);

  const themeColor = $("meta[name='theme-color']").attr("content");
  if (themeColor) analysed.colors.push({ css: themeColor, role: "background", weight: 5 });

  /* ---------- assets ---------- */
  emit({ type: "stage", stage: "collecting-assets", message: "Collecting logos, icons and images" });
  const assets: AssetReport[] = [];
  const bestFromSrcset = (srcset?: string) => {
    if (!srcset) return undefined;
    const candidates = srcset
      .split(",")
      .map((c) => c.trim().split(/\s+/))
      .map(([u, d]) => ({ u, n: parseFloat(d ?? "1") || 1 }))
      .sort((a, b) => b.n - a.n);
    return candidates[0]?.u;
  };

  $("img").each((_, el) => {
    const $el = $(el);
    const src = abs(bestFromSrcset($el.attr("srcset")) ?? $el.attr("src") ?? $el.attr("data-src") ?? bestFromSrcset($el.attr("data-srcset")));
    if (!src || src.startsWith("data:image/gif")) return;
    const $a = $el.closest("a");
    const href = $a.attr("href");
    const inHeader = $el.closest("header, nav").length > 0;
    const hints = [$el.attr("alt"), $el.attr("class"), $el.attr("id"), src, $a.attr("class"), $a.attr("aria-label")].join(" ");
    const logo = looksLikeLogo(hints) || (inHeader && (href === "/" || href === new URL(finalUrl).origin + "/"));
    const w = Number($el.attr("width")) || undefined;
    const h = Number($el.attr("height")) || undefined;
    assets.push({ url: src, type: logo ? "logo" : "image", name: "", width: w, height: h, alt: $el.attr("alt") || undefined });
  });

  $("picture source[srcset]").each((_, el) => {
    const src = abs(bestFromSrcset($(el).attr("srcset")));
    if (src) assets.push({ url: src, type: "image", name: "" });
  });

  $("svg")
    .filter((_, el) => $(el).parents("svg").length === 0)
    .slice(0, 150)
    .each((_, el) => {
      const $el = $(el);
      if (!$el.attr("xmlns")) $el.attr("xmlns", "http://www.w3.org/2000/svg");
      const markup = $.html(el);
      if (markup.length > 80_000 || markup.length < 60 || !/<(path|circle|rect|polygon|g|text|use)\b/i.test(markup)) return;
      const $a = $el.closest("a");
      const inHeader = $el.closest("header, nav").length > 0;
      const hints = [$el.attr("class"), $el.attr("id"), $el.attr("aria-label"), $a.attr("class"), $a.attr("aria-label")].join(" ");
      const logo = looksLikeLogo(hints) || (inHeader && $a.attr("href") === "/");
      assets.push({
        url: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(markup),
        type: logo ? "logo" : "svg",
        name: "",
        width: Number($el.attr("width")) || undefined,
        height: Number($el.attr("height")) || undefined,
        svg: markup,
      });
    });

  $("link[rel~='icon'], link[rel='apple-touch-icon'], link[rel='mask-icon']").each((_, el) => {
    const href = abs($(el).attr("href"));
    if (href) assets.push({ url: href, type: "icon", name: "" });
  });
  if (!assets.some((a) => a.type === "icon")) assets.push({ url: new URL("/favicon.ico", finalUrl).href, type: "icon", name: "" });

  $("meta[property='og:image'], meta[name='twitter:image']").each((_, el) => {
    const content = abs($(el).attr("content"));
    if (content) assets.push({ url: content, type: "social", name: "" });
  });

  for (const u of backgroundUrls(rules, index).slice(0, 60)) assets.push({ url: u, type: "background", name: "" });

  if ($("#__next, #root, #app, [data-reactroot]").length > 0 && $("body").text().trim().length < 200) {
    warnings.push("This site renders most of its content with JavaScript. Try a full scan for accurate results.");
  }

  const raw: RawPageData = {
    title: $("title").first().text().trim(),
    description: $("meta[name='description']").attr("content") || undefined,
    finalUrl,
    fontUsage: analysed.fontUsage,
    fontFaces: [],
    fontFiles,
    typography: analysed.typography,
    colors: analysed.colors,
    variables: analysed.variables,
    assets,
    stylesheetUrls: [...sheetUrls],
    unreadableSheets: [],
  };

  const report = buildReport({ raw, url: url.href, mode: "quick", startedAt, warnings });
  emit({ type: "fonts", fonts: report.fonts });
  emit({ type: "colors", colors: report.colors });
  emit({ type: "assets", count: report.assets.length });
  return report;
}
