"use client";

import { useState } from "react";
import { formatColor, inkFor, toCmyk, toHsb, type ColorFormat, type ColorReport } from "@huefont/core";
import { CopyButton } from "@/components/copy-button";
import { paletteCss, paletteJson, paletteTailwind } from "@/lib/exports";
import { SectionHeading } from "./section-heading";

const ROLE_WORD: Record<string, string> = {
  text: "text",
  background: "background",
  border: "border",
  fill: "icon fill",
  variable: "CSS variable",
  image: "imagery",
};

/** Proportional strip: each colour as wide as the share of the page it covers. */
export function PaletteRibbon({ colors, animate = false, className = "" }: { colors: ColorReport[]; animate?: boolean; className?: string }) {
  const top = colors.slice(0, 14);
  const total = top.reduce((s, c) => s + c.share, 0) || 1;
  return (
    <div className={`flex h-16 w-full overflow-hidden border border-ink ${className}`} role="img" aria-label={`Palette: ${top.map((c) => c.hex).join(", ")}`}>
      {top.map((c, i) => (
        <span
          key={c.hex}
          className={animate ? "swatch-in" : undefined}
          style={{ background: c.hex, flexGrow: Math.max(c.share / total, 0.025), animationDelay: animate ? `${i * 70}ms` : undefined }}
        />
      ))}
    </div>
  );
}

const FORMATS: [ColorFormat, string][] = [
  ["hex", "HEX"],
  ["rgb", "RGB"],
  ["cmyk", "CMYK"],
  ["hsb", "HSB"],
];

const EXPORTS = [
  ["css", "CSS variables", paletteCss],
  ["tailwind", "Tailwind theme", paletteTailwind],
  ["json", "JSON", paletteJson],
] as const;

export function ColorsSection({ colors, imagePalette }: { colors: ColorReport[]; imagePalette: ColorReport[] }) {
  const [colorFormat, setColorFormat] = useState<ColorFormat>("hex");
  const [format, setFormat] = useState<(typeof EXPORTS)[number][0]>("css");
  const exporter = EXPORTS.find((e) => e[0] === format)!;
  const shown = colors.slice(0, 24);

  return (
    <section id="colours" aria-labelledby="colours-heading" className="scroll-mt-6">
      <SectionHeading id="colours-heading" title="Colour" count={colors.length}>
        {colors.length > 0 && (
          <div role="tablist" aria-label="Color code format" className="flex gap-1 rounded-full border border-ink bg-sheet p-1">
            {FORMATS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={colorFormat === key}
                onClick={() => setColorFormat(key)}
                className={`rounded-full px-3 py-1 text-xs font-medium ${colorFormat === key ? "bg-ink text-sheet" : "hover:bg-well"}`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </SectionHeading>

      {colors.length === 0 ? (
        <p className="text-graphite">No colours found.</p>
      ) : (
        <>
          <PaletteRibbon colors={colors} className="mb-8" />

          <ul className="grid grid-cols-1 gap-px border border-ink bg-ink min-[440px]:grid-cols-2 sm:grid-cols-3 xl:grid-cols-4">
            {shown.map((c) => {
              const primary = formatColor(c, colorFormat);
              const [cy, m, y, k] = toCmyk(c.rgb);
              const [h, s, br] = toHsb(c.rgb);
              const codes: { label: string; short: string; value: string }[] = [
                { label: "HEX", short: c.hex, value: c.hex },
                {
                  label: "RGB",
                  short: c.alpha < 1 ? `${c.rgb.join(", ")} / ${Math.round(c.alpha * 100)}%` : c.rgb.join(", "),
                  value: formatColor(c, "rgb"),
                },
                { label: "CMYK", short: `${cy}% ${m}% ${y}% ${k}%`, value: formatColor(c, "cmyk") },
                { label: "HSB", short: `${h}° ${s}% ${br}%`, value: formatColor(c, "hsb") },
              ];
              return (
                <li key={c.hex} className="flex flex-col bg-sheet">
                  <CopyButton
                    value={primary}
                    label={`Copy ${primary}`}
                    className="flex h-28 w-full items-end justify-between gap-2 p-3 text-left"
                    style={{ background: c.hex, color: inkFor(c) }}
                  >
                    <span className={`numeric truncate font-semibold ${colorFormat === "hex" ? "text-sm" : "text-xs"}`}>{primary}</span>
                  </CopyButton>
                  <div className="flex flex-1 flex-col justify-between gap-2 border-t border-ink p-3 text-xs leading-relaxed">
                    <div className="space-y-1">
                      {codes.map((row) => (
                        <CopyButton
                          key={row.label}
                          value={row.value}
                          label={`Copy ${row.label} ${row.value}`}
                          className="group flex w-full items-center justify-between gap-2 rounded px-1 py-0.5 text-left hover:bg-booth"
                        >
                          <span className="flex min-w-0 items-baseline gap-1.5">
                            <span className="w-9 shrink-0 text-[10px] font-medium text-graphite">{row.label}</span>
                            <span className="numeric truncate">{row.short}</span>
                          </span>
                        </CopyButton>
                      ))}
                    </div>
                    <div className="border-t border-rule pt-1.5">
                      <p className="text-graphite">
                        {Math.max(1, Math.round(c.share * 100))}% of the page, {c.roles.filter((r) => r !== "variable").map((r) => ROLE_WORD[r]).join(", ") || "variable"}
                      </p>
                      {c.variables.length > 0 && <p className="truncate text-graphite">{c.variables.join(", ")}</p>}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          {colors.length > shown.length && (
            <p className="mt-3 text-sm text-graphite">{colors.length - shown.length} rarely used colours are left out here but included in the exports.</p>
          )}

          {imagePalette.length > 0 && (
            <div className="mt-10">
              <h3 className="mb-1 text-lg font-semibold">Colours in the imagery</h3>
              <p className="mb-4 max-w-[60ch] text-sm text-graphite">
                Measured from a screenshot of the first screen, so photos and illustrations count too.
              </p>
              <ul className="flex flex-wrap gap-px border border-ink bg-ink">
                {imagePalette.map((c, i) => {
                  const code = formatColor(c, colorFormat);
                  return (
                    <li key={`${c.hex}-${i}`} className="min-w-24 flex-1" style={{ flexGrow: Math.max(c.share * 10, 0.5) }}>
                      <CopyButton value={code} label={`Copy ${code}`} className="numeric flex h-20 w-full items-end justify-between gap-1 p-2 text-xs" style={{ background: c.hex, color: inkFor(c) }}>
                        <span className="truncate">{code}</span>
                      </CopyButton>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="mt-10 border border-ink bg-sheet">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink px-4 py-3">
              <div role="tablist" aria-label="Export format" className="flex flex-wrap gap-1">
                {EXPORTS.map(([key, label]) => (
                  <button
                    key={key}
                    role="tab"
                    aria-selected={format === key}
                    onClick={() => setFormat(key)}
                    className={`rounded-full px-3 py-1.5 text-sm ${format === key ? "bg-ink text-sheet" : "hover:bg-well"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <CopyButton value={exporter[2](colors)} label={`Copy palette as ${exporter[1]}`} className="rounded-full border border-ink px-4 py-1.5 text-sm hover:bg-ink hover:text-sheet">
                Copy
              </CopyButton>
            </div>
            <pre className="max-h-72 overflow-auto p-4 text-xs leading-relaxed">
              <code>{exporter[2](colors)}</code>
            </pre>
          </div>
        </>
      )}
    </section>
  );
}
