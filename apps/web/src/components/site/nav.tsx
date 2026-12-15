"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/logo";

const LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/#how", label: "How it works" },
  { href: "/#exports", label: "Exports" },
  { href: "/#faq", label: "FAQ" },
];

/**
 * Fixed navigation: transparent with white text at the top over dark heroes,
 * then fills with a solid white background once the page is scrolled.
 */
export function Nav({ children }: { children?: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-scrolled={scrolled ? "true" : "false"}
      className={`group fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        scrolled
          ? "pointer-events-auto border-b border-black/10 bg-white text-black"
          : "pointer-events-none border-b border-transparent bg-transparent text-white"
      }`}
    >
      <div className="pointer-events-auto flex items-center justify-between gap-6 px-5 py-4 sm:px-8 lg:px-12">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-7 text-[0.95rem] md:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="opacity-80 transition-opacity hover:opacity-100">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-3">
          {children ?? (
            <Link
              href="/#inspect"
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors sm:px-4 sm:py-2 ${
                scrolled ? "bg-black text-white" : "bg-white text-black"
              }`}
            >
              Inspect a site
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
