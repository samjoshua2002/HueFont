"use client";

import { ArrowRight, ChevronRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { UrlForm } from "@/components/url-form";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { handleHashLinkClick } from "@/lib/smooth-scroll";

interface HeroTool {
  id: string;
  label: string;
  status: "Live" | "Coming Soon" | "Roadmap";
  detail: string;
  href: string;
}

const HERO_TOOLS: HeroTool[] = [
  {
    id: "scanner",
    label: "Website Brand Inspector",
    status: "Live",
    detail: "Opens any URL in real Chromium to measure fonts, palette & logos.",
    href: "/#features",
  },
  {
    id: "fonts",
    label: "Font & Weight Detector",
    status: "Live",
    detail: "Identifies Google, Adobe & self-hosted families with active weights.",
    href: "/#features",
  },
  {
    id: "scale",
    label: "Type Scale Analyzer",
    status: "Live",
    detail: "Measures exact H1–H6, body & button sizes, line heights and tracking.",
    href: "/#how",
  },
  {
    id: "image-color",
    label: "Color Extractor from Image",
    status: "Coming Soon",
    detail: "Next up: drop any PNG, JPG or WebP to extract dominant palettes & tokens.",
    href: "/#tools",
  },
  {
    id: "assets",
    label: "Brand Asset & SVG Kit",
    status: "Live",
    detail: "Collects logos, favicons, inline SVGs & social images in one ZIP.",
    href: "/#exports",
  },
  {
    id: "contrast",
    label: "WCAG Contrast Auditor",
    status: "Roadmap",
    detail: "Upcoming: test foreground & background pairs straight from extracted kits.",
    href: "/#roadmap",
  },
  {
    id: "tokens",
    label: "Figma & Code Token Sync",
    status: "Roadmap",
    detail: "Future: push CSS variables, Tailwind @theme & JSON directly into design tools.",
    href: "/#roadmap",
  },
];

const TRUST_STRIP = [
  "Google Fonts",
  "Adobe Fonts",
  "CSS Variables",
  "Tailwind @theme",
  "JSON Tokens",
  "SVG & ZIP Kits",
];

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(3); // Highlight Color Extractor from Image / interactive switching
  const activeTool = HERO_TOOLS[activeIndex];

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.from(".hero-stagger", {
        y: 24,
        opacity: 0,
        duration: 1.0,
        stagger: 0.08,
      }).from(
        ".hero-tool-item",
        {
          x: 18,
          opacity: 0,
          duration: 0.8,
          stagger: 0.05,
        },
        "-=0.65",
      );
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="inspect"
      className="relative isolate flex min-h-[88dvh] flex-col justify-between overflow-hidden bg-[#15080f] text-white"
    >
      {/* Rich plum / burgundy atmospheric studio lighting matching editorial hero aesthetic */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(68% 72% at 56% 42%, rgba(138, 49, 80, 0.72) 0%, rgba(74, 24, 44, 0.62) 42%, rgba(21, 8, 15, 0.96) 100%)",
          }}
        />
        <div
          className="absolute -left-32 top-1/4 size-[36rem] rounded-full opacity-40 blur-[120px]"
          style={{ background: "radial-gradient(circle, #8b304d 0%, transparent 70%)" }}
        />
        <div
          className="absolute bottom-0 right-1/4 size-[32rem] rounded-full opacity-45 blur-[110px]"
          style={{ background: "radial-gradient(circle, #c45d6d 0%, transparent 72%)" }}
        />
        {/* Sculptural geometric specimen silhouette in center backdrop */}
        <svg
          viewBox="0 0 900 760"
          className="absolute left-1/2 top-1/2 h-[115%] w-auto -translate-x-[42%] -translate-y-1/2 opacity-20 mix-blend-screen"
          fill="none"
        >
          <defs>
            <linearGradient id="heroPrism" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
              <stop offset="55%" stopColor="#e58ca5" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M460 30L760 690H560L460 440L320 690H140L460 30Z" fill="url(#heroPrism)" />
          <circle cx="520" cy="240" r="170" stroke="white" strokeOpacity="0.12" strokeWidth="1.5" />
          <circle cx="430" cy="460" r="240" stroke="white" strokeOpacity="0.08" strokeWidth="1" />
        </svg>
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-[#14070e]/95" />
      </div>

      {/* Main Hero Grid */}
      <div className="relative mx-auto grid w-full max-w-[1400px] flex-1 grid-cols-1 items-center gap-12 px-5 pb-12 pt-28 sm:px-8 sm:pt-32 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-16 lg:px-12 lg:pb-16 lg:pt-36">
        {/* Left column: Headline, copy, live URL form & CTA */}
        <div className="min-w-0">
          <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-white/90 backdrop-blur-sm">
            <Sparkles size={12} className="text-rose-300" aria-hidden />
            <span>Tools Suite · Color Extractor from Image Coming Soon</span>
          </div>

          <h1 className="hero-stagger display mt-6 max-w-[15ch] text-[clamp(2.5rem,5.4vw,4.75rem)] leading-[0.98] text-white">
            The creative toolkit to inspect every brand.
          </h1>

          <p className="hero-stagger mt-5 max-w-[46ch] text-base leading-relaxed text-white/75 sm:text-lg">
            Scan any live website for its rendered fonts, type scale, color palette, and logos—and get ready for upcoming tools starting with{" "}
            <span className="font-semibold text-white">Color Extractor from Image</span>.
          </p>

          <div className="hero-stagger mt-8 max-w-[39rem]">
            <UrlForm tone="dark" />
          </div>

          <div className="hero-stagger mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/#features"
              onClick={(e) => handleHashLinkClick(e, "/#features")}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-opacity hover:opacity-90"
            >
              Explore tools
              <ArrowRight size={15} aria-hidden />
            </Link>
            <Link
              href="/#tools"
              onClick={(e) => handleHashLinkClick(e, "/#tools")}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.07] px-5 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/[0.14]"
            >
              See upcoming roadmap
            </Link>
          </div>
        </div>

        {/* Right column: Vertical interactive tool rail mirroring reference layout */}
        <div className="min-w-0 lg:justify-self-end lg:pl-6">
          <ul className="space-y-2.5 sm:space-y-3" aria-label="HueFont tools overview">
            {HERO_TOOLS.map((tool, idx) => {
              const active = idx === activeIndex;
              return (
                <li key={tool.id} className="hero-tool-item">
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onFocus={() => setActiveIndex(idx)}
                    onClick={() => setActiveIndex(idx)}
                    className={`group flex w-full items-center gap-2.5 text-left transition-all duration-200 ${
                      active ? "text-white" : "text-white/45 hover:text-white/80"
                    }`}
                  >
                    <ChevronRight
                      size={16}
                      aria-hidden
                      className={`shrink-0 transition-transform duration-200 ${
                        active ? "translate-x-0 text-rose-300 opacity-100" : "-translate-x-1 opacity-0"
                      }`}
                    />
                    <span
                      className={`text-xl tracking-tight transition-all sm:text-[1.65rem] ${
                        active ? "font-semibold" : "font-normal"
                      }`}
                    >
                      {tool.label}
                    </span>
                    {tool.status !== "Live" && (
                      <span
                        className={`ml-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                          tool.status === "Coming Soon"
                            ? "border border-rose-300/40 bg-rose-400/20 text-rose-100"
                            : "border border-white/15 bg-white/10 text-white/70"
                        }`}
                      >
                        {tool.status}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Contextual readout card for the currently highlighted tool */}
          <div className="mt-6 rounded-2xl border border-white/15 bg-black/35 p-4 backdrop-blur-md">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-rose-200/90">
                {activeTool.status === "Live" ? "Available Today" : activeTool.status === "Coming Soon" ? "Next Release" : "On Roadmap"}
              </span>
              <Link
                href={activeTool.href}
                onClick={(e) => handleHashLinkClick(e, activeTool.href)}
                className="inline-flex items-center gap-1 text-xs font-medium text-white/80 hover:text-white"
              >
                Learn more
                <ArrowRight size={12} aria-hidden />
              </Link>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-white/80">{activeTool.detail}</p>
          </div>
        </div>
      </div>

      {/* Bottom compatibility & standards strip */}
      <div className="relative border-t border-white/10 bg-black/25 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-3 px-5 py-4 sm:flex-row sm:px-8 lg:px-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/45">
            Built for modern brand &amp; code workflows
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-white/60 sm:text-sm">
            {TRUST_STRIP.map((item) => (
              <li key={item} className="tracking-tight">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
