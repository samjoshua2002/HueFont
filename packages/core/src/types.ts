export type ScanMode = "quick" | "full";

export type FontSource = "google" | "adobe" | "self-hosted" | "system" | "unknown";

export interface FontFile {
  url: string;
  format?: string;
  weight?: string;
  style?: string;
}

export interface FontReport {
  /** Name as written in the site's CSS (may be hashed, e.g. "__Inter_d65c78"). */
  family: string;
  /** Cleaned, human-readable family name. */
  name: string;
  source: FontSource;
  weights: number[];
  styles: string[];
  /** Elements or roles where the font was seen, e.g. ["h1", "body", "button"]. */
  usedBy: string[];
  files: FontFile[];
  /** Relative share of text set in this font (0–1). */
  share: number;
  /** Link to the font's public page, when it is free (Google Fonts). */
  specimenUrl?: string;
}

export interface TypeStyle {
  /** h1…h6, body, p, a, button, small, label, input, nav */
  role: string;
  family: string;
  /** Full font-family stack as written. */
  stack: string;
  /** Display value, e.g. "48px" or "clamp(2rem, 5vw, 4rem)". */
  size: string;
  sizePx?: number;
  weight: string;
  lineHeight: string;
  letterSpacing: string;
  textTransform: string;
  sample?: string;
  /** How many elements share this style (full scan) or rules seen (quick scan). */
  count: number;
}

export type ColorRole = "text" | "background" | "border" | "fill" | "variable" | "image";

export interface ColorReport {
  hex: string;
  rgb: [number, number, number];
  alpha: number;
  /** Relative weight of this colour on the page (0–1). */
  share: number;
  roles: ColorRole[];
  /** CSS custom properties that resolve to this colour. */
  variables: string[];
}

export type AssetType = "logo" | "icon" | "image" | "svg" | "background" | "social";

export interface AssetReport {
  url: string;
  type: AssetType;
  name: string;
  width?: number;
  height?: number;
  alt?: string;
  /** Inline SVG markup (only for inline <svg> elements; url is a data URL). */
  svg?: string;
}

/** A box drawn over the screenshot during a scan, in page pixels at a 1440px-wide viewport. */
export interface Annotation {
  kind: "type" | "color" | "logo";
  x: number;
  y: number;
  w: number;
  h: number;
  /** Short name, e.g. "H1", "Button", "#1F3D2B". */
  label: string;
  /** Detail line, e.g. "Inter, 48px, 700". */
  detail?: string;
  /** Hex colour for colour pins. */
  color?: string;
}

export interface CssVariable {
  name: string;
  value: string;
}

export interface ScanReport {
  url: string;
  finalUrl: string;
  title: string;
  description?: string;
  mode: ScanMode;
  scannedAt: string;
  durationMs: number;
  fonts: FontReport[];
  typography: TypeStyle[];
  colors: ColorReport[];
  /** Dominant colours measured from a screenshot (full scan only). */
  imagePalette: ColorReport[];
  assets: AssetReport[];
  variables: CssVariable[];
  /** JPEG data URL of the page, up to 7200px tall at 1440px wide (full scan only). */
  screenshot?: string;
  /** Element boxes measured on the page, for drawing over the screenshot (full scan only). */
  annotations: Annotation[];
  /** Number of elements measured (full scan only). */
  elementCount?: number;
  warnings: string[];
}

/* ---------- Raw data gathered before aggregation ---------- */

export interface ColorSample {
  css: string;
  role: ColorRole;
  weight: number;
  variable?: string;
}

export interface FontUsageSample {
  family: string;
  stack: string;
  fontWeight: string;
  fontStyle: string;
  role: string;
  /** Characters of text (roughly) set in this font. */
  amount: number;
}

export interface RawPageData {
  title: string;
  description?: string;
  finalUrl: string;
  fontUsage: FontUsageSample[];
  fontFaces: { family: string; weight: string; style: string; status: string }[];
  fontFiles: { family?: string; url: string; weight?: string; style?: string; format?: string }[];
  typography: TypeStyle[];
  colors: ColorSample[];
  variables: CssVariable[];
  assets: AssetReport[];
  /** Every stylesheet URL on the page (used to read Google Fonts links). */
  stylesheetUrls: string[];
  /** Cross-origin stylesheets the page could not read; the server fetches these itself. */
  unreadableSheets: string[];
  annotations?: Annotation[];
  elementCount?: number;
}

export interface AnalyzeRequest {
  url: string;
  mode?: ScanMode;
}

export interface ApiError {
  error: string;
  code: "invalid_url" | "blocked_host" | "fetch_failed" | "timeout" | "too_large" | "rate_limited" | "internal";
}
