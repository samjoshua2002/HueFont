import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { SideRays } from "@/components/fx/side-rays";
import { UrlForm } from "@/components/url-form";

const LINKS: { heading: string; items: { href: string; label: string; external?: boolean }[] }[] = [
  {
    heading: "Product",
    items: [
      { href: "/#how", label: "How it works" },
      { href: "/#exports", label: "Exports" },
      { href: "/#faq", label: "FAQ" },
    ],
  },
  {
    heading: "Project",
    items: [{ href: "https://github.com/samjoshua2002/HueFont", label: "GitHub", external: true }],
  },
];

/** Steps of grey from white to black, the same ramp as the logo mark. */
const RAMP = ["#ffffff", "#bdbdbd", "#7a7a7a", "#3a3a3a"];

/** Closing call to action and a quiet footer. */
export function CtaFooter({ showCta = true }: { showCta?: boolean }) {
  return (
    <footer className="relative isolate overflow-hidden bg-black text-white">
      {showCta && (
        <>
          <SideRays intensity={0.6} />
          <div className="relative mx-auto max-w-[1400px] px-5 pb-24 pt-32 sm:px-8 lg:px-12">
            <h2 className="display max-w-[14ch] text-[clamp(2.6rem,5.5vw,5.4rem)]">See what your favourite site is made of.</h2>
            <div className="mt-10 max-w-[44rem]">
              <UrlForm tone="dark" />
            </div>
          </div>
        </>
      )}

      <div aria-hidden className="relative flex h-1">
        {RAMP.map((c) => (
          <span key={c} className="flex-1" style={{ background: c }} />
        ))}
      </div>

      <div className="relative mx-auto grid max-w-[1400px] gap-12 px-5 pb-10 pt-14 sm:px-8 md:grid-cols-[minmax(0,1.6fr)_repeat(2,minmax(0,1fr))] lg:px-12">
        <div>
          <Logo className="text-white" />
          <p className="mt-4 max-w-[34ch] text-white/55">Fonts, type scale, colours and logos from any website, in one scan.</p>
        </div>
        {LINKS.map((group) => (
          <nav key={group.heading} aria-label={group.heading}>
            <h3 className="text-sm text-white/40">{group.heading}</h3>
            <ul className="mt-4 space-y-2.5">
              {group.items.map((item) => (
                <li key={item.href}>
                  {item.external ? (
                    <a href={item.href} target="_blank" rel="noreferrer" className="text-white/80 transition-colors hover:text-white">
                      {item.label}
                    </a>
                  ) : (
                    <Link href={item.href} className="text-white/80 transition-colors hover:text-white">
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="relative mx-auto flex max-w-[1400px] flex-wrap justify-between gap-3 border-t border-white/10 px-5 py-6 text-sm text-white/40 sm:px-8 lg:px-12">
        <span>© {new Date().getFullYear()} HueFont</span>
        <span>Logos and fonts belong to their owners.</span>
      </div>
    </footer>
  );
}
