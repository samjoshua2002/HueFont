import Link from "next/link";
import { Logo } from "@/components/brand/logo";

const LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/#how", label: "How it works" },
  { href: "/#exports", label: "Exports" },
  { href: "/#faq", label: "FAQ" },
];

/**
 * Fixed navigation drawn in white with mix-blend-mode: difference,
 * so it reads as white on black sections and black on light ones.
 */
export function Nav({ children }: { children?: React.ReactNode }) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 text-white mix-blend-difference">
      <div className="pointer-events-auto flex items-center justify-between gap-6 px-5 py-4 sm:px-8 lg:px-12">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-7 text-[0.95rem] md:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="opacity-80 transition-opacity hover:opacity-100">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {children ?? (
            <Link href="/#inspect" className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black">
              Inspect a site
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
