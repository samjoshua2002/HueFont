"use client";

import { Plus } from "lucide-react";
import { StockPhoto } from "@/components/fx/stock-photo";

const LANDING_FAQ: [string, string][] = [
  [
    "What is the difference between Style Scanner and Image Color Extractor?",
    "Style Scanner inspects any public website URL in a real browser to extract its active fonts, type scale, area-weighted colour palette, logos, and downloadable Brand Kit ZIP. Image Color Extractor lets you drop, paste, or upload any image (PNG, JPG, WebP, or SVG) to extract its main colours, sample exact pixels with a loupe, explore colour harmonies, and copy code.",
  ],
  [
    "Is HueFont free?",
    "Yes. Both Style Scanner and Image Color Extractor are free with no sign-up or account required.",
  ],
  [
    "Do images I open in Image Color Extractor get uploaded to a server?",
    "No. Image colour extraction and eyedropper sampling run completely locally inside your browser using HTML canvas—your image files stay on your device.",
  ],
  [
    "Can I download font files from websites scanned with Style Scanner?",
    "No, and that is intentional. Most commercial typefaces are licensed per site, so HueFont identifies each font family, its weights, and its source—linking directly to Google Fonts when it is free.",
  ],
  [
    "What export formats do the tools support?",
    "You can copy or export palettes as CSS custom properties (:root), Tailwind v4 @theme tokens, and structured JSON. Style Scanner also packages typography.css, fonts.json, logos, favicons, and inline SVGs into a single ZIP kit.",
  ],
  [
    "Do you store the websites I scan?",
    "Completed website scans are cached temporarily in server memory for up to one hour so repeat lookups are instant, then they expire automatically. Nothing is tied to a personal profile.",
  ],
];

export function LandingFaq() {
  return (
    <section id="faq" className="scroll-mt-16 overflow-hidden bg-white px-5 py-20 text-black sm:px-8 sm:py-28 lg:px-12 lg:py-32">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-10 sm:gap-12 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <h2 className="display text-[clamp(2.2rem,5vw,72px)]">Questions</h2>
          <StockPhoto slot={8} sizes="30vw" className="mt-10 hidden aspect-[4/5] max-w-[420px] rounded-3xl lg:block" />
        </div>
        <div className="min-w-0 border-t border-black">
          {LANDING_FAQ.map(([q, a]) => (
            <details key={q} className="group border-b border-black">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-medium sm:gap-6 sm:py-6 sm:text-xl [&::-webkit-details-marker]:hidden">
                {q}
                <Plus size={22} strokeWidth={1.5} aria-hidden className="shrink-0 transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="max-w-[64ch] pb-6 text-base text-graphite sm:pb-7 sm:text-lg">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
