import * as csstree from "css-tree";
import {
  extractColorTokens,
  primaryFamily,
  splitFontStack,
  type ColorRole,
  type ColorSample,
  type FontUsageSample,
  type RawPageData,
  type TypeStyle,
} from "@huefont/core";

export interface CssRuleInfo {
  selector: string;
  /** URL the stylesheet was loaded from (for resolving relative url()s). */
  base: string;
  declarations: { property: string; value: string }[];
}

export interface ParsedCss {
  rules: CssRuleInfo[];
  fontFaces: RawPageData["fontFiles"];
  imports: string[];
}

const urlIn = (s: string) => s.match(/url\(\s*["']?([^"')]+)["']?\s*\)/)?.[1] ?? s.match(/["']([^"']+)["']/)?.[1];

/** Parse a stylesheet into flat rules, @font-face files and @import URLs. Never throws. */
export function parseCss(text: string, baseUrl: string): ParsedCss {
  const out: ParsedCss = { rules: [], fontFaces: [], imports: [] };
  let ast: csstree.CssNode;
  try {
    ast = csstree.parse(text, {
      parseValue: false,
      parseRulePrelude: false,
      parseAtrulePrelude: false,
      parseCustomProperty: false,
      onParseError: () => {},
    });
  } catch {
    return out;
  }

  const resolve = (u: string) => {
    try {
      return new URL(u, baseUrl).href;
    } catch {
      return undefined;
    }
  };

  csstree.walk(ast, {
    enter(node: csstree.CssNode) {
      if (node.type === "Atrule") {
        const name = node.name.toLowerCase();
        if (name === "import" && node.prelude) {
          const u = urlIn(csstree.generate(node.prelude));
          const abs = u && resolve(u);
          if (abs) out.imports.push(abs);
        } else if (name === "font-face" && node.block) {
          const face: Record<string, string> = {};
          node.block.children.forEach((d) => {
            if (d.type === "Declaration") face[d.property.toLowerCase()] = csstree.generate(d.value).trim();
          });
          const family = (face["font-family"] ?? "").replace(/^['"]|['"]$/g, "").trim();
          for (const m of (face.src ?? "").matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)(?:\s*format\(\s*["']?([^"')]+)["']?\s*\))?/g)) {
            if (m[1].startsWith("data:")) continue;
            const abs = resolve(m[1]);
            if (abs) out.fontFaces.push({ family, url: abs, format: m[2], weight: face["font-weight"], style: face["font-style"] });
          }
        }
        return;
      }
      if (node.type === "Rule") {
        const ctx = this as unknown as { atrule: csstree.Atrule | null };
        if (ctx.atrule && /keyframes/i.test(ctx.atrule.name)) return;
        const selector = csstree.generate(node.prelude).trim();
        const declarations: CssRuleInfo["declarations"] = [];
        node.block.children.forEach((d) => {
          if (d.type === "Declaration") {
            declarations.push({ property: d.property.toLowerCase(), value: csstree.generate(d.value).trim() });
          }
        });
        if (declarations.length) out.rules.push({ selector, base: baseUrl, declarations });
      }
    },
  });
  return out;
}

/* ---------- Turning rules into samples (quick scan) ---------- */

export interface UsageIndex {
  tags: Map<string, number>;
  classes: Map<string, number>;
  ids: Map<string, number>;
  texts: Map<string, string>;
}

const STATE_PSEUDO = /:(hover|focus|focus-visible|focus-within|active|visited|disabled|checked|placeholder|selection|-webkit-|-moz-)|::(before|after|placeholder|selection|marker|-webkit-|-moz-)/i;

