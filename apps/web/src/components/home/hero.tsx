"use client";

import { useRef } from "react";
import { SideRays } from "@/components/fx/side-rays";
import { UrlForm } from "@/components/url-form";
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
    <section ref={root} id="inspect" className="relative isolate flex min-h-dvh flex-col justify-center overflow-hidden bg-black text-white">
      <SideRays intensity={0.8} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-black" aria-hidden />

      <div className="relative mx-auto grid w-full max-w-[1400px] gap-12 px-5 pb-16 pt-28 sm:px-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-center lg:gap-16 lg:px-12 lg:py-24">
        <div>
          <h1 className="hero-title display text-[clamp(2.6rem,5.8vw,96px)] leading-[0.98]">
            Every font and colour on any website.
          </h1>
          <p className="hero-sub mt-6 max-w-[44ch] text-[17px] leading-relaxed text-white/65 sm:text-[20px]">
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

/** A clean preview card showing what a report includes. Greys only: the real colour comes from the site you scan. */
function HeroCards() {
  return (
    <div className="hero-card-stack hidden justify-self-end lg:block" aria-hidden>
      <div className="hero-card w-[23rem] divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/15 bg-neutral-950/80 backdrop-blur-md">
        <div className="p-5">
          <div className="flex items-baseline justify-between">
            <p className="text-xs text-white/45">Fonts</p>
            <p className="text-xs text-white/45">Google Fonts · 400–700</p>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <p className="text-3xl tracking-tight" style={{ fontWeight: 600 }}>
              Inter
            </p>
            <div className="flex gap-3 text-base text-white/80">
              {[300, 500, 700].map((w) => (
                <span key={w} style={{ fontWeight: w }}>
                  Aa
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="p-5">
          <p className="text-xs text-white/45">Palette</p>
          <div className="mt-3 flex h-10 overflow-hidden rounded-lg">
            {["#fafafa", "#d4d4d4", "#a3a3a3", "#525252", "#262626", "#0a0a0a"].map((c, i) => (
              <span key={c} style={{ background: c, flexGrow: [5, 2, 1.4, 1, 1.6, 3][i] }} />
            ))}
          </div>
          <div className="numeric mt-2.5 flex justify-between text-xs text-white/45">
            <span>#FAFAFA 41%</span>
            <span>#0A0A0A 22%</span>
          </div>
        </div>

        <div className="p-5">
          <p className="text-xs text-white/45">Type scale</p>
          <ul className="mt-3 space-y-1.5">
            {[
              ["H1", "3.5rem", 26],
              ["H2", "2.25rem", 20],
              ["Body", "1rem", 14],
            ].map(([role, size, px]) => (
              <li key={role as string} className="flex items-baseline justify-between gap-4">
                <span style={{ fontSize: px as number, fontWeight: role === "Body" ? 400 : 700, lineHeight: 1.15 }}>{role}</span>
                <span className="numeric text-xs text-white/45">{size}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
