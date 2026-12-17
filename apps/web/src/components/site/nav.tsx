"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { ThemeToggle } from "./theme-toggle";

const TOOL_LINKS = [
  {
    href: "/style-scanner",
    label: "Style Scanner",
    note: "Fonts, colours and logos of any website",
    match: (p: string) => p.startsWith("/style-scanner") || p.startsWith("/inspect"),
  },
  {
    href: "/tools/image-colours",
    label: "Image Color Extractor",
    note: "Every colour in any image",
    match: (p: string) => p.startsWith("/tools/image-colours") || p.startsWith("/image-color-extractor"),
  },
];

/**
 * Fixed top navigation. Transparent with white text over dark heroes, solid on scroll or when `solid`.
 * On small screens the links open in a full-screen sheet.
 */
export function Nav({ children, solid = false }: { children?: React.ReactNode; solid?: boolean }) {
  const pathname = usePathname() ?? "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close on route change.
  useEffect(() => setOpen(false), [pathname]);

  // While the sheet is open: lock page scroll, close on Escape, and play the entrance.
  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    if (sheet.current && !prefersReducedMotion()) {
      gsap.fromTo(sheet.current, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.6, ease: "expo.out" });
      gsap.from(sheet.current.querySelectorAll(".sheet-in"), { y: 28, opacity: 0, duration: 0.7, ease: "expo.out", stagger: 0.06, delay: 0.12 });
    }
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isSolid = (solid || scrolled) && !open;

  return (
    <header
      data-scrolled={isSolid ? "true" : "false"}
      className={`group fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        isSolid
          ? "pointer-events-auto border-b border-black/10 bg-white/90 text-black backdrop-blur-xl"
          : "surface-dark pointer-events-none border-b border-transparent bg-transparent text-white"
      }`}
    >
      <div className="pointer-events-auto relative z-10 mx-auto flex max-w-[1400px] items-center justify-between gap-6 px-5 py-4 sm:px-8 lg:px-12">
        <Logo />

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {TOOL_LINKS.map((l) => {
              const active = l.match(pathname);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[0.92rem] font-medium transition-colors ${
                    active
                      ? "underline decoration-signal decoration-2 underline-offset-[10px]"
                      : isSolid
                        ? "text-black/65 hover:text-black"
                        : "text-white/70 hover:text-white"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>

          {children}

          <ThemeToggle />

          <Link
            href="/contact"
            aria-current={pathname === "/contact" ? "page" : undefined}
            className={`hidden shrink-0 whitespace-nowrap rounded-full px-4.5 py-2 text-sm font-semibold transition-opacity hover:opacity-85 sm:inline-flex ${
              isSolid ? "bg-black text-white" : "bg-white text-black"
            }`}
          >
            Contact us
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-sheet"
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex size-9 items-center justify-center rounded-full border border-current/25 md:hidden"
          >
            {open ? <X size={16} aria-hidden /> : <Menu size={16} aria-hidden />}
          </button>
        </div>
      </div>

      {open && (
        <div
          ref={sheet}
          id="mobile-sheet"
          className="surface-dark pointer-events-auto fixed inset-0 z-0 flex flex-col bg-black px-5 pb-8 pt-24 text-white sm:px-8 md:hidden"
        >
          <p className="sheet-in text-sm font-medium text-white/55">Tools</p>
          <nav aria-label="Mobile" className="mt-6 flex flex-col">
            {TOOL_LINKS.map((l) => {
              const active = l.match(pathname);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className="sheet-in group flex items-start justify-between gap-4 border-b border-white/15 py-5"
                >
                  <span>
                    <span className={`display block text-[2.1rem] leading-none ${active ? "text-white" : "text-white/60"}`}>
                      {l.label}
                    </span>
                    <span className="mt-2 block text-sm text-white/55">{l.note}</span>
                  </span>
                  <ArrowUpRight size={22} aria-hidden className="mt-1 shrink-0 text-white/40 transition-colors group-hover:text-white" />
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto flex flex-col gap-3">
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="sheet-in flex h-14 items-center justify-between rounded-2xl bg-white px-5 text-lg font-semibold text-black"
            >
              Contact us
              <ArrowUpRight size={20} aria-hidden />
            </Link>
            <p className="sheet-in pt-3 text-sm text-white/40">Free, no sign-up, works in your browser.</p>
          </div>
        </div>
      )}
    </header>
  );
}