/** How many elements in the HTML a selector is likely to match (0 = unused). */
export function selectorUsage(selector: string, index: UsageIndex): number {
  const last = selector.split(/\s*[>+~]\s*|\s+/).filter(Boolean).pop() ?? "";
  const counts: number[] = [];
  const tag = last.match(/^[a-z][a-z0-9-]*/i)?.[0]?.toLowerCase();
  if (tag) counts.push(tag === "html" || tag === "body" ? 1 : index.tags.get(tag) ?? 0);
  for (const m of last.matchAll(/\.((?:\\.|[\w-])+)/g)) counts.push(index.classes.get(m[1].replace(/\\(.)/g, "$1")) ?? 0);
  for (const m of last.matchAll(/#((?:\\.|[\w-])+)/g)) counts.push(index.ids.get(m[1].replace(/\\(.)/g, "$1")) ?? 0);
  if (counts.length === 0) return 1; // :root, *, attribute selectors…
  return Math.min(...counts);
}

const ROLE_BY_TAG: Record<string, string> = {
  h1: "h1", h2: "h2", h3: "h3", h4: "h4", h5: "h5", h6: "h6",
  html: "body", body: "body", ":root": "body", p: "body",
  a: "a", button: "button", input: "input", textarea: "input", select: "input",
  label: "label", small: "small", blockquote: "blockquote", code: "code", pre: "code",
};

function roleForSelector(selector: string): string | undefined {
  if (STATE_PSEUDO.test(selector)) return undefined;
  const parts = selector.split(/\s*[>+~]\s*|\s+/).filter(Boolean);
  const last = (parts.pop() ?? "").replace(/:where\(|:is\(|\)/g, "");
  if (/^(\.btn|\.button|\[type=["']?(submit|button))/i.test(last)) return "button";
  if (parts.some((p) => /^nav\b/i.test(p)) && /^a\b/i.test(last)) return "nav";
  const tag = last.match(/^(:root|[a-z][a-z0-9]*)$/i)?.[0]?.toLowerCase();
  return tag ? ROLE_BY_TAG[tag] : undefined;
}

export function resolveVars(value: string, vars: Map<string, string>, depth = 0): string {
  if (depth > 6 || !value.includes("var(")) return value;
  const replaced = value.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*((?:[^()]|\([^()]*\))*))?\)/g, (_, name: string, fallback?: string) => {
    return vars.get(name) ?? fallback ?? "";
  });
  return resolveVars(replaced, vars, depth + 1);
}

const COLOR_PROPS: [RegExp, ColorRole, number][] = [
  [/^(background|background-color|background-image)$/, "background", 1],
  [/^(color|text-decoration-color|caret-color|-webkit-text-fill-color|accent-color)$/, "text", 1],
  [/^(border|border-(top|right|bottom|left)(-color)?|border-color|outline|outline-color)$/, "border", 0.5],
  [/^(fill|stroke)$/, "fill", 0.6],
  [/^box-shadow$/, "border", 0.2],
];

function parseFontShorthand(value: string): { family?: string; weight?: string; size?: string; lineHeight?: string } {
  const m = value.match(/^(.*?)(\d[\d.]*(?:px|rem|em|%|pt|vw|vh)|xx?-small|xx?-large|small|medium|large|larger|smaller)(?:\s*\/\s*([\d.]+(?:px|rem|em|%)?|normal))?\s+(.+)$/i);
  if (!m) return {};
  const weight = m[1].match(/\b([1-9]00|bold|bolder|lighter)\b/i)?.[1];
  return { weight, size: m[2], lineHeight: m[3], family: m[4] };
}

function toPx(size: string): number | undefined {
  const m = size.match(/^([\d.]+)(px|rem|em|pt|%)?$/);
  if (!m) return undefined;
  const n = parseFloat(m[1]);
  switch (m[2]) {
    case "rem":
    case "em":
      return n * 16;
    case "pt":
      return (n * 4) / 3;
    case "%":
      return (n / 100) * 16;
    default:
      return n;
  }
}

/** Analyse every rule from every stylesheet against the HTML usage index. */
export function analyzeRules(rules: CssRuleInfo[], index: UsageIndex) {
  const vars = new Map<string, string>();
  for (const r of rules) {
    for (const d of r.declarations) if (d.property.startsWith("--") && !vars.has(d.property)) vars.set(d.property, d.value);
  }

  const colors: ColorSample[] = [];
  const fontUsage: FontUsageSample[] = [];
  const typeByRole = new Map<string, Partial<TypeStyle> & { count: number }>();

  for (const rule of rules) {
    for (const selector of rule.selector.split(",").map((s) => s.trim()).filter(Boolean)) {
      const usage = selectorUsage(selector, index);
      const state = STATE_PSEUDO.test(selector);
      const role = roleForSelector(selector);
      const isRoot = role === "body" && /^(html|body|:root)$/i.test(selector);
      const weight = usage === 0 ? 0.05 : (state ? 0.3 : 1) * (1 + Math.min(usage, 60) / 6);

      let family: string | undefined;
      let fontWeight: string | undefined;
      let size: string | undefined;
      let lineHeight: string | undefined;
      let letterSpacing: string | undefined;
      let transform: string | undefined;

      for (const d of rule.declarations) {
        if (d.property.startsWith("--")) continue;
        const value = resolveVars(d.value, vars).replace(/\s*!important$/i, "");

        for (const [re, colorRole, factor] of COLOR_PROPS) {
          if (!re.test(d.property)) continue;
          const boost = isRoot ? (colorRole === "background" ? 40 : colorRole === "text" ? 30 : 1) : 1;
          for (const token of extractColorTokens(value)) colors.push({ css: token, role: colorRole, weight: weight * factor * boost });
        }

        if (d.property === "font-family") family = value;
        else if (d.property === "font") {
          const f = parseFontShorthand(value);
          family = f.family ?? family;
          fontWeight = f.weight ?? fontWeight;
          size = f.size ?? size;
          lineHeight = f.lineHeight ?? lineHeight;
        } else if (d.property === "font-weight") fontWeight = value;
        else if (d.property === "font-size") size = value;
        else if (d.property === "line-height") lineHeight = value;
        else if (d.property === "letter-spacing") letterSpacing = value;
        else if (d.property === "text-transform") transform = value;
      }

      if (family && usage > 0) {
        const primary = primaryFamily(family) ?? splitFontStack(family)[0];
        if (primary) {
          const amount = weight * (isRoot ? 12 : role?.startsWith("h") ? 4 : 1);
          fontUsage.push({ family: primary, stack: family, fontWeight: fontWeight ?? "400", fontStyle: "normal", role: role ?? "body", amount });
        }
      }

      if (role && (family || size || fontWeight || lineHeight)) {
        const prev = typeByRole.get(role) ?? { role, count: 0 };
        typeByRole.set(role, {
          ...prev,
          stack: family ?? prev.stack,
          family: family ? primaryFamily(family) ?? prev.family : prev.family,
          size: size ?? prev.size,
          weight: fontWeight ?? prev.weight,
          lineHeight: lineHeight ?? prev.lineHeight,
          letterSpacing: letterSpacing ?? prev.letterSpacing,
          textTransform: transform ?? prev.textTransform,
          count: prev.count + 1,
        });
      }
    }
  }

  const body = typeByRole.get("body");
  const ORDER = ["h1", "h2", "h3", "h4", "h5", "h6", "body", "a", "nav", "button", "input", "label", "small", "blockquote", "code"];
  const typography: TypeStyle[] = ORDER.filter((r) => typeByRole.has(r)).map((r) => {
    const t = typeByRole.get(r)!;
    const stack = t.stack ?? body?.stack ?? "";
    const sizeValue = t.size ?? (r === "body" ? "16px" : "inherit");
    return {
      role: r,
      family: t.family ?? primaryFamily(stack) ?? body?.family ?? "",
      stack,
      size: sizeValue,
      sizePx: toPx(sizeValue),
      weight: t.weight ?? (/^h[1-6]$/.test(r) ? "700" : "400"),
      lineHeight: t.lineHeight ?? "normal",
      letterSpacing: t.letterSpacing ?? "normal",
      textTransform: t.textTransform ?? "none",
      sample: index.texts.get(r === "body" ? "p" : r),
      count: t.count,
    };
  });

  const variables = [...vars.entries()].map(([name, value]) => ({ name, value: resolveVars(value, vars) }));
  return { colors, fontUsage, typography, variables };
}

/** Background-image URLs from rules that the HTML actually uses. */
export function backgroundUrls(rules: CssRuleInfo[], index: UsageIndex): string[] {
  const urls = new Set<string>();
  for (const rule of rules) {
    const used = rule.selector.split(",").some((s) => selectorUsage(s.trim(), index) > 0);
    if (!used) continue;
    for (const d of rule.declarations) {
      if (!/^background(-image)?$/.test(d.property)) continue;
      for (const m of d.value.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
        if (m[1].startsWith("data:") || /\.(woff2?|ttf|otf|eot)(\?|$)/i.test(m[1])) continue;
        try {
          urls.add(new URL(m[1], rule.base).href);
        } catch {
          /* ignore */
        }
      }
    }
  }
  return [...urls];
}
