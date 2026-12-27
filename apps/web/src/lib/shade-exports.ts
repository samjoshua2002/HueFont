import { colorCode, colorParts, type ColorNotation, type Shade } from "@huefont/core";

export interface ShadeExport {
  key: string;
  label: string;
  /** The ways this format can hold a colour. The first is used when the chosen one isn't here. */
  colors: ColorNotation[];
  build: (shades: Shade[], color: ColorNotation) => string;
}

const ANY: ColorNotation[] = ["hex", "oklch", "hsl", "rgb"];

const each = (shades: Shade[], line: (step: number, hex: string) => string) => shades.map(({ step, hex }) => line(step, hex)).join("\n");

/** Tokens as JSON, grouped as brand → step. Lists of numbers stay on one line. */
const tokens = (shades: Shade[], token: (hex: string) => object) =>
  JSON.stringify({ brand: Object.fromEntries(shades.map(({ step, hex }) => [step, token(hex)])) }, null, 2).replace(/\[[^\]]*\]/g, (list) =>
    list.replace(/\s+/g, " ").replace("[ ", "[").replace(" ]", "]"),
  );

/** A colour value as the W3C Design Tokens colour module (2025.10) writes it, with hex as the fallback. */
function w3cColor(hex: string, color: ColorNotation) {
  if (color === "oklch" || color === "hsl") return { colorSpace: color, components: colorParts(hex, color), hex };
  return { colorSpace: "srgb", components: colorParts(hex, "rgb").map((v) => Number((v / 255).toFixed(4))), hex };
}

/** Every way the Palette Maker can hand over its shades, in the order they are listed. */
export const SHADE_EXPORTS: ShadeExport[] = [
  {
    key: "tailwind3",
    label: "Tailwind 3",
    colors: ANY,
    build: (shades, color) => `'brand': {\n${each(shades, (step, hex) => `  '${step}': '${colorCode(hex, color)}',`)}\n},`,
  },
  {
    key: "tailwind4",
    label: "Tailwind 4",
    colors: ANY,
    build: (shades, color) => `@theme {\n${each(shades, (step, hex) => `  --color-brand-${step}: ${colorCode(hex, color)};`)}\n}`,
  },
  {
    key: "css",
    label: "CSS",
    colors: ANY,
    build: (shades, color) => `:root {\n${each(shades, (step, hex) => `  --brand-${step}: ${colorCode(hex, color)};`)}\n}`,
  },
  {
    key: "scss",
    label: "SCSS",
    colors: ANY,
    build: (shades, color) => each(shades, (step, hex) => `$brand-${step}: ${colorCode(hex, color)};`),
  },
  { key: "svg", label: "SVG", colors: ["hex"], build: shadesSvg },
  {
    // The plugin's default "legacy" token format. It has no OKLCH, and documents HSL only with an alpha.
    key: "tokens-studio",
    label: "Tokens Studio (Figma)",
    colors: ["hex", "hsl", "rgb"],
    build: (shades, color) =>
      tokens(shades, (hex) => ({ value: colorCode(hex, color).replace(/^hsl\((.*)\)$/, "hsla($1, 1)"), type: "color" })),
  },
  {
    key: "w3c",
    label: "W3C Design Tokens",
    colors: ["rgb", "oklch", "hsl"],
    build: (shades, color) => tokens(shades, (hex) => ({ $type: "color", $value: w3cColor(hex, color) })),
  },
];

/**
 * Every shade as a labelled swatch. Figma turns pasted SVG code into editable layers, named after
 * the ids. The white card keeps the labels readable on a dark canvas.
 */
export function shadesSvg(shades: Shade[]): string {
  const [size, gap, pad] = [176, 16, 32];
  const width = pad * 2 + shades.length * size + (shades.length - 1) * gap;
  const height = pad * 2 + size + 84;
  const swatches = shades.map(({ step, hex, name }, i) => {
    const x = pad + i * (size + gap);
    const y = pad + size;
    return `  <g id="brand-${step}">
    <rect x="${x}" y="${pad}" width="${size}" height="${size}" rx="20" fill="${hex}"/>
    <text x="${x}" y="${y + 30}" font-weight="600" fill="#111111">${name}</text>
    <text x="${x}" y="${y + 54}" fill="#4A4A4A">brand-${step}</text>
    <text x="${x}" y="${y + 78}" fill="#4A4A4A">${hex}</text>
  </g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" font-family="Plus Jakarta Sans" font-size="16">
  <rect id="Background" width="${width}" height="${height}" rx="32" fill="#FFFFFF"/>
${swatches.join("\n")}
</svg>`;
}
