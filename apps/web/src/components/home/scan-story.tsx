"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

/** An example scan result, shown as the four things a scan hands back. */
const PALETTE = [
  { hex: "#FFFFFF", share: 40, dark: false },
  { hex: "#111111", share: 26, dark: true },
  { hex: "#8F8F8F", share: 14, dark: false },
  { hex: "#FF3326", share: 12, dark: true },
  { hex: "#D4D4D4", share: 8, dark: false },
];
const SCALE = [
  ["Display", 64],
  ["Heading", 40],
  ["Subhead", 24],
  ["Body", 17],
  ["Caption", 13],
] as const;

/**
 * "What one scan gives you": a row of large result panels. On large screens the section pins and the
 * row slides sideways as you scroll; elsewhere it is a swipeable row.
 */
export function ScanStory() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const el = track.current;
        if (!el) return;
        gsap.set(el, { overflow: "visible" });
        const distance = () => el.scrollWidth - el.clientWidth;
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        tl.to(el, { x: () => -distance(), ease: "none" }, 0).fromTo(".hs-progress", { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0);
        // Each panel's content settles in as it slides into view.
        gsap.utils.toArray<HTMLElement>(".hs-panel").forEach((p, i) => {
          if (i === 0) return;
          gsap.from(p.querySelectorAll(".hs-in"), {
            y: 40,
            opacity: 0,
            stagger: 0.06,
            ease: "power3.out",
            scrollTrigger: { trigger: p, containerAnimation: tl, start: "left 85%", end: "left 45%", scrub: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="surface-dark relative overflow-hidden bg-black text-white">
      <div className="flex min-h-dvh flex-col justify-center py-20 lg:pb-10 lg:pt-24">
        <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-end justify-between gap-6 px-5 sm:px-8 lg:px-12">
          <div>
            <p className="text-sm font-medium text-white/55">Style Scanner</p>
            <h2 className="display mt-4 max-w-[18ch] text-[clamp(2.2rem,4.4vw,60px)]">What one scan gives you.</h2>
          </div>
          <Link
            href="/style-scanner"
            className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition-opacity hover:opacity-90"
          >
            Scan a website
            <ArrowUpRight size={16} aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div
          ref={track}
          className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:px-8 lg:mt-12 lg:gap-6 lg:px-[max(3rem,calc((100vw-1400px)/2+3rem))] [&::-webkit-scrollbar]:hidden"
        >
          {/* Type */}
          <Panel title="Typography" meta="Plus Jakarta Sans" className="bg-white text-black">
            <div className="grid flex-1 grid-cols-1 items-end gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-10">
              <span className="hs-in display text-[clamp(7rem,15vw,13rem)] leading-[0.8]">Aa</span>
              <ul className="hs-in min-w-0">
                {SCALE.map(([name, px]) => (
                  <li key={name} className="flex items-baseline justify-between gap-4 border-t border-black/10 py-2">
                    <span className="truncate font-bold leading-tight" style={{ fontSize: `${Math.max(13, px / 2.6)}px` }}>
                      {name}
                    </span>
                    <span className="numeric shrink-0 text-xs text-graphite">{px}px</span>
                  </li>
                ))}
              </ul>
            </div>
          </Panel>

          {/* Colour */}
          <Panel title="Colour" meta="By share of the screen" className="border border-white/15 bg-neutral-950 text-white">
            <div className="hs-in flex flex-1 overflow-hidden rounded-2xl">
              {PALETTE.map((c) => (
                <div
                  key={c.hex}
                  className="flex min-w-0 flex-col justify-end p-3 sm:p-4"
                  style={{ background: c.hex, flexGrow: c.share, flexBasis: 0, color: c.dark ? "#fff" : "#111" }}
                >
                  <span className="numeric text-lg font-bold leading-none sm:text-2xl">{c.share}%</span>
                  <span className="numeric mt-1 truncate text-[11px] opacity-75 sm:text-xs">{c.hex}</span>
                </div>
              ))}
            </div>
          </Panel>

          {/* Logos */}
          <Panel title="Logos and icons" meta="SVG, PNG, favicon" className="bg-white text-black">
            <div className="hs-in grid flex-1 grid-cols-[1.4fr_1fr] gap-4">
              <div className="flex flex-col justify-between rounded-2xl bg-booth p-5">
                <Mark className="size-[min(9rem,22vw)]" />
                <span className="text-sm text-graphite">logo.svg</span>
              </div>
              <div className="grid grid-rows-2 gap-4">
                <div className="flex items-center justify-between rounded-2xl bg-booth p-5">
                  <Mark className="size-12" />
                  <span className="text-sm text-graphite">180 × 180</span>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-booth p-5">
                  <Mark className="size-6" />
                  <span className="text-sm text-graphite">32 × 32</span>
                </div>
              </div>
            </div>
          </Panel>

          {/* Export */}
          <Panel title="Export" meta="CSS, Tailwind, JSON, ZIP" className="border border-white/15 bg-neutral-950 text-white">
            <pre className="hs-in flex-1 overflow-hidden rounded-2xl bg-white/[0.04] p-5 font-mono text-[13px] leading-7 text-white/75 sm:text-sm">
              <span className="text-white/40">:root {"{"}</span>
              {"\n"}
              {PALETTE.map((c, i) => (
                <span key={c.hex}>
                  {"  "}
                  <span className="mr-2 inline-block size-3 translate-y-0.5 rounded-sm" style={{ background: c.hex }} />
                  --colour-{i + 1}: <span className="text-white">{c.hex}</span>;{"\n"}
                </span>
              ))}
              {"  "}--font-display: <span className="text-white">&quot;Plus Jakarta Sans&quot;</span>;{"\n"}
              <span className="text-white/40">{"}"}</span>
            </pre>
          </Panel>
        </div>

        <div className="mx-auto mt-8 hidden w-full max-w-[1400px] px-12 lg:block">
          <div className="h-px w-full bg-white/15">
            <div className="hs-progress h-px origin-left scale-x-0 bg-white" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Panel({ title, meta, className, children }: { title: string; meta: string; className: string; children: React.ReactNode }) {
  return (
    <article
      className={`hs-panel flex h-[min(62vh,540px)] min-h-[420px] w-[86vw] shrink-0 snap-start flex-col gap-6 rounded-[28px] p-6 sm:w-[min(72vw,720px)] sm:p-8 ${className}`}
    >
      <header className="flex items-baseline justify-between gap-4">
        <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
        <span className="text-sm opacity-55">{meta}</span>
      </header>
      {children}
    </article>
  );
}

/** A made-up brand mark for the example. */
function Mark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={`shrink-0 rounded-[22%] ${className}`}>
      <rect width="48" height="48" rx="10" fill="#111111" />
      <path d="M14 34V14h5l10 12V14h5v20h-5L19 22v12z" fill="#FFFFFF" />
    </svg>
  );
}
