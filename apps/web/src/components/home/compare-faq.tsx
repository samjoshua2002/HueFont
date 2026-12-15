"use client";

import { Plus } from "lucide-react";

const FAQ: [string, string][] = [
  [
    "Is HueFont free?",
    "Yes. There's no account and no limit beyond a fair-use rate limit that keeps the server healthy for everyone.",
  ],
  [
    "Can I download the font files?",
    "No, and that's on purpose. Most commercial fonts are licensed per site, so HueFont names each font, says where it comes from and links to it when it's free on Google Fonts.",
  ],
  [
    "Why does a site fail to scan?",
    "Some sites block automated visits, sit behind a login, or take too long to load. HueFont tells you which one happened.",
  ],
  [
    "How accurate is it?",
    "HueFont reads the computed style of every visible element, the same values your browser's developer tools show. Colours are weighted by how much of the page they cover, so a one-pixel border doesn't outrank the background.",
  ],
  [
    "Can I use the logos I download?",
    "They belong to their owners. Use them for reference, mockups, pitches and competitor research, not as your own branding.",
  ],
  [
    "Do you store the sites I scan?",
    "Results are cached in memory for up to an hour so repeat scans are instant, then they're gone. Nothing is tied to you.",
  ],
];

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-16 overflow-hidden bg-white px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-32">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-10 sm:gap-12 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
        <h2 className="display min-w-0 text-[clamp(2.2rem,5vw,4.8rem)]">Questions</h2>
        <div className="min-w-0 border-t border-black">
          {FAQ.map(([q, a]) => (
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
