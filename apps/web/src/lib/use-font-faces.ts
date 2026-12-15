"use client";

import { useEffect, useState } from "react";
import type { FontReport } from "@huefont/core";
import { proxied } from "./api";

const FORMAT_RANK = (url: string, format?: string) => {
  const f = (format ?? url.split("?")[0].split(".").pop() ?? "").toLowerCase();
  if (f.includes("woff2")) return 0;
  if (f.includes("woff")) return 1;
  if (f.includes("truetype") || f.includes("ttf") || f.includes("opentype") || f.includes("otf")) return 2;
  return 3;
};

const alias = (name: string) => `hf-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

/**
 * Load each detected font into this page (through the API proxy) so specimens render
 * in the real typeface. Returns a CSS font-family to use per font name.
 */
export function useFontFaces(fonts: FontReport[]): Record<string, string> {
  const [families, setFamilies] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    const added: FontFace[] = [];

    for (const font of fonts) {
      const family = alias(font.name);
      const files = font.files.filter((f) => FORMAT_RANK(f.url, f.format) < 3);
      // One file per weight/style, best format first.
      const byVariant = new Map<string, (typeof files)[number]>();
      for (const f of [...files].sort((a, b) => FORMAT_RANK(a.url, a.format) - FORMAT_RANK(b.url, b.format))) {
        const key = `${f.weight ?? "400"}|${f.style ?? "normal"}`;
        if (!byVariant.has(key)) byVariant.set(key, f);
      }
      const variants = [...byVariant.values()].slice(0, 8);
      if (variants.length === 0) continue;

      Promise.allSettled(
        variants.map((f) => {
          const face = new FontFace(family, `url("${proxied(f.url)}")`, {
            weight: (f.weight ?? "400").replace(/\s+/g, " "),
            style: f.style ?? "normal",
          });
          added.push(face);
          return face.load().then((loaded) => document.fonts.add(loaded));
        }),
      ).then((results) => {
        if (cancelled) return;
        if (results.some((r) => r.status === "fulfilled")) {
          setFamilies((prev) => ({ ...prev, [font.name]: `"${family}"` }));
        }
      });
    }

    return () => {
      cancelled = true;
      for (const face of added) document.fonts.delete(face);
    };
  }, [fonts]);

  return families;
}

/** Font-family stack for showing a detected font: the loaded file, else the name (works if installed). */
export function specimenFamily(families: Record<string, string>, name: string): string {
  return `${families[name] ?? `"${name}"`}, "${name}", var(--font-plus-jakarta-sans), sans-serif`;
}
