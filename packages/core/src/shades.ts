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
  /** Plain description, such as "Deep blue". */
  name: string;
  /** True for the step that holds the input colour. */
  isInput: boolean;
}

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

/** How each step is described, in step order. */
const TONES = ["Faint", "Very pale", "Pale", "Light", "Soft", "Medium", "Strong", "Deep", "Dark", "Very dark", "Darkest"];

/** Where each hue family ends on the OKLCH wheel. Past the last one it is pink again. */
const HUES: [number, string][] = [
  [8, "pink"], [20, "rose"], [38, "red"], [62, "orange"], [82, "amber"], [112, "yellow"], [138, "lime"], [170, "green"],
  [200, "teal"], [225, "cyan"], [270, "blue"], [284, "indigo"], [298, "violet"], [318, "purple"], [342, "magenta"], [360, "pink"],
];
/** Some hues go by another name once they are dark or pale. */
const DARK_NAMES: Record<string, string> = { orange: "brown", amber: "brown", yellow: "olive", lime: "olive green" };
const PALE_NAMES: Record<string, string> = { red: "pink" };
/** Below this chroma, at its strongest step, a scale reads as grey. */
const GREY_SCALE_CHROMA = 0.025;

function shadeName(hex: string, step: ShadeStep, hue: string): string {
  if (hex === "#FFFFFF") return "White";
  if (hex === "#000000") return "Black";
  const named = (step >= 600 && DARK_NAMES[hue]) || (step <= 300 && PALE_NAMES[hue]) || hue;
  return `${TONES[SHADE_STEPS.indexOf(step)]} ${named}`;
}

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

  const hue = peak < GREY_SCALE_CHROMA ? "grey" : HUES.find(([end]) => h <= end)![1];

  return SHADE_STEPS.map((step, i) => {
    if (i === at) return { step, hex, name: shadeName(hex, step, hue), isInput: true };
    const pull = 0.5 ** Math.abs(i - at);
    const shade = oklchToHex(LIGHTNESS[i] + lightnessGap * pull, peak * CHROMA[i] * chromaGap ** pull, h);
    return { step, hex: shade, name: shadeName(shade, step, hue), isInput: false };
  });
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
