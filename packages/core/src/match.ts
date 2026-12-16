/**
 * Colour maths for matching colours by how alike they look: CIELAB conversion, Delta E,
 * HSL helpers and a mapping onto Unsplash's named colour filters. No AI, just arithmetic.
 */

export type Rgb = [number, number, number];

export function hexToRgb(hex: string): Rgb {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) || 0) as Rgb;
}

export function rgbToHex([r, g, b]: Rgb): string {
  return "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("").toUpperCase();
}

/** sRGB → CIELAB (D65). */
export function toLab(color: string | Rgb): [number, number, number] {
  const [r, g, b] = (typeof color === "string" ? hexToRgb(color) : color).map((v) => {
    const c = v / 255;
    return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92;
  });
  const x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
  const y = r * 0.2126 + g * 0.7152 + b * 0.0722;
  const z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}

/** CIE76 colour difference: about 2 is barely visible, above 30 is clearly another colour. */
export function deltaE(a: string | Rgb, b: string | Rgb): number {
  const p = toLab(a);
  const q = toLab(b);
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

/** Hue 0–360, saturation and lightness 0–1. */
export function toHsl([r, g, b]: Rgb): [number, number, number] {
  const rr = r / 255, gg = g / 255, bb = b / 255;
  const max = Math.max(rr, gg, bb), min = Math.min(rr, gg, bb);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = max === rr ? ((gg - bb) / d) % 6 : max === gg ? (bb - rr) / d + 2 : (rr - gg) / d + 4;
  h *= 60;
  return [h < 0 ? h + 360 : h, s, l];
}

export function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] =
    hue < 60 ? [c, x, 0] : hue < 120 ? [x, c, 0] : hue < 180 ? [0, c, x] : hue < 240 ? [0, x, c] : hue < 300 ? [x, 0, c] : [c, 0, x];
  return rgbToHex([(r + m) * 255, (g + m) * 255, (b + m) * 255]);
}

export const UNSPLASH_COLORS = [
  "black_and_white",
  "black",
  "white",
  "yellow",
  "orange",
  "red",
  "purple",
  "magenta",
  "green",
  "teal",
  "blue",
] as const;
export type UnsplashColor = (typeof UNSPLASH_COLORS)[number];

/** The Unsplash colour filter a colour falls under, by hue, saturation and lightness. */
export function unsplashColorFor(hex: string): UnsplashColor {
  const [h, s, l] = toHsl(hexToRgb(hex));
  if (l < 0.12) return "black";
  if (l > 0.93 && s < 0.5) return "white";
  if (s < 0.15) return l > 0.6 ? "white" : "black_and_white";
  // Pale, warm, desaturated tones (sand, peach) read as yellow/orange on Unsplash.
  if (h < 15 || h >= 345) return "red";
  if (h < 45) return "orange";
  if (h < 68) return "yellow";
  if (h < 160) return "green";
  if (h < 195) return "teal";
  if (h < 255) return "blue";
  if (h < 290) return "purple";
  return "magenta";
}

const B83 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz#$%*+,-.:;=?@[]^_{|}~";
const d83 = (s: string) => [...s].reduce((v, c) => v * 83 + B83.indexOf(c), 0);
const toLinear = (v: number) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const toSrgb = (v: number) => {
  const c = Math.max(0, Math.min(1, v));
  return Math.round((c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055) * 255);
};

/**
 * Decode a BlurHash (Unsplash sends one with every photo) into a tiny grid of colours,
 * a rough map of where the colours sit in the photo. Returns [] for an invalid hash.
 */
export function blurhashColors(hash: string, width = 6, height = 4): Rgb[] {
  if (!hash || hash.length < 6) return [];
  const size = d83(hash[0]);
  const ny = Math.floor(size / 9) + 1;
  const nx = (size % 9) + 1;
  if (hash.length !== 4 + 2 * nx * ny) return [];
  const max = (d83(hash[1]) + 1) / 166;
  const comps: number[][] = [];
  const dc = d83(hash.slice(2, 6));
  comps.push([toLinear(dc >> 16), toLinear((dc >> 8) & 255), toLinear(dc & 255)]);
  for (let i = 1; i < nx * ny; i++) {
    const v = d83(hash.slice(4 + i * 2, 6 + i * 2));
    const q = [Math.floor(v / 361), Math.floor(v / 19) % 19, v % 19];
    comps.push(q.map((n) => Math.sign(n - 9) * ((n - 9) / 9) ** 2 * max));
  }
  const out: Rgb[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const c = [0, 0, 0];
      for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++) {
          const basis = Math.cos((Math.PI * (x + 0.5) * i) / width) * Math.cos((Math.PI * (y + 0.5) * j) / height);
          const k = comps[i + j * nx];
          c[0] += k[0] * basis;
          c[1] += k[1] * basis;
          c[2] += k[2] * basis;
        }
      }
      out.push([toSrgb(c[0]), toSrgb(c[1]), toSrgb(c[2])]);
    }
  }
  return out;
}

/**
 * How well a photo's colours match a palette, 0 (identical) and up, in Delta E.
 * Half is coverage (is every palette colour somewhere in the photo?) and half is
 * fidelity (is most of the photo made of palette colours?).
 */
export function paletteDistance(palette: string[], photo: Rgb[]): number {
  if (!palette.length || !photo.length) return Infinity;
  const pal = palette.map((c) => toLab(c));
  const pix = photo.map((c) => toLab(c));
  const d = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const coverage = pal.reduce((s, c) => s + Math.min(...pix.map((p) => d(c, p))), 0) / pal.length;
  const fidelity = pix.reduce((s, p) => s + Math.min(...pal.map((c) => d(c, p))), 0) / pix.length;
  return (coverage + fidelity) / 2;
}
