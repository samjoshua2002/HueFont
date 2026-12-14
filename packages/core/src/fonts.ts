import type { FontFile, FontReport, FontSource, FontUsageSample } from "./types";

export const GENERIC_FAMILIES = new Set([
  "serif",
  "sans-serif",
  "monospace",
  "cursive",
  "fantasy",
  "system-ui",
  "ui-serif",
  "ui-sans-serif",
  "ui-monospace",
  "ui-rounded",
  "emoji",
  "math",
  "fangsong",
  "-apple-system",
  "blinkmacsystemfont",
  "inherit",
  "initial",
  "unset",
  "revert",
  "apple color emoji",
  "segoe ui emoji",
  "segoe ui symbol",
  "noto color emoji",
]);

export const SYSTEM_FONTS = new Set([
  "arial",
  "helvetica",
  "helvetica neue",
  "segoe ui",
  "times",
  "times new roman",
  "georgia",
  "courier",
  "courier new",
  "verdana",
  "tahoma",
  "trebuchet ms",
  "sf pro",
  "sf pro text",
  "sf pro display",
  "sf mono",
  "menlo",
  "monaco",
  "consolas",
  "ubuntu",
  "cantarell",
  "oxygen",
  "fira sans",
  "droid sans",
  "lucida grande",
  "lucida console",
  "garamond",
  "palatino",
  "impact",
  "liberation mono",
  "dejavu sans",
]);

