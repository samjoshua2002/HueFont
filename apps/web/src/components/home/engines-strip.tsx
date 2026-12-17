"use client";

import { Cpu, FileArchive, FileCode2, Globe, Layers, Palette, Type } from "lucide-react";

const ENGINES = [
  { name: "Chromium DOM", icon: Globe },
  { name: "Median-Cut", icon: Palette },
  { name: "Google Fonts", icon: Type },
  { name: "CSS @theme", icon: FileCode2 },
  { name: "OKLCH & HEX", icon: Cpu },
  { name: "SVG Parser", icon: Layers },
  { name: "ZIP Brand Kit", icon: FileArchive },
];

export function EnginesStrip() {
  return (
    <section className="bg-studio pb-20 pt-4 text-black sm:pb-24">
      <div className="mx-auto max-w-[1320px] px-5 text-center sm:px-8 lg:px-12">
        <h2 className="display text-[clamp(1.75rem,3.6vw,2.75rem)] leading-[1.06] text-black">
          All the core engines built in
        </h2>
        <p className="mx-auto mt-3 max-w-[54ch] text-sm text-graphite sm:text-base">
          Powering today&apos;s live website scanner—and shared by our upcoming Color Extractor from Image and future tools.
        </p>
      </div>

      <div className="mt-9 border-y border-black/10 bg-white">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-x divide-y divide-black/8 sm:grid-cols-4 lg:grid-cols-7 lg:divide-y-0">
          {ENGINES.map((engine) => {
            const Icon = engine.icon;
            return (
              <div
                key={engine.name}
                className="flex h-28 flex-col items-center justify-center gap-2.5 px-4 text-center transition-colors hover:bg-studio/60 sm:h-32"
              >
                <Icon size={20} strokeWidth={1.75} className="text-black/80" aria-hidden />
                <span className="text-sm font-semibold tracking-tight text-black/90">{engine.name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
