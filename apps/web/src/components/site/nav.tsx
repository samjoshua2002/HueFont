"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { handleHashLinkClick } from "@/lib/smooth-scroll";

const LINKS = [
  { href: "/#features", label: "Tools" },
  { href: "/#tools", label: "Roadmap" },
  { href: "/#how", label: "Studio" },
  { href: "/#exports", label: "Exports" },
  { href: "/#faq", label: "FAQ" },
];

/**
 * Fixed navigation: transparent with white text at the top over dark heroes,
 * then fills with a crisp white glass bar once the page is scrolled.
 */
export function Nav({ children }: { children?: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-scrolled={scrolled ? "true" : "false"}
      className={`group fixed inset-x-0 top-0 z-50 transition-all duration-200 ${
        scrolled
          ? "pointer-events-auto border-b border-black/10 bg-white/95 text-black backdrop-blur-md"
          : "pointer-events-none border-b border-white/10 bg-gradient-to-b from-black/45 to-transparent text-white"
      }`}
    >
      <div className="pointer-events-auto mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-5 py-3.5 sm:px-8 lg:px-12">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-7 text-[0.875rem] font-medium md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={(e) => handleHashLinkClick(e, l.href)}
              className="opacity-80 transition-opacity hover:opacity-100"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          {children ? (
            children
          ) : (
            <div className="flex items-center gap-3 sm:gap-4">
              <Link
                href="/#tools"
                onClick={(e) => handleHashLinkClick(e, "/#tools")}
                className="hidden items-center gap-1.5 text-[0.825rem] font-medium opacity-80 transition-opacity hover:opacity-100 sm:inline-flex"
              >
                <span className="size-1.5 rounded-full bg-rose-400 group-data-[scrolled=true]:bg-rose-600" aria-hidden />
                Color Extractor Soon
              </Link>
              <Link
                href="/#inspect"
                onClick={(e) => handleHashLinkClick(e, "/#inspect")}
                className="shrink-0 whitespace-nowrap rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black shadow-sm transition-all hover:opacity-90 group-data-[scrolled=true]:bg-black group-data-[scrolled=true]:text-white sm:px-4.5 sm:py-2 sm:text-[0.825rem]"
              >
                Inspect a site
              </Link>
            </div>
          )}

          {!children && (
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex size-9 items-center justify-center rounded-full border border-current/20 md:hidden"
            >
              {mobileOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          )}
        </div>
      </div>

      {!children && mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className={`pointer-events-auto border-t px-5 py-4 md:hidden ${
            scrolled ? "border-black/10 bg-white text-black" : "border-white/15 bg-[#160a10]/95 text-white backdrop-blur-md"
          }`}
        >
          <ul className="flex flex-col gap-3 text-sm font-medium">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={(e) => {
                    setMobileOpen(false);
                    handleHashLinkClick(e, l.href);
                  }}
                  className="block py-1 opacity-85 hover:opacity-100"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
