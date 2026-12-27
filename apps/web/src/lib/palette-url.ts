import { normalizeHex } from "@huefont/core";

const BASE = "/tools/palette-maker";
export const DEFAULT_HEX = "#444CF7";

export const paletteMakerPath = (hex: string) => `${BASE}/${hex.replace("#", "")}`;

/** The [hex] part of a palette maker address: the text as written, and the colour if it is one. */
export function readHexSegment(segment: string): { text: string; hex: string | null } {
  let text = segment;
  try {
    text = decodeURIComponent(segment);
  } catch {
    /* malformed escape: show it as it is */
  }
  const hex = normalizeHex(text);
  return { text: hex ?? text, hex };
}
