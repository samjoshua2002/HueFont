"use client";

import { useRef, useState } from "react";
import { useAccentHex } from "@/lib/accent";
import { gsap, useGSAP } from "@/lib/gsap";

const SAMPLES = {
  css: `:root {
  --background: #FAFAFA;
  --foreground: #111111;
  --muted: #666666;
  --border: #E5E5E5;
  --accent: #FF3326;
}`,
  tailwind: `@theme {
  --color-background: #FAFAFA;
  --color-foreground: #111111;
  --color-muted: #666666;
  --color-border: #E5E5E5;
  --color-accent: #FF3326;
}`,
  json: `{
  "background": { "hex": "#FAFAFA", "share": 0.63 },
  "foreground": { "hex": "#111111", "share": 0.08 },
  "muted":      { "hex": "#666666", "share": 0.28 },
  "accent":     { "hex": "#FF3326", "share": 0.01 }
}`,
  type: `/* h1 */
.h1 {
  font-family: Inter, sans-serif;
  font-size: 40px;
  font-weight: 700;
  line-height: 44px;
  letter-spacing: -0.02em;
}`,
} as const;

const TABS: { key: keyof typeof SAMPLES; label: string; file: string }[] = [
  { key: "css", label: "CSS variables", file: "palette.css" },
  { key: "tailwind", label: "Tailwind", file: "palette.tailwind.css" },
  { key: "json", label: "JSON tokens", file: "palette.json" },
  { key: "type", label: "Type styles", file: "typography.css" },
];

export function Exports() {
  const accent = useAccentHex();
  const [tab, setTab] = useState<keyof typeof SAMPLES>("css");
  const codeRef = useRef<HTMLPreElement>(null);

  useGSAP(
    () => {
      gsap.fromTo(codeRef.current, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" });
    },
    { dependencies: [tab] },
  );

  return (
    <section id="exports" className="surface-dark scroll-mt-16 overflow-hidden bg-black px-5 py-20 text-white sm:px-8 sm:py-28 lg:px-12 lg:py-36">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-10 sm:gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
        <div className="min-w-0">
          <h2 className="display text-[clamp(2.2rem,5.5vw,72px)]">Paste it straight into your project.</h2>
          <p className="mt-6 max-w-[44ch] text-base text-white/65 sm:text-lg">
            Palettes keep the site's own variable names when it has them. Every brand kit ZIP includes all of these files, plus logos and favicons
            in tidy folders.
          </p>
          <ul className="mt-8 grid max-w-md grid-cols-1 gap-x-6 gap-y-2 text-white/80 sm:grid-cols-2">
            {["palette.css", "palette.tailwind.css", "palette.json", "typography.css", "fonts.json", "logos/, favicons/, svg/"].map((f) => (
              <li key={f} className="break-words border-b border-white/15 py-2 text-sm">
                {f}
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 overflow-hidden rounded-2xl border border-white/20 bg-white/[0.04]">
          <div role="tablist" aria-label="Export format" className="flex flex-wrap gap-1 border-b border-white/15 p-2">
            {TABS.map((t) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={`rounded-full px-4 py-2 text-sm transition-colors ${tab === t.key ? "bg-white text-black" : "text-white/70 hover:text-white"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between px-5 pt-4 text-xs text-white/45">
            <span>{TABS.find((t) => t.key === tab)!.file}</span>
            <span>Example from inspectbrand.com</span>
          </div>
          <pre ref={codeRef} className="min-h-[16rem] overflow-x-auto px-5 pb-6 pt-3 text-[0.9rem] leading-relaxed">
            <code>{SAMPLES[tab].replaceAll("#FF3326", accent)}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
