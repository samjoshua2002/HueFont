import type { Annotation, AssetReport, ColorSample, CssVariable, FontUsageSample, RawPageData, TypeStyle } from "./types";

/**
 * Runs INSIDE the scanned page (Playwright `page.evaluate`, or a browser extension content script).
 * It must stay self-contained: no imports, no references to anything outside this function body.
 */
export function collectPageData(opts: { maxElements: number; maxY?: number }): RawPageData {
  const doc = document;
  const vw = window.innerWidth || 1440;
  const vh = window.innerHeight || 900;

  /* ---------- colour normalisation through a 1×1 canvas ---------- */
  const canvas = doc.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const colorCache = new Map<string, string | null>();
  const RGB = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i;
  const normColor = (css: string): string | null => {
    if (!css || css === "transparent" || css === "none") return null;
    const cached = colorCache.get(css);
    if (cached !== undefined) return cached;
    let out: string | null = null;
    const m = css.match(RGB);
    if (m) {
      const a = m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
      out = a <= 0.02 ? null : `rgba(${m[1]}, ${m[2]}, ${m[3]}, ${a})`;
    } else if (ctx) {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = "rgba(0,0,0,0)";
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      out = d[3] <= 5 ? null : `rgba(${d[0]}, ${d[1]}, ${d[2]}, ${(d[3] / 255).toFixed(3)})`;
    }
    colorCache.set(css, out);
    return out;
  };

  /* ---------- font helpers ---------- */
  const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-[a-z-]+|emoji|math|fangsong|-apple-system|blinkmacsystemfont|inherit|initial|unset)$/i;
  const loadedFamilies = new Set<string>();
  const fontFaces: RawPageData["fontFaces"] = [];
  doc.fonts.forEach((f) => {
    const family = f.family.replace(/^['"]|['"]$/g, "");
    fontFaces.push({ family, weight: f.weight, style: f.style, status: f.status });
    if (f.status === "loaded") loadedFamilies.add(family.toLowerCase());
  });
  const splitStack = (stack: string) =>
    stack
      .split(",")
      .map((s) => s.trim().replace(/^['"]|['"]$/g, ""))
      .filter(Boolean);
  /** The family that actually renders: the first one the browser has loaded, else the first named one. */
  const renderedFamily = (stack: string): string => {
    const fams = splitStack(stack);
    const named = fams.filter((f) => !GENERIC.test(f));
    return named.find((f) => loadedFamilies.has(f.toLowerCase())) ?? named[0] ?? fams[0] ?? "";
  };

  const roleOf = (el: Element): string => {
    const tag = el.tagName.toLowerCase();
    if (/^h[1-6]$/.test(tag)) return tag;
    if (tag === "button" || el.getAttribute("role") === "button") return "button";
    if (tag === "input" || tag === "textarea" || tag === "select") return "input";
    if (tag === "a") return el.closest("nav") ? "nav" : "a";
    if (tag === "label") return "label";
    if (tag === "small" || tag === "figcaption") return "small";
    if (tag === "code" || tag === "pre" || tag === "kbd") return "code";
    if (tag === "blockquote") return "blockquote";
    if (el.closest("nav")) return "nav";
    if (el.closest("button")) return "button";
    if (el.closest("h1,h2,h3,h4,h5,h6")) return el.closest("h1,h2,h3,h4,h5,h6")!.tagName.toLowerCase();
    return "body";
  };

  const ownText = (el: Element): string => {
    let t = "";
    el.childNodes.forEach((n) => {
      if (n.nodeType === 3) t += n.textContent ?? "";
    });
    if (!t.trim() && (el as HTMLInputElement).placeholder) t = (el as HTMLInputElement).placeholder;
    if (!t.trim() && el.tagName === "INPUT") t = (el as HTMLInputElement).value ?? "";
    return t.replace(/\s+/g, " ").trim();
  };

  /* ---------- walk visible elements ---------- */
  const colors: ColorSample[] = [];
  const fontUsage: FontUsageSample[] = [];
  const typeBuckets = new Map<string, Map<string, TypeStyle & { amount: number }>>();
  const assets: AssetReport[] = [];
  const SVG_SHAPES = new Set(["path", "circle", "rect", "polygon", "ellipse", "line", "polyline", "text"]);
  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "META", "LINK", "HEAD", "TITLE", "BR"]);

  const docHeight = Math.max(doc.documentElement.scrollHeight, vh);
  for (const rootEl of [doc.documentElement, doc.body]) {
    if (!rootEl) continue;
    const bg = normColor(getComputedStyle(rootEl).backgroundColor);
    if (bg) colors.push({ css: bg, role: "background", weight: (vw * Math.min(docHeight, vh * 4)) / 1000 });
  }
  if (!normColor(getComputedStyle(doc.body ?? doc.documentElement).backgroundColor) &&
      !normColor(getComputedStyle(doc.documentElement).backgroundColor)) {
    // Default canvas is white when nothing is set.
    colors.push({ css: "rgb(255, 255, 255)", role: "background", weight: (vw * vh) / 1000 });
  }

  const elements = doc.body ? Array.from(doc.body.querySelectorAll("*")) : [];
  const limit = Math.min(elements.length, opts.maxElements);
  const bigBackgrounds: { css: string; rect: DOMRect; area: number }[] = [];
  let measured = 0;

  for (let i = 0; i < limit; i++) {
    const el = elements[i];
    if (SKIP.has(el.tagName)) continue;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) continue;
    const area = Math.min(rect.width, vw) * Math.min(rect.height, vh * 2);
    measured++;
    const tag = el.tagName.toLowerCase();
    const isSvgShape = el instanceof SVGElement && SVG_SHAPES.has(tag);

    // Backgrounds
    const bg = normColor(cs.backgroundColor);
    if (bg) colors.push({ css: bg, role: "background", weight: area / 1000 });
    if (bg && area > 40_000) bigBackgrounds.push({ css: bg, rect, area });

    // Background images (assets)
    if (cs.backgroundImage && cs.backgroundImage.includes("url(")) {
      for (const m of cs.backgroundImage.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
        const url = m[1];
        if (!/\.(woff2?|ttf|otf|eot)(\?|$)/i.test(url)) {
          assets.push({ url: new URL(url, location.href).href, type: "background", name: "", width: Math.round(rect.width), height: Math.round(rect.height) });
        }
      }
    }

    // Borders
    const bw = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
    if (bw > 0 && cs.borderTopStyle !== "none") {
      const bc = normColor(cs.borderTopColor);
      if (bc) colors.push({ css: bc, role: "border", weight: ((rect.width + rect.height) * 2 * (bw / 4)) / 400 });
    }

    // SVG fills and strokes
    if (isSvgShape) {
      const fill = normColor(cs.fill);
      if (fill && cs.fill !== "none") colors.push({ css: fill, role: "fill", weight: area / 1500 });
      const stroke = normColor(cs.stroke);
      if (stroke && cs.stroke !== "none" && parseFloat(cs.strokeWidth) > 0) {
        colors.push({ css: stroke, role: "fill", weight: ((rect.width + rect.height) * parseFloat(cs.strokeWidth)) / 1000 });
      }
      continue;
    }

    // Text
    const text = ownText(el);
    if (text.length > 0) {
      const size = parseFloat(cs.fontSize) || 16;
      const amount = text.length * (size / 16);
      const tc = normColor(cs.color);
      if (tc) colors.push({ css: tc, role: "text", weight: amount * 0.6 });

      const role = roleOf(el);
      const family = renderedFamily(cs.fontFamily);
      fontUsage.push({ family, stack: cs.fontFamily, fontWeight: cs.fontWeight, fontStyle: cs.fontStyle, role, amount });

      const sig = [family, cs.fontSize, cs.fontWeight, cs.lineHeight, cs.letterSpacing, cs.textTransform].join("|");
      let bucket = typeBuckets.get(role);
      if (!bucket) typeBuckets.set(role, (bucket = new Map()));
      const existing = bucket.get(sig);
      if (existing) {
        existing.count++;
        existing.amount += amount;
      } else {
        bucket.set(sig, {
          role,
          family,
          stack: cs.fontFamily,
          size: cs.fontSize,
          sizePx: size,
          weight: cs.fontWeight,
          lineHeight: cs.lineHeight,
          letterSpacing: cs.letterSpacing,
          textTransform: cs.textTransform,
          sample: text.slice(0, 90),
          count: 1,
          amount,
        });
      }
    }
  }

  /* ---------- typography: most common style per role ---------- */
  const ROLE_ORDER = ["h1", "h2", "h3", "h4", "h5", "h6", "body", "a", "nav", "button", "input", "label", "small", "blockquote", "code"];
  const typography: TypeStyle[] = [];
  for (const role of ROLE_ORDER) {
    const bucket = typeBuckets.get(role);
    if (!bucket) continue;
    const styles = [...bucket.values()].sort((a, b) => b.amount - a.amount);
    // Keep the dominant style, plus a second one for body text when it is substantial.
    const keep = role === "body" ? styles.slice(0, 3).filter((s, i) => i === 0 || s.amount > styles[0].amount * 0.15) : styles.slice(0, 1);
    for (const { amount: _amount, ...s } of keep) typography.push(s);
  }

  /* ---------- CSS custom properties on :root ---------- */
  const variables: CssVariable[] = [];
  const rootStyle = getComputedStyle(doc.documentElement);
  for (let i = 0; i < rootStyle.length && variables.length < 600; i++) {
    const name = rootStyle[i];
    if (!name.startsWith("--")) continue;
    const value = rootStyle.getPropertyValue(name).trim();
    if (value && value.length < 200) variables.push({ name, value });
  }

  /* ---------- @font-face rules and stylesheets ---------- */
  const fontFiles: RawPageData["fontFiles"] = [];
  const stylesheetUrls: string[] = [];
  const unreadableSheets: string[] = [];
  const readRules = (rules: CSSRuleList, base: string, depth: number) => {
    if (depth > 4) return;
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSFontFaceRule) {
        const family = rule.style.getPropertyValue("font-family").trim().replace(/^['"]|['"]$/g, "");
        const src = rule.style.getPropertyValue("src");
        for (const m of src.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)(?:\s*format\(\s*["']?([^"')]+)["']?\s*\))?/g)) {
          if (m[1].startsWith("data:")) continue;
          fontFiles.push({
            family,
            url: new URL(m[1], base).href,
            format: m[2],
            weight: rule.style.getPropertyValue("font-weight") || undefined,
            style: rule.style.getPropertyValue("font-style") || undefined,
          });
        }
      } else if (rule instanceof CSSImportRule && rule.styleSheet) {
        readSheet(rule.styleSheet, depth + 1);
      } else if ("cssRules" in rule && (rule as CSSGroupingRule).cssRules) {
        readRules((rule as CSSGroupingRule).cssRules, base, depth + 1);
      }
    }
  };
  const readSheet = (sheet: CSSStyleSheet, depth: number) => {
    if (sheet.href) stylesheetUrls.push(sheet.href);
    try {
      readRules(sheet.cssRules, sheet.href ?? location.href, depth);
    } catch {
      if (sheet.href) unreadableSheets.push(sheet.href);
    }
  };
  for (const sheet of Array.from(doc.styleSheets)) readSheet(sheet, 0);

  for (const entry of performance.getEntriesByType("resource")) {
    if (/\.(woff2?|ttf|otf|eot)(\?|#|$)/i.test(entry.name) && !fontFiles.some((f) => f.url === entry.name)) {
      fontFiles.push({ url: entry.name });
    }
  }

  /* ---------- assets ---------- */
  const isLogoHint = (s: string) => /logo|brand|wordmark|logotype/i.test(s);
  const linkHints = (el: Element) => {
    const a = el.closest("a");
    const href = a?.getAttribute("href") ?? "";
    const homeLink = href === "/" || href === location.origin || href === location.origin + "/";
    const inHeader = !!el.closest("header, nav, [class*='header' i], [class*='navbar' i]");
    return { a, homeLink, inHeader };
  };

  for (const img of Array.from(doc.images).slice(0, 400)) {
    const src = img.currentSrc || img.src;
    if (!src) continue;
    if (img.complete && img.naturalWidth <= 2 && img.naturalHeight <= 2) continue;
    const { a, homeLink, inHeader } = linkHints(img);
    const hints = [img.alt, img.className, img.id, src, a?.className ?? "", a?.getAttribute("aria-label") ?? ""].join(" ");
    const logo = isLogoHint(hints) || (homeLink && inHeader);
    assets.push({
      url: src,
      type: logo ? "logo" : "image",
      name: "",
      width: img.naturalWidth || undefined,
      height: img.naturalHeight || undefined,
      alt: img.alt || undefined,
    });
  }

  for (const svg of Array.from(doc.querySelectorAll("svg")).slice(0, 200)) {
    const r = svg.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) continue;
    if (svg.parentElement?.closest("svg")) continue;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    if (!clone.getAttribute("width")) clone.setAttribute("width", String(Math.round(r.width)));
    if (!clone.getAttribute("height")) clone.setAttribute("height", String(Math.round(r.height)));
    clone.setAttribute("color", getComputedStyle(svg).color);
    // Inline <use href="#id"> references so the file works on its own.
    clone.querySelectorAll("use").forEach((use) => {
      const ref = use.getAttribute("href") ?? use.getAttribute("xlink:href");
      if (ref?.startsWith("#")) {
        const target = doc.getElementById(ref.slice(1));
        if (target) {
          const g = doc.createElementNS("http://www.w3.org/2000/svg", "g");
          g.innerHTML = target.innerHTML;
          const vb = target.getAttribute("viewBox");
          if (vb && !clone.getAttribute("viewBox")) clone.setAttribute("viewBox", vb);
          use.replaceWith(g);
        }
      }
    });
    const markup = clone.outerHTML;
    if (markup.length > 80_000) continue;
    const { a, homeLink, inHeader } = linkHints(svg);
    const hints = [svg.getAttribute("class") ?? "", svg.id, svg.getAttribute("aria-label") ?? "", a?.className ?? "", a?.getAttribute("aria-label") ?? ""].join(" ");
    const logo = isLogoHint(hints) || (homeLink && inHeader && r.width >= 40);
    assets.push({
      url: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(markup),
      type: logo ? "logo" : "svg",
      name: "",
      width: Math.round(r.width),
      height: Math.round(r.height),
      svg: markup,
    });
  }

  doc.querySelectorAll<HTMLLinkElement>("link[rel~='icon'], link[rel='apple-touch-icon'], link[rel='mask-icon'], link[rel='shortcut icon']").forEach((l) => {
    if (l.href) assets.push({ url: l.href, type: "icon", name: "" });
  });
  doc.querySelectorAll<HTMLMetaElement>("meta[property='og:image'], meta[name='twitter:image'], meta[property='og:image:url']").forEach((m) => {
    if (m.content) assets.push({ url: new URL(m.content, location.href).href, type: "social", name: "" });
  });


  /* ---------- annotations: boxes to draw over the screenshot ---------- */
  const annotations: Annotation[] = [];
  const sy = window.scrollY;
  const MAX_Y = opts.maxY ?? 7200;
  const boxOf = (r: DOMRect) => ({ x: Math.round(r.left), y: Math.round(r.top + sy), w: Math.round(r.width), h: Math.round(r.height) });
  const hexOf = (css: string) => {
    const m = css.match(/[\d.]+/g);
    if (!m) return css;
    return "#" + m.slice(0, 3).map((n) => Math.round(Number(n)).toString(16).padStart(2, "0")).join("").toUpperCase();
  };
  const TYPE_TARGETS: [string, string, number][] = [
    ["h1", "H1", 1],
    ["h2", "H2", 2],
    ["h3", "H3", 1],
    ["p", "Body", 2],
    ["button, a[class*=btn i], a[class*=button i], [role=button]", "Button", 2],
  ];
  for (const [selector, label, max] of TYPE_TARGETS) {
    let taken = 0;
    for (const el of Array.from(doc.querySelectorAll(selector))) {
      if (taken >= max) break;
      const r = el.getBoundingClientRect();
      if (r.width < 20 || r.height < 8 || r.top + sy > MAX_Y || !ownText(el) && !(el.textContent ?? "").trim()) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) continue;
      const fam = renderedFamily(cs.fontFamily);
      annotations.push({ kind: "type", ...boxOf(r), label, detail: `${fam.replace(/^__(.+?)_[0-9a-f]{5,8}$/i, "$1").replace(/_/g, " ")}, ${Math.round(parseFloat(cs.fontSize))}px, ${cs.fontWeight}` });
      taken++;
    }
  }
  const seenHex = new Set<string>();
  for (const b of bigBackgrounds.sort((a, c) => c.area - a.area)) {
    if (annotations.filter((a) => a.kind === "color").length >= 5) break;
    if (b.rect.top + sy > MAX_Y) continue;
    const hex = hexOf(b.css);
    if (seenHex.has(hex)) continue;
    seenHex.add(hex);
    annotations.push({ kind: "color", ...boxOf(b.rect), label: hex, color: hex });
  }
  for (const a of assets) {
    if (a.type !== "logo" || annotations.some((x) => x.kind === "logo")) continue;
    const el = a.svg ? null : Array.from(doc.images).find((img) => (img.currentSrc || img.src) === a.url);
    const r = el?.getBoundingClientRect();
    if (r && r.width > 10) annotations.push({ kind: "logo", ...boxOf(r), label: "Logo", detail: a.width && a.height ? `${a.width}×${a.height}` : undefined });
  }

  return {
    title: doc.title,
    description: doc.querySelector<HTMLMetaElement>("meta[name='description']")?.content || undefined,
    finalUrl: location.href,
    fontUsage,
    fontFaces,
    fontFiles,
    typography,
    colors,
    variables,
    assets,
    stylesheetUrls,
    unreadableSheets,
    annotations,
    elementCount: measured,
  };
}
