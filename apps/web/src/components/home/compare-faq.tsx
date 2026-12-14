"use client";

import { Plus } from "lucide-react";

const ROWS: [string, string, string][] = [
  ["Time", "About 1 second", "About 5 to 15 seconds"],
  ["How it reads the site", "Downloads the HTML and stylesheets", "Opens it in a real Chromium browser"],
  ["Sites built with React, Vue and similar", "Often incomplete", "Fully supported"],
  ["Fonts", "Declared in CSS", "Actually rendered, with real weights"],
  ["Type scale", "From CSS rules", "Measured on every element"],
  ["Colour", "Counted in CSS", "Weighted by area on the page, plus imagery"],
  ["Live preview", "No", "Full-page screenshot"],
];

export function Compare() {
  return (
    <section className="bg-booth px-5 py-28 sm:px-8 lg:px-12 lg:py-32">
      <div className="mx-auto max-w-[1400px]">
        <h2 className="display max-w-[16ch] text-[clamp(2.6rem,5vw,4.8rem)]">Quick read or full render</h2>
        <p className="mt-5 max-w-[56ch] text-lg text-graphite">Full render is the default. Quick read is there when you only need a fast look at a simple site.</p>

        <div className="mt-12 overflow-x-auto rounded-2xl border border-black bg-white">
          <table className="w-full min-w-[40rem] text-left">
            <thead>
              <tr className="border-b border-black">
                <th scope="col" className="w-1/3 p-5 text-sm font-normal text-graphite">
                  <span className="sr-only">Feature</span>
                </th>
                <th scope="col" className="p-5 text-xl font-semibold">
                  Quick read
                </th>
                <th scope="col" className="bg-black p-5 text-xl font-semibold text-white">
                  Full render
                </th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([label, quick, full]) => (
                <tr key={label} className="border-b border-rule last:border-0">
                  <th scope="row" className="p-5 font-normal text-graphite">
                    {label}
                  </th>
                  <td className="p-5">{quick}</td>
                  <td className="bg-black/[0.03] p-5 font-medium">{full}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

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
    "Some sites block automated visits, sit behind a login, or take too long to load. HueFont tells you which one happened. A quick read can sometimes get through when a full render can't.",
  ],
  [
    "How accurate is it?",
    "A full render reads the computed style of every visible element, the same values your browser's developer tools show. Colours are weighted by how much of the page they cover, so a one-pixel border doesn't outrank the background.",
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
    <section id="faq" className="scroll-mt-16 bg-white px-5 py-28 sm:px-8 lg:px-12 lg:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
        <h2 className="display text-[clamp(2.6rem,5vw,4.8rem)]">Questions</h2>
        <div className="border-t border-black">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group border-b border-black">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-xl font-medium [&::-webkit-details-marker]:hidden">
                {q}
                <Plus size={22} strokeWidth={1.5} aria-hidden className="shrink-0 transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="max-w-[64ch] pb-7 text-lg text-graphite">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
