/**
 * Pulls two accent colours out of a loaded photo and publishes them as CSS variables
 * (--accent-a, --accent-ink, --color-signal) on <html>, so `.btn-accent` buttons take a flat
 * fill from whatever photo the header is showing. Greyscale photos leave the theme defaults alone.
 */

type HSL = [number, number, number];

function rgbToHsl(r: number, g: number, b: number): HSL {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

const css = ([h, s, l]: HSL) => `hsl(${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%)`;
const hueGap = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

export function publishAccent(img: HTMLImageElement) {
  let data: Uint8ClampedArray;
  try {
    const size = 32;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, size, size);
    data = ctx.getImageData(0, 0, size, size).data;
  } catch {
    return; // canvas tainted or unavailable: keep the defaults
  }

  // Weight 12 hue buckets by saturation, ignoring near-greys and near-black/white.
  const bins = Array.from({ length: 12 }, () => ({ w: 0, h: 0, s: 0 }));
  for (let i = 0; i < data.length; i += 4) {
    const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);
    if (s < 0.3 || l < 0.12 || l > 0.9) continue;
    const bin = bins[Math.floor(h / 30) % 12];
    const w = s * (1 - Math.abs(l - 0.5));
    bin.w += w;
    bin.h += h * w;
    bin.s += s * w;
  }
  const ranked = bins
    .filter((b) => b.w > 0)
    .map((b) => ({ w: b.w, h: b.h / b.w, s: b.s / b.w }))
    .sort((a, b) => b.w - a.w);
  const root = document.documentElement.style;
  if (!ranked.length || ranked[0].w < 3) {
    root.removeProperty("--accent-a");
        root.removeProperty("--accent-ink");
    root.removeProperty("--color-signal");
    return;
  }

  const first = ranked[0];
  const sat = (s: number) => Math.min(0.9, Math.max(0.6, s));
  const a: HSL = [first.h, sat(first.s), 0.52];

  root.setProperty("--accent-a", css(a));
  root.setProperty("--color-signal", css(a));
  // Yellows and greens stay light at this lightness; everything else reads best with white text.
  const lightHue = (h: number) => h >= 45 && h <= 165;
  root.setProperty("--accent-ink", lightHue(a[0]) ? "#000" : "#fff");
}

export type Swatch = { hex: string; share: number };

/** The main colours of a loaded image, biggest first, with each colour's share of the picture. */
export function extractPalette(img: HTMLImageElement, count = 5): Swatch[] {
  let data: Uint8ClampedArray;
  try {
    const size = 48;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return [];
    ctx.drawImage(img, 0, 0, size, size);
    data = ctx.getImageData(0, 0, size, size).data;
  } catch {
    return [];
  }
  // Bucket into a coarse RGB grid, then merge buckets that look alike.
  const buckets = new Map<number, { r: number; g: number; b: number; n: number }>();
  for (let i = 0; i < data.length; i += 4) {
    const key = ((data[i] >> 5) << 6) | ((data[i + 1] >> 5) << 3) | (data[i + 2] >> 5);
    const bk = buckets.get(key) ?? { r: 0, g: 0, b: 0, n: 0 };
    bk.r += data[i];
    bk.g += data[i + 1];
    bk.b += data[i + 2];
    bk.n++;
    buckets.set(key, bk);
  }
  const total = data.length / 4;
  const colours = [...buckets.values()]
    .map((b) => ({ r: b.r / b.n, g: b.g / b.n, b: b.b / b.n, n: b.n }))
    .sort((a, b) => b.n - a.n);
  const picked: typeof colours = [];
  for (const c of colours) {
    const near = picked.find((p) => Math.hypot(p.r - c.r, p.g - c.g, p.b - c.b) < 56);
    if (near) near.n += c.n;
    else picked.push({ ...c });
  }
  const hex = (v: number) => Math.round(v).toString(16).padStart(2, "0");
  return picked
    .sort((a, b) => b.n - a.n)
    .slice(0, count)
    .map((c) => ({ hex: `#${hex(c.r)}${hex(c.g)}${hex(c.b)}`.toUpperCase(), share: Math.round((c.n / total) * 100) }));
}

/* The header photo's palette, shared with any component that wants to show it. */
const EMPTY: Swatch[] = [];
let current: Swatch[] = EMPTY;
const listeners = new Set<() => void>();
export const paletteStore = {
  set(next: Swatch[]) {
    current = next;
    listeners.forEach((l) => l());
  },
  get: () => current,
  getServer: () => EMPTY,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

export type Spot = { hex: string; left: number; top: number };

/** The main colours of an image, each with a point (in % of width and height) where it appears. */
export function findSpots(img: HTMLImageElement, count = 6): Spot[] {
  const swatches = extractPalette(img, count);
  if (!swatches.length) return [];
  const w = 64;
  const h = Math.max(1, Math.round((w * img.naturalHeight) / Math.max(1, img.naturalWidth)));
  let data: Uint8ClampedArray;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return [];
    ctx.drawImage(img, 0, 0, w, h);
    data = ctx.getImageData(0, 0, w, h).data;
  } catch {
    return [];
  }
  const taken: { x: number; y: number }[] = [];
  return swatches.map((s) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(s.hex.slice(i, i + 2), 16));
    let best = { d: Infinity, x: w / 2, y: h / 2 };
    // Keep away from the edges and from spots already placed, so the markers spread out.
    for (let y = Math.round(h * 0.1); y < h * 0.9; y++) {
      for (let x = Math.round(w * 0.08); x < w * 0.92; x++) {
        const i = (y * w + x) * 4;
        let d = Math.hypot(data[i] - r, data[i + 1] - g, data[i + 2] - b);
        if (taken.some((t) => Math.hypot(t.x - x, t.y - y) < w * 0.16)) d += 80;
        if (d < best.d) best = { d, x, y };
      }
    }
    taken.push({ x: best.x, y: best.y });
    return { hex: s.hex, left: (best.x / w) * 100, top: (best.y / h) * 100 };
  });
}
