import { converter, parse } from "culori";
import type { ColorReport, ColorRole, ColorSample } from "./types";

export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

const toRgb = converter("rgb");
const toOklab = converter("oklab");

const IGNORED = new Set([
  "",
  "transparent",
  "currentcolor",
  "inherit",
  "initial",
  "unset",
  "revert",
  "none",
  "auto",
]);

/** Parse any CSS colour (hex, rgb, hsl, oklch, named…) into 0–255 RGB + alpha. */
export function parseCssColor(input: string): Rgba | null {
  const s = input.trim().toLowerCase();
  if (IGNORED.has(s) || s.includes("var(")) return null;
  const parsed = parse(s);
  if (!parsed) return null;
  const rgb = toRgb(parsed);
  if (!rgb) return null;
  const ch = (v: number | undefined) => Math.round(Math.min(1, Math.max(0, v ?? 0)) * 255);
  return { r: ch(rgb.r), g: ch(rgb.g), b: ch(rgb.b), a: rgb.alpha ?? 1 };
}

export function toHex({ r, g, b }: { r: number; g: number; b: number }): string {
  return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
}

export type ColorFormat = "hex" | "rgb" | "cmyk" | "hsb";

/** Convert 0–255 RGB into CMYK percentages [c, m, y, k] (0–100). */
export function toCmyk([r, g, b]: [number, number, number]): [number, number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k >= 1) return [0, 0, 0, 100];
  const c = Math.round(((1 - rn - k) / (1 - k)) * 100);
  const m = Math.round(((1 - gn - k) / (1 - k)) * 100);
  const y = Math.round(((1 - bn - k) / (1 - k)) * 100);
  return [c, m, y, Math.round(k * 100)];
}

/** Convert 0–255 RGB into HSB/HSV [h (0–359), s (0–100), b (0–100)]. */
export function toHsb([r, g, b]: [number, number, number]): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
    else if (max === gn) h = ((bn - rn) / d + 2) * 60;
    else h = ((rn - gn) / d + 4) * 60;
  }
  const s = max === 0 ? 0 : Math.round((d / max) * 100);
  return [Math.round(h) % 360, s, Math.round(max * 100)];
}

/** Format a colour into HEX, RGB, CMYK, or HSB string ready to display or copy. */
export function formatColor(c: Pick<ColorReport, "hex" | "rgb" | "alpha">, format: ColorFormat): string {
  const [r, g, b] = c.rgb;
  switch (format) {
    case "hex":
      return c.hex;
    case "rgb":
      return c.alpha < 1 ? `rgba(${r}, ${g}, ${b}, ${Number(c.alpha.toFixed(2))})` : `rgb(${r}, ${g}, ${b})`;
    case "cmyk": {
      const [cy, m, y, k] = toCmyk(c.rgb);
      return `cmyk(${cy}%, ${m}%, ${y}%, ${k}%)`;
    }
    case "hsb": {
      const [h, s, br] = toHsb(c.rgb);
      return `hsb(${h}°, ${s}%, ${br}%)`;
    }
  }
}

const COLOR_TOKEN =
  /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\((?:[^()]|\([^()]*\))*\)|\b[a-z]{3,20}\b/gi;

/** Pull every colour literal out of a CSS value such as "1px solid #eee, 0 0 0 rgba(0,0,0,.2)". */
export function extractColorTokens(value: string): string[] {
  const out: string[] = [];
  for (const m of value.matchAll(COLOR_TOKEN)) {
    const token = m[0];
    if (/^[a-z]+$/i.test(token) && !NAMED_COLORS.has(token.toLowerCase())) continue;
    if (parseCssColor(token)) out.push(token);
  }
  return out;
}

/** Relative luminance (WCAG). */
export function luminance({ r, g, b }: { r: number; g: number; b: number }): number {
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrastRatio(a: Rgba | ColorReport, b: Rgba | ColorReport): number {
  const la = luminance(asRgb(a));
  const lb = luminance(asRgb(b));
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

function asRgb(c: Rgba | ColorReport) {
  return "hex" in c ? { r: c.rgb[0], g: c.rgb[1], b: c.rgb[2] } : c;
}

/** Text colour (pure black or white) that reads best on top of a swatch. */
export function inkFor(c: ColorReport): "#000000" | "#FFFFFF" {
  return luminance(asRgb(c)) > 0.4 ? "#000000" : "#FFFFFF";
}

function oklabDistance(a: [number, number, number], b: [number, number, number]): number {
  const pa = toOklab({ mode: "rgb", r: a[0] / 255, g: a[1] / 255, b: a[2] / 255 });
  const pb = toOklab({ mode: "rgb", r: b[0] / 255, g: b[1] / 255, b: b[2] / 255 });
  return Math.hypot(pa.l - pb.l, pa.a - pb.a, pa.b - pb.b);
}

/**
 * Turn raw colour samples into a ranked palette.
 * Near-identical colours (ΔE in OKLab < threshold) are merged into the heavier one.
 */
export function aggregateColors(
  samples: ColorSample[],
  opts: { mergeThreshold?: number; limit?: number } = {},
): ColorReport[] {
  const threshold = opts.mergeThreshold ?? 0.018;
  const limit = opts.limit ?? 48;
  const byHex = new Map<string, ColorReport & { weight: number }>();

  for (const s of samples) {
    const c = parseCssColor(s.css);
    if (!c || c.a < 0.08 || s.weight <= 0) continue;
    const hex = toHex(c);
    let entry = byHex.get(hex);
    if (!entry) {
      entry = { hex, rgb: [c.r, c.g, c.b], alpha: c.a, share: 0, roles: [], variables: [], weight: 0 };
      byHex.set(hex, entry);
    }
    entry.weight += s.weight * Math.max(0.25, c.a);
    if (!entry.roles.includes(s.role)) entry.roles.push(s.role);
    if (s.variable && !entry.variables.includes(s.variable)) entry.variables.push(s.variable);
  }

  const sorted = [...byHex.values()].sort((a, b) => b.weight - a.weight);
  const merged: (ColorReport & { weight: number })[] = [];
  for (const c of sorted) {
    const target = merged.find((m) => oklabDistance(m.rgb, c.rgb) < threshold);
    if (target) {
      target.weight += c.weight;
      for (const r of c.roles) if (!target.roles.includes(r)) target.roles.push(r);
      for (const v of c.variables) if (!target.variables.includes(v)) target.variables.push(v);
    } else {
      merged.push({ ...c, roles: [...c.roles], variables: [...c.variables] });
    }
  }

  const total = merged.reduce((sum, c) => sum + c.weight, 0) || 1;
  return merged.slice(0, limit).map(({ weight, ...c }) => ({
    ...c,
    share: weight / total,
    roles: c.roles.sort() as ColorRole[],
  }));
}

export const NAMED_COLORS = new Set(
  (
    "aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown " +
    "burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan " +
    "darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid " +
    "darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet " +
    "deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro " +
    "ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki " +
    "lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow " +
    "lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray " +
    "lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine " +
    "mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen " +
    "mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace " +
    "olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred " +
    "papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue " +
    "saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey " +
    "snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow " +
    "yellowgreen"
  ).split(" "),
);
