/** One colour written out as hex, OKLCH, HSL or RGB. */
import { converter } from "culori";
import { hexToRgb, type Rgb } from "./match";

const toOklch = converter("oklch");
const toHsl = converter("hsl");

export type ColorNotation = "hex" | "oklch" | "hsl" | "rgb";

const round = (n: number, places: number) => Number(n.toFixed(places));

/**
 * A colour as three numbers: OKLCH lightness is 0–1, HSL saturation and lightness are 0–100, RGB is
 * 0–255. They are rounded, but stay fine enough to turn back into exactly the same hex.
 */
export function colorParts(hex: string, format: Exclude<ColorNotation, "hex">): [number, number, number] {
  const rgb: Rgb = hexToRgb(hex);
  if (format === "rgb") return rgb;
  const [r, g, b] = rgb.map((v) => v / 255);
  if (format === "hsl") {
    const { h = 0, s, l } = toHsl({ mode: "rgb", r, g, b });
    return [round(h, 1) % 360, round(s * 100, 1), round(l * 100, 1)];
  }
  const { l, c, h = 0 } = toOklch({ mode: "rgb", r, g, b });
  const chroma = round(c, 5);
  // A grey has no hue, only rounding noise.
  return [round(l, 4), chroma, chroma ? round(h, 2) % 360 : 0];
}

/** A colour as CSS, such as "#444CF7" or "rgb(68, 76, 247)". */
export function colorCode(hex: string, format: ColorNotation): string {
  if (format === "hex") return hex;
  const [a, b, c] = colorParts(hex, format);
  if (format === "rgb") return `rgb(${a}, ${b}, ${c})`;
  if (format === "hsl") return `hsl(${a}, ${b}%, ${c}%)`;
  return `oklch(${round(a * 100, 2)}% ${b} ${c})`;
}
