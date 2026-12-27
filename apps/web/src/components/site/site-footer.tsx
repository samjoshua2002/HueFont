import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { LogoMark, Wordmark } from "@/components/brand/logo";

const EMAIL = "mailto:info@huefont.in";

/** Footer columns. Links without an href are tools that are on the way. */
const COLUMNS: { title: string; links: { label: string; href?: string }[] }[] = [
  {
    title: "Tools",
    links: [
      { label: "Style Scanner", href: "/style-scanner" },
      { label: "Image Color Extractor", href: "/tools/image-colours" },
      { label: "Palette Maker", href: "/tools/palette-maker" },
    ],
  },
  { title: "Coming soon", links: [{ label: "Contrast check" }, { label: "SEO meta" }] },
  {
    title: "HueFont",
    links: [
      { label: "FAQ", href: "/#faq" },
      { label: "Contact us", href: EMAIL },
    ],
  },
];

/** The footer used on huefont.in: brand column, link columns and a legal bar. */
export function SiteFooter() {
  return (
    <footer className="border-t border-white/15 bg-black text-white">
      <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-x-8 gap-y-12 px-5 py-14 sm:px-8 sm:py-16 md:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))] lg:px-12 lg:py-20 [&_:focus-visible]:outline-white">
        <div className="col-span-2 md:col-span-1 md:pr-10">
          <Link href="/" aria-label="HueFont home" className="inline-flex items-center gap-2.5">
            <LogoMark size={30} className="text-white" />
            <Wordmark size="text-[1.35rem]" className="text-white" />
          </Link>
          <p className="mt-5 max-w-[36ch] leading-relaxed text-white/60">
            Free tools to see the fonts and colours behind any website or image. No sign-up, nothing to install.
          </p>
          <a
            href={EMAIL}
            className="mt-7 inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-sm font-semibold transition-colors hover:border-white hover:bg-white hover:text-black"
          >
            Get in touch
            <ArrowUpRight size={15} aria-hidden />
          </a>
        </div>

        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="text-[15px] font-bold">{col.title}</h2>
            <ul className="mt-5 flex flex-col gap-3.5 text-[15px]">
              {col.links.map(({ label, href }) => (
                <li key={label}>
                  {href ? (
                    <Link href={href} className="text-white/60 transition-colors hover:text-white">
                      {label}
                    </Link>
                  ) : (
                    <span className="text-white/35">{label}</span>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-white/10 px-5 py-6 text-sm text-white/50 sm:px-8 lg:px-12 [&_:focus-visible]:outline-white">
        <p>© {new Date().getFullYear()} HueFont. All rights reserved.</p>
        <div className="flex gap-6">
          <Link href="/privacy" className="transition-colors hover:text-white">
            Privacy Policy
          </Link>
          <Link href="/terms" className="transition-colors hover:text-white">
            Terms of Service
          </Link>
        </div>
      </div>
    </footer>
  );
}
