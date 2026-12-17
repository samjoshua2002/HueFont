"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { LogoMark, Wordmark } from "@/components/brand/logo";
import { handleHashLinkClick } from "@/lib/smooth-scroll";

const COLUMNS = [
  {
    heading: "Tools",
    links: [
      { label: "Website Inspector", href: "/#inspect" },
      { label: "Image Color Extractor (Soon)", href: "/#tools" },
      { label: "Type Scale Analyzer", href: "/#features" },
      { label: "Brand Asset Kit", href: "/#features" },
    ],
  },
  {
    heading: "Exports",
    links: [
      { label: "CSS Variables", href: "/#exports" },
      { label: "Tailwind @theme", href: "/#exports" },
      { label: "JSON Tokens", href: "/#how" },
      { label: "Brand Kit ZIP", href: "/#how" },
    ],
  },
  {
    heading: "Explore",
    links: [
      { label: "Studio Showcase", href: "/#how" },
      { label: "Tools Roadmap", href: "/#roadmap" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Use", href: "/terms" },
    ],
  },
];

/** Atmospheric closing banner + multi-column footer. */
export function CtaFooter({ showCta = true }: { showCta?: boolean }) {
  return (
    <footer className="bg-[#0d0d0f] text-white">
      {showCta && (
        <div
          className="relative isolate flex min-h-[21rem] items-center justify-center overflow-hidden px-5 py-20 text-center sm:min-h-[24rem] sm:px-8"
          style={{
            background:
              "linear-gradient(125deg, #271b2d 0%, #5b2c43 38%, #a64d57 72%, #df8966 100%)",
          }}
        >
          {/* Subtle atmospheric horizon cliff silhouette */}
          <svg
            viewBox="0 0 1440 360"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
            aria-hidden
          >
            <path d="M0 320 L780 315 L980 230 L1140 245 L1260 190 L1440 220 L1440 360 L0 360 Z" fill="#0d0d0f" />
            <line x1="0" y1="305" x2="720" y2="0" stroke="white" strokeOpacity="0.18" strokeWidth="1" />
          </svg>

          <div className="relative z-10 mx-auto max-w-[38rem]">
            <h2 className="display text-[clamp(2.2rem,5vw,3.75rem)] leading-[1.02] text-white">
              Inspect with HueFont
            </h2>
            <p className="mx-auto mt-3 max-w-[44ch] text-sm text-white/85 sm:text-base">
              Scan live websites in seconds—and stay ready for Color Extractor from Image and upcoming tools.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/#inspect"
                onClick={(e) => handleHashLinkClick(e, "/#inspect")}
                className="inline-flex items-center gap-2 rounded-full bg-[#111113] px-6 py-2.5 text-xs font-semibold text-white shadow-lg transition-opacity hover:opacity-90 sm:text-sm"
              >
                Inspect a website
                <ArrowUpRight size={15} aria-hidden />
              </Link>
              <Link
                href="/#tools"
                onClick={(e) => handleHashLinkClick(e, "/#tools")}
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/25 px-5 py-2.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/45 sm:text-sm"
              >
                See upcoming tools
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-[1320px] px-5 pb-10 pt-14 sm:px-8 lg:px-12 lg:pt-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.45fr_repeat(4,1fr)]">
          {/* Brand Summary */}
          <div>
            <Link
              href="/"
              onClick={(e) => handleHashLinkClick(e, "/")}
              className="inline-flex items-center gap-2.5 text-white"
            >
              <LogoMark size={24} className="text-white" />
              <Wordmark size="text-[1.35rem]" />
            </Link>
            <p className="mt-4 max-w-[30ch] text-xs leading-relaxed text-white/60 sm:text-sm">
              Visual brand inspection and extraction tools for designers and developers. Live website scans today, image color tools next.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-[11px] text-white/75">
              <span className="size-1.5 rounded-full bg-rose-400" aria-hidden />
              Next: Color Extractor from Image
            </div>
          </div>

          {/* Link Columns */}
          {COLUMNS.map((col) => (
            <div key={col.heading}>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white/45">{col.heading}</h3>
              <ul className="mt-4 space-y-2.5 text-xs text-white/75 sm:text-[13px]">
                {col.links.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={(e) => handleHashLinkClick(e, item.href)}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} HueFont. Fonts, colors, and brand inspection tools.</p>
          <p>Live site inspector · Expanding creative toolkit</p>
        </div>
      </div>
    </footer>
  );
}
