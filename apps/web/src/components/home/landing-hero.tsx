"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { HeroBackdrop } from "@/components/fx/hero-backdrop";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

/** What the example scan in the product shot found. */
const PALETTE = [
  { hex: "#FFFFFF", role: "Background", share: 46 },
  { hex: "#111111", role: "Text", share: 30 },
  { hex: "#8F8F8F", role: "Borders", share: 14 },
  { hex: "#FF3326", role: "Accent", share: 10 },
];
const SCALE = [
  { name: "Display", size: 64, line: "1.05" },
  { name: "Heading", size: 40, line: "1.1" },
  { name: "Body", size: 17, line: "1.6" },
];

/**
 * Homepage hero in the manner of a product page: a centred headline, one primary action and a
 * text link, then a large view of the tool that settles into place as you scroll.
 */
export function LandingHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".hx-in", { y: 20, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.08 });
      gsap.fromTo(
        ".hx-shot",
        { y: 60, scale: 0.94, opacity: 0.5 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          ease: "none",
          scrollTrigger: { trigger: ".hx-shot", start: "top bottom", end: "center center", scrub: true },
        },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} className="surface-dark relative isolate overflow-hidden bg-black px-5 pb-20 pt-32 text-white sm:px-8 sm:pb-28 sm:pt-40 lg:px-12">
      <HeroBackdrop className="h-[100dvh]" />
      <div className="mx-auto flex max-w-[1100px] flex-col items-center text-center">
        <h1 className="hx-in max-w-[16ch] text-balance text-[clamp(2.6rem,6.4vw,88px)] font-semibold leading-[1.04] tracking-[-0.035em]">
          See how any website is made.
        </h1>
        <p className="hx-in mt-6 max-w-[38ch] text-[clamp(1.05rem,1.6vw,1.4rem)] leading-snug text-white/60">
          Fonts, colours and logos from any URL. Every colour from any image. Free, right in your browser.
        </p>
        <div className="hx-in mt-9 flex flex-col items-center gap-5 sm:flex-row sm:gap-7">
          <Link
            href="/style-scanner"
            className="inline-flex min-h-11 items-center rounded-full bg-white px-6 text-[17px] font-semibold text-black transition-[transform,opacity] duration-300 hover:opacity-90 active:scale-[0.97]"
          >
            Scan a website
          </Link>
          <Link href="/tools/image-colours" className="group inline-flex items-center gap-1 text-[17px] font-medium text-white hover:underline hover:underline-offset-4">
            Extract colours from an image
            <ChevronRight size={18} aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>

      <ProductShot />
    </section>
  );
}

/** A still of the Style Scanner result screen. */
function ProductShot() {
  return (
    <div aria-hidden className="hx-shot mx-auto mt-16 max-w-[1100px] origin-top sm:mt-20">
      <div className="overflow-hidden rounded-[28px] border border-white/10 bg-neutral-950">
        <div className="flex items-center gap-4 border-b border-white/10 px-5 py-3.5">
          <span className="flex gap-1.5">
            <span className="size-3 rounded-full bg-white/15" />
            <span className="size-3 rounded-full bg-white/15" />
            <span className="size-3 rounded-full bg-white/15" />
          </span>
          <span className="mx-auto rounded-full bg-white/[0.06] px-5 py-1.5 text-[13px] text-white/60">northwind.studio</span>
          <span className="hidden text-[13px] text-white/40 sm:block">Scanned in 4.2 s</span>
        </div>

        <div className="grid grid-cols-1 gap-3 p-3 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          {/* Typeface */}
          <div className="flex min-h-[300px] flex-col justify-between rounded-[20px] bg-white/[0.04] p-6 text-left sm:p-8">
            <p className="text-[13px] text-white/50">Typeface</p>
            <p className="text-[clamp(5rem,12vw,10rem)] font-semibold leading-none tracking-[-0.04em]">Aa</p>
            <div>
              <p className="text-2xl font-semibold tracking-tight">Plus Jakarta Sans</p>
              <p className="mt-1 text-[15px] text-white/50">Google Fonts. Weights 400, 600, 800.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {/* Palette */}
            <div className="rounded-[20px] bg-white/[0.04] p-6 text-left">
              <p className="text-[13px] text-white/50">Palette</p>
              <div className="mt-4 flex h-9 overflow-hidden rounded-xl ring-1 ring-white/10">
                {PALETTE.map((c) => (
                  <span key={c.hex} style={{ background: c.hex, flexGrow: c.share, flexBasis: 0 }} />
                ))}
              </div>
              <ul className="mt-4 space-y-2.5">
                {PALETTE.map((c) => (
                  <li key={c.hex} className="flex items-center gap-3 text-[15px]">
                    <span className="size-4 shrink-0 rounded-[5px] ring-1 ring-white/15" style={{ background: c.hex }} />
                    <span className="numeric w-20 font-medium">{c.hex}</span>
                    <span className="flex-1 text-white/50">{c.role}</span>
                    <span className="numeric text-white/50">{c.share}%</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Type scale */}
            <div className="hidden rounded-[20px] bg-white/[0.04] p-6 text-left sm:block">
              <p className="text-[13px] text-white/50">Type scale</p>
              <ul className="mt-3 divide-y divide-white/10">
                {SCALE.map((t) => (
                  <li key={t.name} className="flex items-baseline justify-between gap-4 py-2">
                    <span className="font-semibold tracking-tight" style={{ fontSize: `${Math.max(15, t.size / 2.4)}px` }}>
                      {t.name}
                    </span>
                    <span className="numeric text-[13px] text-white/50">
                      {t.size}px / {t.line}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
