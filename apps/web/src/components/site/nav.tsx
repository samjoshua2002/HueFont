"use client";

import { ArrowUpRight, Menu, Puzzle, X } from "lucide-react";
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
 * Fixed top navigation: a full-width bar, white in the light theme and black in the dark one.
 * On small screens the links open in a full-screen sheet. `children` is a page's own button.
 */
export function Nav({ children }: { children?: React.ReactNode }) {
  const pathname = usePathname() ?? "/";
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);

  // Tucks away while scrolling down, returns on any scroll up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 240);
        last = y;
      }
    };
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

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 text-black transition-[translate] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${
        hidden && !open ? "-translate-y-full" : ""
      }`}
    >
      {/* Black and white swap places in the dark theme, so this is a white bar in light and a black one in dark. */}
      <div className="relative z-10 flex h-16 items-center justify-between gap-4 border-b border-black/10 bg-white px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-7">
          {/* A page's own button needs the room on small phones, where the mark stands in for the full logo. */}
          <Logo className={children ? "max-[399px]:[&>span]:hidden" : ""} />
          <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
            {TOOL_LINKS.map((l) => {
              const active = l.match(pathname);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`whitespace-nowrap py-2 font-medium transition-colors hover:text-black ${active ? "text-black" : "text-black/60"}`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {children}

          <ThemeToggle />

          <Link
            href="/extension"
            aria-current={pathname === "/extension" ? "page" : undefined}
            title="Pick colours from images on any website"
            className="hidden h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-black/20 px-4.5 text-sm font-semibold transition-colors hover:border-black/60 lg:inline-flex"
          >
            <Puzzle size={16} aria-hidden />
            Add to browser
          </Link>

          <a
            href="mailto:info@huefont.in"
            className={`hidden h-10 shrink-0 items-center whitespace-nowrap rounded-full bg-black px-4.5 text-sm font-semibold text-white transition-colors hover:bg-black/80 ${
              children ? "lg:inline-flex" : "sm:inline-flex"
            }`}
          >
            Contact us
          </a>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-sheet"
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex size-10 items-center justify-center rounded-full border border-black/20 md:hidden"
          >
            {open ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
          </button>
        </div>
      </div>

      {open && (
        <div
          ref={sheet}
          id="mobile-sheet"
          className="surface-dark fixed inset-0 z-0 flex flex-col bg-black px-5 pb-8 pt-24 text-white sm:px-8 md:hidden"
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
              href="/extension"
              onClick={() => setOpen(false)}
              className="sheet-in flex h-14 items-center justify-between rounded-2xl border border-white/20 px-5 text-lg font-semibold"
            >
              Add to browser
              <Puzzle size={20} aria-hidden />
            </Link>
            <a
              href="mailto:info@huefont.in"
              onClick={() => setOpen(false)}
              className="sheet-in flex h-14 items-center justify-between rounded-2xl bg-white px-5 text-lg font-semibold text-black"
            >
              Contact us
              <ArrowUpRight size={20} aria-hidden />
            </a>
            <p className="sheet-in pt-3 text-sm text-white/40">Free, no sign-up, works in your browser.</p>
          </div>
        </div>
      )}
    </header>
  );
}
