"use client";

import { useRef } from "react";
import { SideRays } from "@/components/fx/side-rays";
import { UrlForm } from "@/components/url-form";
import { gsap, prefersReducedMotion, SplitText, useGSAP } from "@/lib/gsap";

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const split = SplitText.create(".hero-title", { type: "chars,words", charsClass: "hero-char" });
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      // Each letter arrives wide and light, then snaps into the condensed heavy cut.
      tl.from(split.chars, {
        "--wdth": 125,
        "--wght": 200,
        yPercent: 60,
        opacity: 0,
        duration: 1.4,
        stagger: 0.022,
      })
        .from(".hero-sub", { y: 16, opacity: 0, duration: 1 }, "-=1.0")
        .from(".hero-form", { y: 24, opacity: 0, duration: 1.1 }, "-=0.85")
        .from(".hero-card", { y: 60, opacity: 0, rotateX: 12, duration: 1.4, stagger: 0.12 }, "-=0.9");

      gsap.to(".hero-card-stack", {
        yPercent: -12,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
      return () => split.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="inspect" className="relative isolate overflow-hidden bg-black text-white">
      <SideRays />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-black" aria-hidden />

      <div className="relative mx-auto grid max-w-[1400px] gap-16 px-5 pb-24 pt-36 sm:px-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end lg:px-12 lg:pb-32 lg:pt-44">
        <div>
          <h1 className="hero-title display text-[clamp(3.4rem,8.2vw,8.4rem)] leading-[0.86]">
            Every font and colour on any website.
          </h1>
          <p className="hero-sub mt-8 max-w-[46ch] text-lg text-white/70 sm:text-xl">
            HueFont opens a site in a real browser and measures what's actually on screen: typefaces, type scale, palette and logos. Then
            hands it all back as a brand kit.
          </p>
          <div className="hero-form mt-10 max-w-[44rem]">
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
    <div className="hero-card-stack relative hidden h-[36rem] [perspective:1200px] lg:block" aria-hidden>
      <div className="hero-card absolute right-0 top-0 w-[22rem] rounded-2xl border border-white/15 bg-neutral-950/80 p-6 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur-md">
        <p className="text-sm text-white/50">Fonts</p>
        <p className="mt-3 text-5xl" style={{ fontVariationSettings: '"wdth" 100', fontWeight: 600 }}>
          Inter
        </p>
        <p className="mt-1 text-sm text-white/50">Google Fonts, 400 to 700</p>
        <div className="mt-5 flex gap-4 text-xl">
          {[300, 400, 600, 800].map((w) => (
            <span key={w} style={{ fontWeight: w }}>
              Aa
            </span>
          ))}
        </div>
      </div>

      <div className="hero-card absolute left-0 top-[14.5rem] z-10 w-[20rem] rounded-2xl border border-white/15 bg-neutral-950/80 p-6 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur-md">
        <p className="text-sm text-white/50">Palette</p>
        <div className="mt-4 flex h-14 overflow-hidden rounded-lg">
          {["#fafafa", "#d4d4d4", "#a3a3a3", "#525252", "#262626", "#0a0a0a"].map((c, i) => (
            <span key={c} style={{ background: c, flexGrow: [5, 2, 1.4, 1, 1.6, 3][i] }} />
          ))}
        </div>
        <div className="numeric mt-3 flex justify-between text-xs text-white/50">
          <span>#FAFAFA 41%</span>
          <span>#0A0A0A 22%</span>
        </div>
      </div>

      <div className="hero-card absolute bottom-0 right-4 z-20 w-[19rem] rounded-2xl border border-white/15 bg-neutral-950/80 p-6 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur-md">
        <p className="text-sm text-white/50">Type scale</p>
        <ul className="mt-3 space-y-1.5">
          {[
            ["H1", "3.5rem", 34],
            ["H2", "2.25rem", 24],
            ["Body", "1rem", 15],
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
