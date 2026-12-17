"use client";

import { useRef } from "react";
import { StockPhoto } from "@/components/fx/stock-photo";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

const AUDIENCES = [
  {
    role: "Brand & Identity Designers",
    description:
      "Audit competitor websites for font pairings, colour proportions, and SVG marks—or extract cohesive palettes straight from moodboard photography.",
  },
  {
    role: "Frontend Developers",
    description:
      "Skip manual DevTools digging. Copy production-ready :root CSS variables, Tailwind @theme blocks, typography styles, and JSON tokens in seconds.",
  },
  {
    role: "UI & Product Teams",
    description:
      "Capture exact heading-to-body scales, font weights, and visual ratios to document design systems, pitches, and component specs cleanly.",
  },
  {
    role: "Art Directors & Creators",
    description:
      "Pick pixel-accurate colours with a zoomed loupe, generate complementary or analogous harmonies, and discover matching photos—all privately in your browser.",
  },
];

export function CreativeAudience() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".aud-card", {
        y: 60,
        opacity: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.1,
        scrollTrigger: { trigger: ".aud-grid", start: "top 82%" },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="surface-dark bg-black px-5 py-20 text-white sm:px-8 sm:py-28 lg:px-12 lg:py-32">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end">
          <div className="min-w-0">
            <p className="text-sm font-medium text-white/55">Who it is for</p>
            <h2 className="display mt-5 text-[clamp(2.2rem,5.4vw,72px)]">
              Built for every creative person.
            </h2>
          </div>
          <p className="min-w-0 max-w-[46ch] text-base text-white/65 sm:text-lg lg:justify-self-end">
            Whether you start from a live website or an inspiring image, HueFont turns what you see into clear, usable design tokens.
          </p>
        </div>

        <div className="aud-grid mt-12 grid grid-cols-1 gap-5 sm:mt-16 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCES.map((item, i) => (
            <article
              key={item.role}
              className="aud-card group flex flex-col overflow-hidden rounded-3xl border border-white/15 bg-white/[0.03] transition-colors duration-300 hover:border-white/40"
            >
              <StockPhoto slot={i + 4} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="aspect-[4/3]" />
              <div className="p-6 sm:p-7">
                <h3 className="text-xl font-semibold tracking-tight text-white">{item.role}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/65 sm:text-base">{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
