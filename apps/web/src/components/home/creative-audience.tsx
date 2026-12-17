"use client";

import { Code2, Layers, Palette, Sparkles } from "lucide-react";

const AUDIENCES = [
  {
    icon: Palette,
    role: "Brand & Identity Designers",
    description:
      "Audit competitor websites for font pairings, colour proportions, and SVG marks—or extract cohesive palettes straight from moodboard photography.",
  },
  {
    icon: Code2,
    role: "Frontend Developers",
    description:
      "Skip manual DevTools digging. Copy production-ready :root CSS variables, Tailwind @theme blocks, typography styles, and JSON tokens in seconds.",
  },
  {
    icon: Layers,
    role: "UI & Product Teams",
    description:
      "Capture exact heading-to-body scales, font weights, and visual ratios to document design systems, pitches, and component specs cleanly.",
  },
  {
    icon: Sparkles,
    role: "Art Directors & Creators",
    description:
      "Pick pixel-accurate colours with a zoomed loupe, generate complementary or analogous harmonies, and discover matching photos—all privately in your browser.",
  },
];

export function CreativeAudience() {
  return (
    <section className="surface-dark bg-black px-5 py-20 text-white sm:px-8 sm:py-28 lg:px-12 lg:py-32">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end">
          <h2 className="display min-w-0 text-[clamp(2.2rem,5.4vw,72px)]">
            Built for every creative person.
          </h2>
          <p className="min-w-0 max-w-[46ch] text-base text-white/65 sm:text-lg lg:justify-self-end">
            Whether you start from a live website or an inspiring image, HueFont turns what you see into clear, usable design tokens.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:mt-16 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCES.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.role}
                className="flex flex-col justify-between rounded-3xl border border-white/15 bg-white/[0.03] p-6 sm:p-7"
              >
                <div>
                  <span className="inline-flex size-11 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white">
                    <Icon size={20} strokeWidth={1.75} aria-hidden />
                  </span>
                  <h3 className="mt-6 text-xl font-semibold tracking-tight text-white">{item.role}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/65 sm:text-base">{item.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
