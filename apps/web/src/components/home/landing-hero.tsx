"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { SideRays } from "@/components/fx/side-rays";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

const LINES = ["Fonts, colours", "and brand tokens."];
const HEAVY = 800;
const LIGHT = 200;
const REACH = 240;

/**
 * The homepage hero, set as a type specimen: a huge headline on drawn baselines. On devices with a
 * pointer, letters near the cursor thin out along the weight axis and a readout reports the weight.
 */
export function LandingHero() {
  const root = useRef<HTMLElement>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const readout = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const heading = h1.current;
      const section = root.current;
      if (!heading || !section) return;

      // Pin each guide to its line's real baseline.
      const place = () => {
        const top = heading.getBoundingClientRect().top;
        const marks = heading.querySelectorAll<HTMLElement>(".hx-base");
        heading.querySelectorAll<HTMLElement>(".hx-guide").forEach((g, i) => {
          const m = marks[i];
          if (m) g.style.top = `${m.getBoundingClientRect().top - top}px`;
        });
      };
      place();
      document.fonts?.ready.then(place);
      const ro = new ResizeObserver(place);
      ro.observe(heading);

      const chars = gsap.utils.toArray<HTMLElement>(".hx-char", heading);
      const reduce = prefersReducedMotion();

      if (!reduce) {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from(chars, { yPercent: 115, duration: 1.3, stagger: 0.022 })
          .from(".hx-guide", { scaleX: 0, transformOrigin: "left center", duration: 1.4, stagger: 0.15 }, 0.45)
          .from(".hx-in", { y: 24, opacity: 0, duration: 1, stagger: 0.08 }, 0.6);

        const away = { trigger: section, start: "top top", end: "bottom top", scrub: true };
        gsap.to(heading, { yPercent: -14, ease: "none", scrollTrigger: away });
        gsap.to(".hx-tiles", { yPercent: 20, opacity: 0, ease: "none", scrollTrigger: away });
      }

      // Weight lens, only where there is a real pointer.
      if (reduce || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        return () => ro.disconnect();
      }
      const setters = chars.map((c) => gsap.quickTo(c, "--wght", { duration: 0.6, ease: "power3.out" }));
      const onMove = (e: PointerEvent) => {
        let nearest = Infinity;
        let nearestW = HEAVY;
        chars.forEach((c, i) => {
          const r = c.getBoundingClientRect();
          const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
          const w = HEAVY - (HEAVY - LIGHT) * Math.max(0, 1 - d / REACH);
          setters[i](w);
          if (d < nearest) {
            nearest = d;
            nearestW = w;
          }
        });
        if (readout.current) readout.current.textContent = String(Math.round(nearestW / 10) * 10);
      };
      const onLeave = () => {
        setters.forEach((s) => s(HEAVY));
        if (readout.current) readout.current.textContent = String(HEAVY);
      };
      section.addEventListener("pointermove", onMove);
      section.addEventListener("pointerleave", onLeave);
      return () => {
        ro.disconnect();
        section.removeEventListener("pointermove", onMove);
        section.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} className="surface-dark relative isolate flex min-h-dvh flex-col overflow-hidden bg-black text-white">
      <SideRays intensity={0.7} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-black" aria-hidden />

      <div className="relative mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-between gap-12 px-5 pb-8 pt-28 sm:px-8 sm:pt-32 lg:px-12 lg:pb-10">
        <div className="hx-in flex items-center justify-between gap-6 text-sm text-white/55">
          <p>Style Scanner and Image Color Extractor</p>
          <p className="hidden sm:block" aria-hidden>
            Plus Jakarta Sans, weight <span ref={readout} className="numeric inline-block w-[3ch] text-white">{HEAVY}</span>
          </p>
        </div>

        <h1
          ref={h1}
          aria-label={LINES.join(" ")}
          className="relative text-[clamp(2.9rem,8.6vw,10.5rem)] leading-[0.92] tracking-[-0.035em]"
        >
          {LINES.map((line) => (
            <span key={line} aria-hidden className="relative block overflow-hidden pb-[0.1em]">
              {line.split(" ").map((word, wi) => (
                <span key={wi} className="inline-block whitespace-nowrap">
                  {[...word].map((ch, ci) => (
                    <span key={ci} className="hx-char hero-char" style={{ "--wght": HEAVY } as React.CSSProperties}>
                      {ch}
                    </span>
                  ))}
                  {wi < line.split(" ").length - 1 && <span className="inline-block w-[0.24em]" />}
                </span>
              ))}
              <span className="hx-base inline-block h-0 w-0 align-baseline" />
            </span>
          ))}
          {LINES.map((line, i) => (
            <span
              key={`g-${line}`}
              aria-hidden
              className={`hx-guide pointer-events-none absolute inset-x-0 hidden h-px sm:block ${i === 0 ? "bg-signal" : "bg-white/20"}`}
            >
              {i === 0 && <span className="absolute -top-6 right-0 text-xs font-normal tracking-normal text-white/45">Baseline</span>}
            </span>
          ))}
        </h1>

        <div className="hx-tiles grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-5">
          <p className="hx-in max-w-[40ch] text-base leading-relaxed text-white/65 sm:text-lg">
            Scan any live website for its fonts, colours and logos, or drop in an image to pull every colour and code. Free, with no sign-up.
          </p>
          <ToolTile href="/style-scanner" title="Style Scanner" body="Paste a URL. Get its fonts, type scale, palette and logos." />
          <ToolTile href="/tools/image-colours" title="Image Color Extractor" body="Drop an image. Get its six main colours and every code." />
        </div>
      </div>
    </section>
  );
}

function ToolTile({ href, title, body }: { href: string; title: string; body: string }) {
  return (
    <Link
      href={href}
      className="hx-in group relative isolate flex min-h-[9rem] flex-col justify-between gap-6 overflow-hidden rounded-3xl border border-white/15 p-6 transition-colors duration-500 hover:border-white hover:text-black"
    >
      <span
        aria-hidden
        className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-white transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-y-100"
      />
      <span className="flex items-start justify-between gap-4">
        <span className="text-xl font-semibold tracking-tight">{title}</span>
        <ArrowUpRight size={22} aria-hidden className="shrink-0 transition-transform duration-500 group-hover:rotate-45" />
      </span>
      <span className="text-sm text-white/60 transition-colors duration-500 group-hover:text-black/60">{body}</span>
    </Link>
  );
}
