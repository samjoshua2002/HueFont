import type { Metadata } from "next";
import Link from "next/link";
import { HeroBackdrop } from "@/components/fx/hero-backdrop";
import { CtaFooter } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms for using HueFont, inspected assets, font licensing, and fair use.",
  alternates: { canonical: "/terms" },
};

const SECTIONS = [
  {
    title: "Permitted use",
    body: "HueFont is provided for inspecting public websites and generating design-token summaries. You may only submit public http/https URLs that you are permitted to view; probing private networks, circumventing access controls, or overloading the service is prohibited.",
  },
  {
    title: "Fonts & licensing",
    body: "HueFont identifies typeface names, weights, and public Google Fonts links, but does not distribute commercial font files. You are responsible for obtaining any required font licences before using a typeface in production.",
  },
  {
    title: "Logos, SVGs & images",
    body: "All logos, icons, illustrations, and photographs discovered during a scan remain the intellectual property of their respective owners. Use downloaded assets strictly for design reference, mockups, research, or pitches—not as your own branding.",
  },
  {
    title: "Service availability",
    body: "HueFont is provided as-is without warranties of accuracy or uptime. Some websites block automated browsers or sit behind authentication and cannot be scanned.",
  },
];

export default function TermsPage() {
  return (
    <>
      <Nav>
        <Link
          href="/"
          className="shrink-0 whitespace-nowrap rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-black transition-colors group-data-[scrolled=true]:bg-black group-data-[scrolled=true]:text-white sm:px-4 sm:py-2"
        >
          Back home
        </Link>
      </Nav>

      <header className="surface-dark relative isolate overflow-hidden bg-black text-white">
        <HeroBackdrop />
        <div className="relative mx-auto max-w-[1400px] px-5 pb-16 pt-32 sm:px-8 lg:px-12 lg:pt-40">
          <p className="text-sm text-white/50">Legal</p>
          <h1 className="display mt-3 text-[clamp(2.6rem,6vw,72px)]">Terms of Use</h1>
          <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-white/65 sm:text-lg">
            Guidelines for inspecting public websites and using exported brand kits responsibly.
          </p>
        </div>
      </header>

      <main className="bg-booth px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto max-w-[1400px]">
          <div className="divide-y divide-black border-y border-black bg-white">
            {SECTIONS.map((s) => (
              <section key={s.title} className="grid grid-cols-1 gap-4 p-6 sm:p-8 lg:grid-cols-[minmax(0,0.4fr)_minmax(0,0.6fr)]">
                <h2 className="text-xl font-semibold">{s.title}</h2>
                <p className="max-w-[65ch] text-base leading-relaxed text-graphite">{s.body}</p>
              </section>
            ))}
          </div>

          <p className="mt-8 text-sm text-graphite">
            See also our{" "}
            <Link href="/privacy" className="text-black underline underline-offset-4">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </main>

      <CtaFooter showCta={false} />
    </>
  );
}
