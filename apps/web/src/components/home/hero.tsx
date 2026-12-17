"use client";

import { useRef, useSyncExternalStore } from "react";
import { HeroBackdrop } from "@/components/fx/hero-backdrop";
import { UrlForm } from "@/components/url-form";
import { paletteStore } from "@/lib/accent";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.from(".hero-form", { y: 24, opacity: 0, duration: 1.1 }).from(
        ".hero-card",
        { y: 60, opacity: 0, rotateX: 12, duration: 1.4, stagger: 0.12 },
        "-=0.9",
      );

      gsap.to(".hero-card-stack", {
        yPercent: -12,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="inspect" className="surface-dark relative isolate flex min-h-dvh flex-col justify-center overflow-hidden bg-black text-white">
      <HeroBackdrop />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-black" aria-hidden />

      <div className="relative mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-12 px-5 pb-16 pt-24 sm:px-8 sm:pt-28 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-12 lg:px-12 lg:py-24">
        <div className="min-w-0">
          <h1 className="hero-title display text-[clamp(2.35rem,5.8vw,72px)] leading-[0.98]">
            Every font and colour on any website.
          </h1>
          <p className="hero-sub mt-6 max-w-[44ch] text-[16px] leading-relaxed text-white/65 sm:text-[20px]">
            HueFont opens a site in a real browser and measures what's actually on screen: typefaces, type scale, palette and logos.
          </p>
          <div className="hero-form mt-8 max-w-[40rem]">
            <UrlForm tone="dark" />
          </div>
        </div>

        <HeroCards />
      </div>
    </section>
  );
}

/** A stacked preview of what a report looks like. Greys only: the real colour comes from the site you scan. */
function HeroCards() {
  return (
    <div className="hero-card-stack relative hidden h-[29.5rem] [perspective:1200px] lg:block" aria-hidden>
      <div className="hero-card absolute right-0 top-0 w-[20.5rem] rounded-2xl border border-white/15 bg-neutral-950/80 p-5 shadow-[var(--shadow-float)] backdrop-blur-md">
        <p className="text-sm text-white/50">Fonts</p>
        <p className="mt-2.5 text-4xl" style={{ fontWeight: 600 }}>
          Inter
        </p>
        <p className="mt-1 text-sm text-white/50">Google Fonts, 400 to 700</p>
        <div className="mt-4 flex gap-4 text-lg">
          {[300, 400, 600, 800].map((w) => (
            <span key={w} style={{ fontWeight: w }}>
              Aa
            </span>
          ))}
        </div>
      </div>

      <div className="hero-card absolute left-0 top-[11rem] z-10 w-[19.5rem] rounded-2xl border border-white/15 bg-neutral-950/80 p-5 shadow-[var(--shadow-float)] backdrop-blur-md">
        <p className="text-sm text-white/50">Palette</p>
        <LivePalette />
      </div>

      <div className="hero-card absolute bottom-0 right-4 z-20 w-[18.5rem] rounded-2xl border border-white/15 bg-neutral-950/80 p-5 shadow-[var(--shadow-float)] backdrop-blur-md">
        <p className="text-sm text-white/50">Type scale</p>
        <ul className="mt-2.5 space-y-1.5">
          {[
            ["H1", "3.5rem", 30],
            ["H2", "2.25rem", 22],
            ["Body", "1rem", 14],
          ].map(([role, size, px]) => (
            <li key={role as string} className="flex items-baseline justify-between gap-4">
              <span style={{ fontSize: px as number, fontWeight: role === "Body" ? 400 : 700, lineHeight: 1.1 }}>{role}</span>
              <span className="numeric text-xs text-white/50">{size}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** The header photo's colours, read live, standing in for a scanned site's palette. */
function LivePalette() {
  const swatches = useSyncExternalStore(paletteStore.subscribe, paletteStore.get, paletteStore.getServer);
  const first = swatches[0];
  const last = swatches[swatches.length - 1];
  return (
    <>
      <div className="mt-3 flex h-12 overflow-hidden rounded-lg bg-white/10">
        {swatches.map((c) => (
          <span key={c.hex} style={{ background: c.hex, flexGrow: Math.max(c.share, 4), flexBasis: 0 }} />
        ))}
      </div>
      <div className="numeric mt-2.5 flex h-4 justify-between text-xs text-white/50">
        {first && <span>{first.hex} {first.share}%</span>}
        {last && last !== first && <span>{last.hex} {last.share}%</span>}
      </div>
    </>
  );
}
