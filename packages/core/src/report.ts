import { assetName, dedupeAssets } from "./assets";
import { aggregateColors, parseCssColor, toHex } from "./color";
import { aggregateFonts, cleanFamilyName, parseGoogleFontsUrl, type GoogleFamily } from "./fonts";
import type { Annotation, ColorReport, RawPageData, ScanMode, ScanReport } from "./types";

/** Attach CSS custom property names to palette entries with the same colour. */
export function attachVariables(colors: ColorReport[], variables: { name: string; value: string }[]): ColorReport[] {
  const byHex = new Map<string, string[]>();
  for (const v of variables) {
    if (!/^(#|rgb|hsl|oklch|oklab|lab|lch|hwb|color\()/i.test(v.value)) continue;
    const c = parseCssColor(v.value);
    if (!c) continue;
    const hex = toHex(c);
    const list = byHex.get(hex) ?? [];
    list.push(v.name);
    byHex.set(hex, list);
  }
  return colors.map((c) => {
    const names = byHex.get(c.hex);
    if (!names) return c;
    const variablesForColor = [...new Set([...c.variables, ...names])].slice(0, 6);
    return { ...c, variables: variablesForColor, roles: c.roles.includes("variable") ? c.roles : [...c.roles, "variable"] };
  });
}

export interface BuildInput {
  raw: RawPageData;
  url: string;
  mode: ScanMode;
  startedAt: number;
  extraGoogleFamilies?: GoogleFamily[];
  extraFontFiles?: RawPageData["fontFiles"];
  imagePalette?: ColorReport[];
  screenshot?: string;
  warnings?: string[];
}

/** Turn raw page data (from the browser or the HTML/CSS parser) into the final report. */
export function buildReport(input: BuildInput): ScanReport {
  const { raw } = input;
  const googleFamilies = [
    ...raw.stylesheetUrls.flatMap(parseGoogleFontsUrl),
    ...(input.extraGoogleFamilies ?? []),
  ];

  const fonts = aggregateFonts({
    usage: raw.fontUsage,
    files: [...raw.fontFiles, ...(input.extraFontFiles ?? [])],
    googleFamilies,
  });

  const typography = raw.typography.map((t) => ({ ...t, family: cleanFamilyName(t.family) }));
  const colors = attachVariables(aggregateColors(raw.colors), raw.variables);

  let logoCount = 0;
  const assets = dedupeAssets(raw.assets).map((a) => {
    const base = a.type === "logo" ? `logo${logoCount++ ? `-${logoCount}` : ""}` : a.type;
    return { ...a, name: a.name || assetName(a.url, base) };
  });

  return {
    url: input.url,
    finalUrl: raw.finalUrl,
    title: raw.title,
    description: raw.description,
    mode: input.mode,
    scannedAt: new Date().toISOString(),
    durationMs: Date.now() - input.startedAt,
    fonts,
    typography,
    colors,
    imagePalette: input.imagePalette ?? [],
    assets,
    variables: raw.variables.slice(0, 300),
    screenshot: input.screenshot,
    annotations: raw.annotations ?? [],
    elementCount: raw.elementCount,
    warnings: input.warnings ?? [],
  };
}

/* ---------- Streaming protocol shared by API and web ---------- */

export type ScanEvent =
  | { type: "stage"; stage: ScanStage; message: string }
  | { type: "preview"; image: string; width: number; height: number }
  | { type: "fonts"; fonts: ScanReport["fonts"] }
  | { type: "colors"; colors: ScanReport["colors"] }
  | { type: "assets"; count: number }
  | { type: "annotations"; items: Annotation[]; pageWidth: number; elementCount: number }
  | { type: "done"; report: ScanReport }
  | { type: "error"; error: string; code: string };

export type ScanStage = "connecting" | "loading" | "reading-styles" | "measuring" | "collecting-assets" | "finishing";
