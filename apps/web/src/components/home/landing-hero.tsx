"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRef, useSyncExternalStore } from "react";
import { HeroBackdrop } from "@/components/fx/hero-backdrop";
import { HeroCards } from "@/components/home/hero-cards";
import { paletteStore, type Swatch } from "@/lib/accent";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

/** Shown in the product shot until the hero photo's own colours are read. */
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
 * Homepage hero: a full-screen photo that changes on every visit, the headline set low on the left,
 * and on the right the colours HueFont reads from that same photo, live. The product still follows
 * in its own section below.
 */
export function LandingHero() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".hx-in", { y: 24, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.08 });
      gsap.fromTo(
        ".hx-shot",
        { y: 60, scale: 0.94 },
        {
          y: 0,
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: ".hx-shot", start: "top bottom", end: "center center", scrub: true },
        },
      );
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <section className="surface-dark relative isolate flex min-h-[100dvh] flex-col justify-end overflow-hidden bg-black px-5 pb-12 pt-32 text-white sm:px-8 sm:pb-16 lg:px-12">
        <HeroBackdrop />
        <div className="mx-auto grid w-full max-w-[1400px] items-end gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16">
          <div>
            <h1 className="hx-in max-w-[12ch] text-[clamp(3rem,7.6vw,124px)] font-semibold leading-[0.96] tracking-[-0.045em]">
              See how any website is made.
            </h1>
            <p className="hx-in mt-7 max-w-[40ch] text-[clamp(1.05rem,1.5vw,1.3rem)] leading-snug text-white/70">
              Fonts, colours and logos from any URL. Every colour from any image. Free, right in your browser.
            </p>
            <div className="hx-in mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link href="/style-scanner" className="btn-accent inline-flex min-h-12 items-center rounded-full px-7 text-[17px] font-semibold active:scale-[0.97]">
                Scan a website
              </Link>
              <Link href="/tools/image-colours" className="group inline-flex items-center gap-1 text-[17px] font-medium text-white hover:underline hover:underline-offset-4">
                Extract colours from an image
                <ChevronRight size={18} aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
          <HeroCards />
        </div>
      </section>

      <section className="surface-dark bg-black px-5 pb-20 pt-16 text-white sm:px-8 sm:pb-28 sm:pt-20 lg:px-12">
        <ProductShot />
      </section>
    </div>
  );
}

/** A still of the Style Scanner result screen. Its palette is the hero photo's, read live. */
function ProductShot() {
  const swatches = useSyncExternalStore(paletteStore.subscribe, paletteStore.get, paletteStore.getServer);
  const palette = swatches.length >= 4 ? rolesFor(swatches) : PALETTE;
  return (
    <div aria-hidden className="hx-shot mx-auto max-w-[1100px] origin-top">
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
                {palette.map((c) => (
                  <span key={c.role} style={{ background: c.hex, flexGrow: c.share, flexBasis: 0 }} />
                ))}
              </div>
              <ul className="mt-4 space-y-2.5">
                {palette.map((c) => (
                  <li key={c.role} className="flex items-center gap-3 text-[15px]">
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

/** Give a photo's colours the roles a scan reports: the biggest is the background, the one that
 * contrasts most with it is the text, the most saturated is the accent, and the rest are borders. */
function rolesFor(swatches: Swatch[]) {
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const lum = (hex: string) => {
    const [r, g, b] = rgb(hex);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const sat = (hex: string) => {
    const c = rgb(hex);
    const max = Math.max(...c);
    return max ? (max - Math.min(...c)) / max : 0;
  };
  const [bg, ...rest] = swatches;
  const text = [...rest].sort((a, b) => Math.abs(lum(b.hex) - lum(bg.hex)) - Math.abs(lum(a.hex) - lum(bg.hex)))[0];
  const others = rest.filter((c) => c !== text);
  const accent = [...others].sort((a, b) => sat(b.hex) - sat(a.hex))[0];
  const border = others.find((c) => c !== accent) ?? accent;
  const picked = [
    { hex: bg.hex, role: "Background", share: bg.share },
    { hex: text.hex, role: "Text", share: text.share },
    { hex: border.hex, role: "Borders", share: border.share },
    { hex: accent.hex, role: "Accent", share: accent.share },
  ];
  const total = picked.reduce((n, c) => n + c.share, 0) || 1;
  return picked.map((c) => ({ ...c, share: Math.max(1, Math.round((c.share / total) * 100)) }));
}
