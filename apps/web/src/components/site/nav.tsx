"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/logo";

const TOOL_LINKS = [
  { href: "/style-scanner", label: "Style Scanner", match: (p: string) => p.startsWith("/style-scanner") || p.startsWith("/inspect") },
  {
    href: "/tools/image-colours",
    label: "Image Color Extractor",
    match: (p: string) => p.startsWith("/tools/image-colours") || p.startsWith("/image-color-extractor"),
  },
  { href: "/tools/palette-maker", label: "Palette Maker", match: (p: string) => p.startsWith("/tools/palette-maker") },
];

/**
 * Fixed top navigation containing the HueFont logo on the left, with the
 * tools (Style Scanner, Image Color Extractor & Palette Maker) and Contact us CTA
 * aligned on the right. Transparent over dark heroes, solid white on scroll or `solid`.
 * `hideContactOnMobile` drops the Contact us CTA below `sm` to make room for `children`;
 * it stays reachable from the mobile menu.
 */
export function Nav({
  children,
  solid = false,
  hideContactOnMobile = false,
}: {
  children?: React.ReactNode;
  solid?: boolean;
  hideContactOnMobile?: boolean;
}) {
  const pathname = usePathname() ?? "/";
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isSolid = solid || scrolled;

  return (
    <header
      data-scrolled={isSolid ? "true" : "false"}
      className={`group fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        isSolid
          ? "pointer-events-auto border-b border-black/10 bg-white/95 text-black backdrop-blur-md"
          : "pointer-events-none border-b border-transparent bg-transparent text-white"
      }`}
    >
      <div className="pointer-events-auto mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-5 py-4 sm:px-8 lg:px-12">
        <Logo />

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <nav aria-label="Main" className="hidden items-center gap-1.5 lg:flex">
            {TOOL_LINKS.map((l) => {
              const active = l.match(pathname);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-full px-4 py-1.5 text-[0.92rem] font-medium transition-colors ${
                    active
                      ? isSolid
                        ? "bg-black/10 text-black"
                        : "bg-white/15 text-white"
                      : isSolid
                        ? "text-black/75 hover:bg-black/5 hover:text-black"
                        : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>

          {children}

          <Link
            href="/contact"
            aria-current={pathname === "/contact" ? "page" : undefined}
            className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold transition-opacity hover:opacity-90 sm:px-4.5 sm:py-2 ${
              isSolid ? "bg-black text-white" : "bg-white text-black"
            } ${hideContactOnMobile ? "max-sm:hidden" : ""}`}
          >
            Contact us
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex size-9 items-center justify-center rounded-full border border-current/25 lg:hidden"
          >
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className={`pointer-events-auto border-t px-5 py-4 sm:px-8 lg:hidden ${
            isSolid ? "border-black/10 bg-white text-black" : "border-white/15 bg-black/95 text-white backdrop-blur-md"
          }`}
        >
          <ul className="flex flex-col gap-2 text-sm font-medium">
            {TOOL_LINKS.map((l) => {
              const active = l.match(pathname);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`block rounded-xl px-3.5 py-2.5 ${
                      active
                        ? isSolid
                          ? "bg-black text-white"
                          : "bg-white text-black"
                        : "opacity-85 hover:opacity-100"
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                aria-current={pathname === "/contact" ? "page" : undefined}
                className={`block rounded-xl px-3.5 py-2.5 ${
                  pathname === "/contact"
                    ? isSolid
                      ? "bg-black text-white"
                      : "bg-white text-black"
                    : "opacity-85 hover:opacity-100"
                }`}
              >
                Contact us
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
