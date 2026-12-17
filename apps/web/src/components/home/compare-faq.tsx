"use client";

import { ChevronDown } from "lucide-react";

const FAQ: [string, string][] = [
  [
    "What tools does HueFont offer today, and what is coming next?",
    "Today HueFont provides a live Website Brand Inspector that scans any public URL for rendered fonts, type scales, area-weighted color palettes, and logos/SVGs. Next on our roadmap is Color Extractor from Image—letting you extract palettes and tokens directly from PNG, JPG, WebP, or SVG files—followed by WCAG contrast auditing and Figma variable syncing.",
  ],
  [
    "How will Color Extractor from Image work?",
    "You'll be able to drop any photo, artwork, brand moodboard, or screenshot into HueFont and immediately receive dominant and accent swatches ranked by pixel share, alongside copy-ready HEX, OKLCH, CSS custom properties, and Tailwind @theme tokens.",
  ],
  [
    "Is HueFont free to use?",
    "Yes. Website scanning is free with no account required, subject only to fair-use rate limits so the inspection service stays fast and reliable for everyone.",
  ],
  [
    "Can I download commercial font files from scanned websites?",
    "No, and that's intentional. Most commercial typefaces are licensed per website, so HueFont reports the active font family, weights, and source—and links directly to Google Fonts when a typeface is free and open-source.",
  ],
  [
    "How accurate are the extracted colors and type sizes?",
    "HueFont renders the target site in a real Chromium browser and reads computed styles from visible DOM elements—the exact values rendered on screen. Colors are weighted by visible page area so a 1px hairline border never outranks your main background or accent.",
  ],
  [
    "Do you store the websites I inspect?",
    "Completed reports may stay cached in temporary server memory for up to one hour so repeat lookups load immediately, then they expire automatically. Nothing is tied to a personal profile.",
  ],
];

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 border-t border-black/8 bg-studio px-5 py-20 text-black sm:px-8 sm:py-24 lg:px-12 lg:py-28">
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-10 lg:grid-cols-[0.65fr_1.35fr] lg:gap-16">
        <div>
          <h2 className="display text-[clamp(1.85rem,3.6vw,2.75rem)] leading-[1.06] text-black">
            We answered your questions
          </h2>
          <p className="mt-3 max-w-[34ch] text-sm text-graphite sm:text-base">
            Everything about live website scanning today and the new tools arriving on HueFont soon.
          </p>
        </div>

        <div className="divide-y divide-black/12 border-y border-black/12">
          {FAQ.map(([q, a], idx) => (
            <details key={q} open={idx === 0} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-base font-medium text-black sm:text-lg [&::-webkit-details-marker]:hidden">
                <span>{q}</span>
                <ChevronDown
                  size={18}
                  strokeWidth={1.75}
                  aria-hidden
                  className="shrink-0 text-graphite transition-transform duration-200 group-open:rotate-180"
                />
              </summary>
              <p className="max-w-[66ch] pb-6 text-sm leading-relaxed text-graphite sm:text-[0.95rem]">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
