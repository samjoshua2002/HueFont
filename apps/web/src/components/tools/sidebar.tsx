"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Contrast, Pipette, Rows3, ScanSearch, Tags, type LucideIcon } from "lucide-react";
import { LogoMark, Wordmark } from "@/components/brand/logo";

type Tool = { label: string; icon: LucideIcon; href?: string };

/** Every HueFont tool, grouped by what it works on. Tools without an href are shown as coming soon. */
const GROUPS: { title: string; tools: Tool[] }[] = [
  { title: "Websites", tools: [{ href: "/", label: "Site scanner", icon: ScanSearch }, { label: "SEO meta", icon: Tags }] },
  {
    title: "Colour",
    tools: [
      { href: "/tools/image-colours", label: "Image colours", icon: Pipette },
      { href: "/tools/palette-maker", label: "Palette maker", icon: Rows3 },
      { label: "Contrast check", icon: Contrast },
    ],
  },
];

export function ToolsSidebar({ mobile = true }: { mobile?: boolean }) {
  const path = usePathname();
  const active = (href: string) => path === href || path.startsWith(href === "/" ? "/inspect" : `${href}/`);
  return (
    <nav
      aria-label="Tools"
      className={`${mobile ? "flex" : "hidden lg:flex"} flex-col gap-4 bg-black px-4 py-4 text-white lg:sticky lg:top-0 lg:z-[55] lg:h-dvh lg:gap-8 lg:overflow-y-auto lg:px-5 lg:py-7`}
    >
      <Link href="/" aria-label="HueFont home" className="inline-flex items-center gap-2.5 px-2">
        <LogoMark className="text-white" />
        <Wordmark className="text-white" />
      </Link>

      <div className="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-col lg:gap-7 lg:overflow-visible">
        {GROUPS.map((group) => (
          <div key={group.title} className="contents lg:block">
            <p className="mb-2 hidden px-3 text-[13px] text-white/50 lg:block">{group.title}</p>
            <ul className="contents lg:flex lg:flex-col lg:gap-1">
              {group.tools.map(({ href, label, icon: Icon }) =>
                href ? (
                  <li key={label} className="shrink-0">
                    <Link
                      href={href}
                      aria-current={active(href) ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition-colors ${
                        active(href) ? "bg-white font-semibold text-black" : "text-white/75 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Icon size={18} strokeWidth={1.8} aria-hidden />
                      {label}
                    </Link>
                  </li>
                ) : (
                  <li key={label} className="hidden items-center gap-3 px-3 py-2.5 text-[15px] text-white/45 lg:flex">
                    <Icon size={18} strokeWidth={1.8} aria-hidden />
                    {label}
                    <span className="ml-auto rounded-full border border-white/25 px-2 py-0.5 text-xs">Soon</span>
                  </li>
                ),
              )}
            </ul>
          </div>
        ))}
      </div>

      <p className="mt-auto hidden px-2 text-[13px] leading-relaxed text-white/50 lg:block">
        Free tools for fonts and colour. No sign-up, and your images stay in your browser.
      </p>
    </nav>
  );
}
