/* Colour helpers shared by the service worker, the popup and the results panel. Plain script: it defines
   globals so the service worker can importScripts() it and pages can load it with a <script> tag. */

const HUEFONT_API = "https://8787-agq7p3wkg2bdfmbpbx5lgyn7gq.instabox.tech";
const HUEFONT_SITE = "https://www.huefont.in";

/** The main colours of RGBA pixel data, biggest first, each with its share of the picture (same method as the site). */
function extractPalette(data, count = 6) {
  const buckets = new Map();
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue; // skip transparent pixels (logos, cut-outs)
    total++;
    const key = ((data[i] >> 5) << 6) | ((data[i + 1] >> 5) << 3) | (data[i + 2] >> 5);
    const b = buckets.get(key) || { r: 0, g: 0, b: 0, n: 0 };
    b.r += data[i];
    b.g += data[i + 1];
    b.b += data[i + 2];
    b.n++;
    buckets.set(key, b);
  }
  if (!total) return [];
  const colours = [...buckets.values()]
    .map((b) => ({ r: b.r / b.n, g: b.g / b.n, b: b.b / b.n, n: b.n }))
    .sort((a, b) => b.n - a.n);
  const picked = [];
  for (const c of colours) {
    const near = picked.find((p) => Math.hypot(p.r - c.r, p.g - c.g, p.b - c.b) < 48);
    if (near) near.n += c.n;
    else picked.push({ ...c });
  }
  return picked
    .sort((a, b) => b.n - a.n)
    .slice(0, count)
    .map((c) => ({ hex: rgbToHex([c.r, c.g, c.b]), share: Math.max(1, Math.round((c.n / total) * 100)) }));
}

function rgbToHex([r, g, b]) {
  const h = (v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`.toUpperCase();
}

function hexToRgb(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** [h 0–360, s 0–1, l 0–1] */
function rgbToHsl([r, g, b]) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

function hslToRgb([h, s, l]) {
  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return [f(0), f(8), f(4)];
}

function luminance(rgb) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** The picture's most vivid colour, lightened until it reads on the panel's near-black, plus the text colour for it. */
function accentFor(palette) {
  const bg = [11, 11, 11];
  const ranked = palette
    .map((p) => ({ hsl: rgbToHsl(hexToRgb(p.hex)), share: p.share }))
    .sort((a, b) => b.hsl[1] * Math.sqrt(b.share) - a.hsl[1] * Math.sqrt(a.share));
  const first = ranked[0];
  if (!first || first.hsl[1] < 0.12) return { fill: "#FFFFFF", ink: "#000000" };
  const h = first.hsl[0];
  const s = Math.min(0.9, Math.max(0.55, first.hsl[1]));
  let l = 0.5;
  while (l < 0.9 && contrast(hslToRgb([h, s, l]), bg) < 4.5) l += 0.01;
  const fill = hslToRgb([h, s, l]);
  const ink = contrast(fill, [0, 0, 0]) >= contrast(fill, [255, 255, 255]) ? "#000000" : "#FFFFFF";
  return { fill: rgbToHex(fill), ink };
}

/** Lighter and darker steps of one colour, for a single picked colour. */
function shadesOf(hex) {
  const [h, s] = rgbToHsl(hexToRgb(hex));
  return [0.88, 0.74, 0.6, 0.46, 0.32, 0.18].map((l) => ({ hex: rgbToHex(hslToRgb([h, s, l])), share: 0 }));
}

function formatsOf(hex) {
  const rgb = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(rgb);
  return {
    HEX: hex,
    RGB: `rgb(${rgb.join(", ")})`,
    HSL: `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`,
  };
}

function paletteCss(palette) {
  return `:root {\n${palette.map((p, i) => `  --colour-${i + 1}: ${p.hex};`).join("\n")}\n}`;
}
