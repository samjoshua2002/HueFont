"use client";

import Link from "next/link";
import { handleHashLinkClick } from "@/lib/smooth-scroll";

/**
 * The HueFont mark: four bars stepping from white to black, a swatch fan in greyscale.
 * The steps double as a tonal scale, the thing HueFont measures.
 */
export function LogoMark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className={`isolate ${className}`}>
      <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="8" fill="currentColor" />
      <g style={{ mixBlendMode: "difference" }}>
        <rect x="6" y="6" width="4" height="20" rx="1" fill="#fff" />
        <rect x="11.5" y="9" width="4" height="17" rx="1" fill="#bdbdbd" />
        <rect x="17" y="12" width="4" height="14" rx="1" fill="#7a7a7a" />
        <rect x="22.5" y="15" width="4" height="11" rx="1" fill="#3b3b3b" />
      </g>
    </svg>
  );
}

export function Wordmark({ className = "", size = "text-[1.55rem]" }: { className?: string; size?: string }) {
  return (
    <span className={`inline-flex items-baseline tracking-tight leading-none ${size} ${className}`}>
      <span style={{ fontWeight: 800 }}>Hue</span>
      <span style={{ fontWeight: 300 }}>Font</span>
    </span>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      onClick={(e) => handleHashLinkClick(e, "/")}
      aria-label="HueFont home"
      className={`inline-flex items-center gap-2.5 ${className}`}
    >
      <LogoMark />
      <Wordmark />
    </Link>
  );
}
