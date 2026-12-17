"use client";

import { ArrowUpRight, Pipette, ScanSearch } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { SideRays } from "@/components/fx/side-rays";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

const SAMPLE_SWATCHES = ["#0A0A0A", "#3A3A3A", "#FF3326", "#8F8F8F", "#C4C4C4", "#EDEDED"];

export function LandingHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.from(".lhero-in", { y: 24, opacity: 0, duration: 1.0, stagger: 0.08 }).from(
        ".lhero-card",
        { y: 48, opacity: 0, duration: 1.2, stagger: 0.14 },
        "-=0.75",
      );

      // As the page scrolls away: copy lifts and fades, the two cards drift apart at different speeds.
      const away = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
      gsap.to(".lhero-copy", { yPercent: -18, opacity: 0.2, ease: "none", scrollTrigger: away });
      gsap.to(".lhero-card-a", { yPercent: -45, rotate: 3, ease: "none", scrollTrigger: away });
      gsap.to(".lhero-card-b", { yPercent: -15, rotate: -2, ease: "none", scrollTrigger: away });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="surface-dark relative isolate flex min-h-dvh flex-col justify-center overflow-hidden bg-black text-white"
    >
      <SideRays intensity={0.95} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-black" aria-hidden />

      <div className="relative mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-12 px-5 pb-16 pt-28 sm:px-8 sm:pt-32 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-12 lg:px-12 lg:py-24">
        <div className="lhero-copy min-w-0">
          <p className="lhero-in text-sm font-medium text-white/60">Style Scanner and Image Color Extractor</p>

          <h1 className="lhero-in display mt-5 text-[clamp(2.35rem,5.6vw,72px)] leading-[0.98]">
            Extract fonts, colours and brand tokens.
          </h1>

          <p className="lhero-in mt-6 max-w-[46ch] text-[16px] leading-relaxed text-white/65 sm:text-[20px]">
            Use Style Scanner to inspect any live website, or open Image Color Extractor to pull exact palettes and codes from any image in your browser.
          </p>

          <div className="lhero-in mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href="/style-scanner"
              className="group inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-black transition-opacity hover:opacity-90 sm:text-base"
            >
              <ScanSearch size={18} aria-hidden />
              <span>Style Scanner</span>
              <ArrowUpRight size={16} aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            <Link
              href="/tools/image-colours"
              className="group inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/[0.06] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:border-white/50 hover:bg-white/[0.12] sm:text-base"
            >
              <Pipette size={18} aria-hidden />
              <span>Image Color Extractor</span>
              <ArrowUpRight size={16} aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* Dual-Tool Stacked Preview */}
        <div className="relative hidden h-[28.5rem] lg:block" aria-hidden>
          <div className="lhero-card lhero-card-a absolute right-0 top-0 w-[22rem] rounded-2xl border border-white/15 bg-neutral-950/85 p-5 shadow-[var(--shadow-float)] backdrop-blur-md">
            <div className="flex items-center justify-between text-white/55">
              <span className="text-xs">Scanning</span>
              <span className="text-xs">stripe.com</span>
            </div>
            <p className="mt-3 text-3xl font-semibold">Plus Jakarta Sans</p>
            <p className="mt-1 text-xs text-white/55">Weights 400 · 600 · 800 · H1 72px</p>
            <div className="mt-4 flex h-8 overflow-hidden rounded-lg">
              {["#FAFAFA", "#D4D4D4", "#737373", "#262626", "#0A0A0A"].map((c, i) => (
                <span key={c} style={{ background: c, flexGrow: [4, 2, 1.4, 1.8, 3][i] }} />
              ))}
            </div>
          </div>

          <div className="lhero-card lhero-card-b absolute bottom-0 left-0 z-10 w-[23rem] rounded-2xl border border-white/15 bg-neutral-950/90 p-5 shadow-[var(--shadow-float)] backdrop-blur-md">
            <div className="flex items-center justify-between text-white/55">
              <span className="text-xs">6 colours found</span>
              <span className="text-xs">photo.jpg</span>
            </div>
            <div
              className="relative mt-3 h-28 overflow-hidden rounded-xl"
              style={{ background: "linear-gradient(135deg, #EDEDED 0%, #C4C4C4 35%, #8F8F8F 55%, #FF3326 72%, #0A0A0A 100%)" }}
            >
              <span className="absolute left-[56%] top-[48%] size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-transparent shadow-[0_0_0_1px_rgba(0,0,0,.4)]" />
              <span className="absolute bottom-2.5 right-2.5 rounded-full bg-black/85 px-2.5 py-0.5 font-mono text-[11px] text-white">
                #8F8F8F
              </span>
            </div>
            <div className="mt-3 flex h-7 overflow-hidden rounded-lg">
              {SAMPLE_SWATCHES.map((c) => (
                <span key={c} className="flex-1" style={{ background: c }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