/** Split a font-family stack: `"Inter", system-ui, 'Segoe UI'` → ["Inter", "system-ui", "Segoe UI"]. */
export function splitFontStack(stack: string): string[] {
  const out: string[] = [];
  let current = "";
  let quote: string | null = null;
  for (const ch of stack) {
    if (quote) {
      if (ch === quote) quote = null;
      else current += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === ",") {
      if (current.trim()) out.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim()) out.push(current.trim());
  return out.map((f) => f.replace(/\s+/g, " ").replace(/\s*!important$/i, ""));
}

export function isGeneric(family: string): boolean {
  return GENERIC_FAMILIES.has(family.toLowerCase()) || family.toLowerCase().startsWith("var(");
}

/** Fallback faces that frameworks generate to reduce layout shift — not real brand fonts. */
export function isFallbackFace(family: string): boolean {
  return /(^|[_\s-])fallback($|[_\s-])/i.test(family) || /\bAdjusted\b.*\bFallback\b/i.test(family);
}

/**
 * Turn hashed or framework names back into the real family:
 *  "__Inter_d65c78" → "Inter", "__Instrument_Serif_5a1f2c" → "Instrument Serif",
 *  "inter-latin-400-normal" stays as is, "Satoshi-Variable" → "Satoshi".
 */
export function cleanFamilyName(family: string): string {
  let name = family.trim().replace(/^['"]|['"]$/g, "");
  const nextFont = name.match(/^__(.+?)_[0-9a-f]{5,8}$/i);
  if (nextFont) name = nextFont[1].replace(/_/g, " ");
  name = name.replace(/[-_ ](Variable|VF|Var)$/i, "");
  return name;
}

/** The first real (non-generic, non-fallback) family in a stack. */
export function primaryFamily(stack: string): string | undefined {
  return splitFontStack(stack).find((f) => !isGeneric(f) && !isFallbackFace(f));
}

export interface GoogleFamily {
  family: string;
  weights: number[];
}

/** Parse a fonts.googleapis.com stylesheet URL (css and css2 syntaxes). */
export function parseGoogleFontsUrl(href: string): GoogleFamily[] {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return [];
  }
  if (!/fonts\.googleapis\.com$/i.test(url.hostname)) return [];
  const families = url.searchParams.getAll("family").flatMap((f) => f.split("|"));
  return families
    .map((raw) => {
      const [namePart, spec = ""] = raw.split(":");
      const family = namePart.replace(/\+/g, " ").trim();
      const weights = new Set<number>();
      if (spec.includes("@")) {
        // css2: ital,wght@0,400;1,700  or  wght@400;700  or  wght@100..900
        const [axes, values] = spec.split("@");
        const axisList = axes.split(",");
        const wIndex = axisList.indexOf("wght");
        for (const tuple of values.split(";")) {
          const parts = tuple.split(",");
          const w = wIndex >= 0 ? parts[wIndex] : undefined;
          if (!w) continue;
          if (w.includes("..")) {
            const [lo, hi] = w.split("..").map(Number);
            for (let x = Math.ceil(lo / 100) * 100; x <= hi; x += 100) weights.add(x);
          } else if (!Number.isNaN(Number(w))) weights.add(Number(w));
        }
      } else if (spec) {
        // css v1: 400,700italic
        for (const v of spec.split(",")) {
          const n = parseInt(v, 10);
          if (!Number.isNaN(n)) weights.add(n);
        }
      }
      if (weights.size === 0) weights.add(400);
      return { family, weights: [...weights].sort((a, b) => a - b) };
    })
    .filter((f) => f.family);
}

export function normalizeWeight(w: string | number | undefined): number {
  if (w === undefined) return 400;
  const s = String(w).trim().toLowerCase();
  if (s === "normal" || s === "") return 400;
  if (s === "bold") return 700;
  if (s === "lighter") return 300;
  if (s === "bolder") return 800;
  const n = parseInt(s, 10);
  return Number.isNaN(n) ? 400 : n;
}

export function classifySource(
  family: string,
  files: FontFile[],
  googleFamilies: Set<string>,
): FontSource {
  const lower = family.toLowerCase();
  if (googleFamilies.has(lower) || files.some((f) => /fonts\.gstatic\.com/i.test(f.url))) return "google";
  if (files.some((f) => /(typekit\.net|use\.typekit|fonts\.adobe\.com)/i.test(f.url))) return "adobe";
  if (files.length > 0) return "self-hosted";
  if (SYSTEM_FONTS.has(lower)) return "system";
  return "unknown";
}

export function googleSpecimenUrl(name: string): string {
  return `https://fonts.google.com/specimen/${encodeURIComponent(name).replace(/%20/g, "+")}`;
}

/**
 * Combine usage samples, @font-face files and Google Fonts links into one list,
 * ordered by how much text each font sets.
 */
export function aggregateFonts(input: {
  usage: FontUsageSample[];
  files: { family?: string; url: string; weight?: string; style?: string; format?: string }[];
  googleFamilies: GoogleFamily[];
  /** Families confirmed loaded by the browser (full scan). */
  loaded?: Set<string>;
}): FontReport[] {
  const googleSet = new Set(input.googleFamilies.map((g) => g.family.toLowerCase()));
  const map = new Map<string, FontReport & { amount: number }>();

  const get = (rawFamily: string) => {
    const name = cleanFamilyName(rawFamily);
    const key = name.toLowerCase();
    let entry = map.get(key);
    if (!entry) {
      entry = { family: rawFamily, name, source: "unknown", weights: [], styles: [], usedBy: [], files: [], share: 0, amount: 0 };
      map.set(key, entry);
    }
    return entry;
  };

  for (const u of input.usage) {
    const fam = u.family;
    if (!fam || isGeneric(fam) || isFallbackFace(fam)) continue;
    const e = get(fam);
    e.amount += u.amount;
    const w = normalizeWeight(u.fontWeight);
    if (!e.weights.includes(w)) e.weights.push(w);
    const st = u.fontStyle || "normal";
    if (!e.styles.includes(st)) e.styles.push(st);
    if (u.role && !e.usedBy.includes(u.role)) e.usedBy.push(u.role);
  }

  for (const f of input.files) {
    if (!f.family || isFallbackFace(f.family)) continue;
    const key = cleanFamilyName(f.family).toLowerCase();
    // Only attach files to fonts we saw in use, or keep declared faces with low weight.
    const e = map.get(key) ?? get(f.family);
    if (!e.files.some((x) => x.url === f.url)) e.files.push({ url: f.url, format: f.format, weight: f.weight, style: f.style });
  }

  for (const g of input.googleFamilies) {
    const e = get(g.family);
    for (const w of g.weights) if (!e.weights.includes(w)) e.weights.push(w);
  }

  const list = [...map.values()].filter((e) => e.amount > 0 || e.files.length > 0 || googleSet.has(e.name.toLowerCase()));
  const total = list.reduce((s, e) => s + e.amount, 0) || 1;

  return list
    .map(({ amount, ...e }) => {
      const source = classifySource(e.name, e.files, googleSet);
      return {
        ...e,
        source,
        weights: e.weights.sort((a, b) => a - b),
        share: amount / total,
        specimenUrl: source === "google" ? googleSpecimenUrl(e.name) : undefined,
        _amount: amount,
      };
    })
    .sort((a, b) => b._amount - a._amount || b.files.length - a.files.length)
    .map(({ _amount, ...e }) => e);
}
