import { hexToRgb, toCmyk, toHsb, type ColorReport, type ScanReport, type Shade, type TypeStyle } from "@huefont/core";

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Token names: reuse the site's own variable names where it has them, else color-1, color-2… */
function tokenNames(colors: ColorReport[]): string[] {
  const used = new Set<string>();
  return colors.map((c, i) => {
    const fromVar = c.variables[0]?.replace(/^--/, "");
    let name = fromVar ? slug(fromVar) : `color-${i + 1}`;
    if (used.has(name)) name = `${name}-${i + 1}`;
    used.add(name);
    return name;
  });
}

const colorCodes = ({ hex, rgb }: Pick<ColorReport, "hex" | "rgb">) => ({ hex, rgb, cmyk: toCmyk(rgb), hsb: toHsb(rgb) });

export function paletteCss(colors: ColorReport[]): string {
  const names = tokenNames(colors);
  return `:root {\n${colors.map((c, i) => `  --${names[i]}: ${c.hex};`).join("\n")}\n}\n`;
}

export function paletteTailwind(colors: ColorReport[]): string {
  const names = tokenNames(colors);
  return `@theme {\n${colors.map((c, i) => `  --color-${names[i].replace(/^color-/, "")}: ${c.hex};`).join("\n")}\n}\n`;
}

export function paletteJson(colors: ColorReport[]): string {
  const names = tokenNames(colors);
  return JSON.stringify(
    Object.fromEntries(
      colors.map((c, i) => [
        names[i],
        {
          ...colorCodes(c),
          share: Number(c.share.toFixed(4)),
          roles: c.roles,
        },
      ]),
    ),
    null,
    2,
  );
}

/** Every shade as a palette colour named "brand-500", for paletteCss and paletteTailwind. */
export function shadeColors(shades: Shade[]): ColorReport[] {
  return shades.map(({ step, hex }) => ({ hex, rgb: hexToRgb(hex), alpha: 1, share: 0, roles: [], variables: [`--brand-${step}`] }));
}

/** Shades by step: { brand: { 50: { hex, rgb, … } } }. */
export function shadesJson(shades: Shade[]): string {
  return JSON.stringify(
    { brand: Object.fromEntries(shades.map(({ step, hex }) => [step, colorCodes({ hex, rgb: hexToRgb(hex) })])) },
    null,
    2,
  );
}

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

export function typeCss(t: TypeStyle): string {
  return [
    `font-family: ${t.stack || t.family};`,
    `font-size: ${t.size};`,
    `font-weight: ${t.weight};`,
    `line-height: ${t.lineHeight};`,
    t.letterSpacing !== "normal" ? `letter-spacing: ${t.letterSpacing};` : "",
    t.textTransform !== "none" ? `text-transform: ${t.textTransform};` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export function typographyCss(styles: TypeStyle[]): string {
  return styles.map((t) => `/* ${t.role} */\n.${t.role === "body" ? "body-text" : t.role} {\n  ${typeCss(t).replace(/\n/g, "\n  ")}\n}`).join("\n\n") + "\n";
}

/** Generated files that go into every brand-kit ZIP. */
export function kitFiles(report: ScanReport): Record<string, string> {
  return {
    "palette.css": paletteCss(report.colors),
    "palette.tailwind.css": paletteTailwind(report.colors),
    "palette.json": paletteJson(report.colors),
    "typography.css": typographyCss(report.typography),
    "fonts.json": JSON.stringify(
      report.fonts.map((f) => ({ name: f.name, source: f.source, weights: f.weights, usedBy: f.usedBy, link: f.specimenUrl })),
      null,
      2,
    ),
    "README.txt": `Brand kit for ${report.finalUrl}\nScanned with HueFont on ${new Date(report.scannedAt).toUTCString()}.\n\nFonts are listed in fonts.json, not included: font files are licensed by their owners.\nImages and logos belong to their owners and are provided for reference.\n`,
  };
}
