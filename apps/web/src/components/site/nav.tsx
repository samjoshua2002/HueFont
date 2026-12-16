"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { handleHashLinkClick } from "@/lib/smooth-scroll";

const LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/#how", label: "How it works" },
  { href: "/#exports", label: "Exports" },
  { href: "/#faq", label: "FAQ" },
  { href: "/tools/image-colours", label: "Tools", mobileOnly: true },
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
      className={`group fixed inset-x-0 top-0 z-50 lg:left-[260px] transition-colors duration-200 ${
        scrolled
          ? "pointer-events-auto border-b border-black/10 bg-white text-black"
          : "pointer-events-none border-b border-transparent bg-transparent text-white"
      }`}
    >
      <div className="pointer-events-auto flex items-center justify-between gap-6 px-5 py-4 sm:px-8 lg:px-12">
        <Logo className="lg:invisible" />
        <nav aria-label="Main" className="hidden items-center gap-7 text-[0.95rem] md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={(e) => handleHashLinkClick(e, l.href)}
              className={`opacity-80 transition-opacity hover:opacity-100 ${"mobileOnly" in l ? "lg:hidden" : ""}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        {children && <div className="flex shrink-0 items-center gap-3">{children}</div>}
      </div>
    </header>
  );
}
