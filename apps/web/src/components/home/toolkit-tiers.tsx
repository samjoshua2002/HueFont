"use client";

import { ArrowUpRight, Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { handleHashLinkClick } from "@/lib/smooth-scroll";

interface ModuleTier {
  id: string;
  name: string;
  badge: string;
  highlightBadge?: boolean;
  subtitle: string;
  headline: string;
  headlineNote: string;
  specs: [string, string][];
  ctaLabel: string;
  ctaHref: string;
  breakdownTitle: string;
  breakdown: [string, string][];
  features: string[];
  kind: "live" | "upcoming";
}

const MODULES: ModuleTier[] = [
  {
    id: "website-inspector",
    name: "Website Inspector",
    badge: "Live Now",
    subtitle: "Full rendered brand extraction from any public URL.",
    headline: "Free",
    headlineNote: "/ no sign-up",
    specs: [
      ["Target", "Any public HTTP/HTTPS URL"],
      ["Engine", "Headless Chromium DOM"],
    ],
    ctaLabel: "Inspect a site",
    ctaHref: "/#inspect",
    breakdownTitle: "Included outputs",
    breakdown: [
      ["Fonts & weights", "Unlimited"],
      ["Computed type scale", "H1–H6, Body, UI"],
      ["Brand kit ZIP", "CSS, JSON & SVG"],
    ],
    features: [
      "Detects Google, Adobe & custom fonts",
      "Area-weighted color palette extraction",
      "Preserves native CSS variable names",
      "Gathers logos, favicons & inline SVGs",
      "Exports :root CSS & Tailwind v4 @theme",
      "1-hour ephemeral memory cache",
    ],
    kind: "live",
  },
  {
    id: "image-color-extractor",
    name: "Color Extractor from Image",
    badge: "Next Release",
    highlightBadge: true,
    subtitle: "Pull proportional color palettes directly from images.",
    headline: "Coming Soon",
    headlineNote: "/ next tool",
    specs: [
      ["Inputs", "PNG, JPG, WebP & SVG"],
      ["Engine", "Median-Cut + OKLCH math"],
    ],
    ctaLabel: "Preview workflow",
    ctaHref: "/#how",
    breakdownTitle: "Planned outputs",
    breakdown: [
      ["Dominant swatches", "5 to 12 tones"],
      ["Pixel coverage %", "Weighted share"],
      ["Token formats", "HEX, RGB, OKLCH"],
    ],
    features: [
      "Drag-and-drop image color extraction",
      "Separates neutral backgrounds from accents",
      "Auto-generates tint & shade ramps",
      "One-click CSS & Tailwind @theme export",
      "Client-fast processing with privacy first",
      "Curated presets & custom palette locks",
    ],
    kind: "upcoming",
  },
  {
    id: "creative-suite",
    name: "Future Creative Tools",
    badge: "Roadmap",
    subtitle: "More inspection & design-system utilities on the way.",
    headline: "Expanding",
    headlineNote: "/ roadmap",
    specs: [
      ["Focus", "Accessibility & design sync"],
      ["Standards", "WCAG AA / AAA & Figma"],
    ],
    ctaLabel: "Explore roadmap",
    ctaHref: "/#tools",
    breakdownTitle: "In the pipeline",
    breakdown: [
      ["Contrast auditor", "Planned"],
      ["Font pairing explorer", "Planned"],
      ["Figma variable sync", "Planned"],
    ],
    features: [
      "WCAG AA/AAA foreground-background matrix",
      "Recommended font pairings for any palette",
      "Multi-page site consistency comparisons",
      "Direct Figma Variables token bridge",
      "Unified workspace across URL & image tools",
      "Zero bloat—fast single-purpose utilities",
    ],
    kind: "upcoming",
  },
];

export function ToolkitTiers() {
  const [view, setView] = useState<"all" | "focus">("all");

  const displayed = view === "all" ? MODULES : MODULES.filter((m) => m.kind === "upcoming" || m.id === "website-inspector");

  return (
    <section id="roadmap" className="scroll-mt-20 bg-studio px-5 py-20 text-black sm:px-8 sm:py-24 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-[1320px]">
        <div className="text-center">
          <h2 className="display text-[clamp(1.85rem,3.8vw,2.9rem)] leading-[1.06] text-black">
            Tools built for your workflow
          </h2>
        </div>

        {/* Filter bar matching reference pricing/module row */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white p-1">
            <button
              type="button"
              onClick={() => setView("all")}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                view === "all" ? "bg-[#111113] text-white" : "text-graphite hover:text-black"
              }`}
            >
              All Tools
            </button>
            <button
              type="button"
              onClick={() => setView("focus")}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                view === "focus" ? "bg-[#111113] text-white" : "text-graphite hover:text-black"
              }`}
            >
              Live &amp; Upcoming
            </button>
          </div>

          <p className="text-xs text-graphite">
            Free website scans today · <span className="font-medium text-black">Color Extractor from Image</span> launching next
          </p>
        </div>

        {/* 3 Structured Cards */}
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {displayed.map((tier) => (
            <article
              key={tier.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-6 shadow-[0_12px_36px_-22px_rgba(0,0,0,0.14)] ${
                tier.highlightBadge ? "border-black/25 ring-1 ring-black/10" : "border-black/8"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold tracking-tight text-black">{tier.name}</h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      tier.highlightBadge
                        ? "bg-[#111113] text-white"
                        : tier.kind === "live"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-black/[0.06] text-graphite"
                    }`}
                  >
                    {tier.badge}
                  </span>
                </div>
                <p className="mt-1 text-xs text-graphite">{tier.subtitle}</p>

                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="display text-3xl text-black sm:text-4xl">{tier.headline}</span>
                  <span className="text-xs text-graphite">{tier.headlineNote}</span>
                </div>

                {/* Spec Well */}
                <div className="mt-5 space-y-2 rounded-xl bg-[#f5f4f1] p-3.5 text-xs">
                  {tier.specs.map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between gap-2">
                      <span className="text-graphite">{k}</span>
                      <span className="font-medium text-black">{v}</span>
                    </div>
                  ))}
                </div>

                <Link
                  href={tier.ctaHref}
                  onClick={(e) => handleHashLinkClick(e, tier.ctaHref)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#111113] px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 sm:text-sm"
                >
                  {tier.ctaLabel}
                  <ArrowUpRight size={14} aria-hidden />
                </Link>

                {/* Breakdown Box */}
                <div className="mt-4 rounded-xl border border-black/8 p-3.5 text-xs">
                  <p className="font-semibold text-black">{tier.breakdownTitle}</p>
                  <div className="mt-2 space-y-1.5">
                    {tier.breakdown.map(([label, val]) => (
                      <div key={label} className="flex items-center justify-between gap-2">
                        <span className="text-graphite">{label}</span>
                        <span className="numeric font-medium text-black">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Feature Checklist */}
                <ul className="mt-5 space-y-2 text-xs text-graphite">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check size={14} className="mt-0.5 shrink-0 text-black" aria-hidden />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
