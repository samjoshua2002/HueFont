/**
 * Shade scales (50–950) built in OKLCH, so equal steps look equally far apart whatever the hue.
 * The colour you start from is kept exactly as given and the other steps are built around it.
 */
import { clampChroma, converter } from "culori";
import { contrastRatio, parseCssColor } from "./color";
import { hexToRgb, rgbToHex } from "./match";

const toOklch = converter("oklch");
const toRgb = converter("rgb");

export const SHADE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type ShadeStep = (typeof SHADE_STEPS)[number];

/** OKLCH lightness each step aims for. */
const LIGHTNESS = [0.975, 0.945, 0.895, 0.825, 0.735, 0.64, 0.55, 0.47, 0.395, 0.325, 0.24];
/** Share of the scale's full chroma each step gets: tints and deep shades carry less. */
const CHROMA = [0.18, 0.32, 0.52, 0.75, 0.92, 1, 1, 0.9, 0.76, 0.62, 0.45];

/** Below this chroma a colour is a grey, and its hue is only rounding noise. */
const GREY_CHROMA = 0.002;
/** How far a pale or dark input may be boosted when working out the chroma of the middle steps. */
const BOOST_LIMIT = 0.17;

export interface Shade {
  step: ShadeStep;
  /** Uppercase #RRGGBB. */
  hex: string;
  /** True for the step that holds the input colour. */
  isInput: boolean;
}

export type ShadeScaleName = "brand" | "neutral" | "success" | "warning" | "error";
export type ShadeScales = Record<ShadeScaleName, Shade[]>;

/** "#abc", "abc", "#aabbcc" or "aabbcc" → "#AABBCC". Anything else → null. */
export function normalizeHex(input: string): string | null {
  const h = input.trim().replace(/^#/, "");
  return /^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(h) ? rgbToHex(hexToRgb(h)) : null;
}

/** OKLCH → hex, lowering chroma (never lightness or hue) until the colour fits in sRGB. */
function oklchToHex(l: number, c: number, h: number): string {
  const { r, g, b } = toRgb(clampChroma({ mode: "oklch", l, c, h }, "oklch"));
  return rgbToHex([r * 255, g * 255, b * 255]);
}

function parseOklch(hex: string): { l: number; c: number; h: number } {
  const [r, g, b] = hexToRgb(hex);
  const { l, c, h } = toOklch({ mode: "rgb", r: r / 255, g: g / 255, b: b / 255 });
  return c < GREY_CHROMA ? { l, c: 0, h: 0 } : { l, c, h: h ?? 0 };
}

const scaleFrom = (peak: number, h: number): Shade[] =>
  SHADE_STEPS.map((step, i) => ({ step, hex: oklchToHex(LIGHTNESS[i], peak * CHROMA[i], h), isInput: false }));

/** The 50–950 scale around a colour. The colour itself sits, unchanged, at the step closest to it in lightness. */
export function shadeScale(input: string): Shade[] {
  const hex = normalizeHex(input);
  if (!hex) throw new Error(`Not a hex colour: ${input}`);
  const { l, c, h } = parseOklch(hex);

  let at = 0;
  LIGHTNESS.forEach((target, i) => {
    if (Math.abs(target - l) < Math.abs(LIGHTNESS[at] - l)) at = i;
  });

  const peak = Math.min(c / CHROMA[at], Math.max(c, BOOST_LIMIT));
  // The input rarely lands exactly on the curves. Spread the gap over its neighbours, halving
  // at each step, so there is no visible jump next to it.
  const lightnessGap = l - LIGHTNESS[at];
  const chromaGap = peak > 0 ? c / (peak * CHROMA[at]) : 1;

  return SHADE_STEPS.map((step, i) => {
    if (i === at) return { step, hex, isInput: true };
    const pull = 0.5 ** Math.abs(i - at);
    return {
      step,
      hex: oklchToHex(LIGHTNESS[i] + lightnessGap * pull, peak * CHROMA[i] * chromaGap ** pull, h),
      isInput: false,
    };
  });
}

/** Greys with a trace of the colour's hue. A grey, black or white input gives pure greys. */
export function neutralScale(input: string): Shade[] {
  const { c, h } = parseOklch(input);
  return scaleFrom(Math.min(c * 0.15, 0.018), h);
}

/** Fixed hues and chroma, so the meaning holds whatever the brand colour is. */
const STATUS_SCALES = {
  success: scaleFrom(0.16, 150),
  warning: scaleFrom(0.16, 75),
  error: scaleFrom(0.21, 26),
};

/** The colour's own scale, a matching neutral, and success, warning and error. */
export function shadeScales(input: string): ShadeScales {
  return { brand: shadeScale(input), neutral: neutralScale(input), ...STATUS_SCALES };
}

/** WCAG AA contrast for normal-size text. */
export const AA_CONTRAST = 4.5;

export function hexContrast(a: string, b: string): number {
  return contrastRatio(parseCssColor(a)!, parseCssColor(b)!);
}

/** White text where it passes AA, otherwise black, which then always does. */
export function textOn(hex: string): "#000000" | "#FFFFFF" {
  return hexContrast(hex, "#FFFFFF") >= AA_CONTRAST ? "#FFFFFF" : "#000000";
}
