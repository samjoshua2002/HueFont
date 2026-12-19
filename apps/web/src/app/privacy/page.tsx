import type { Metadata } from "next";
import Link from "next/link";
import { HeroBackdrop } from "@/components/fx/hero-backdrop";
import { CtaFooter } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How HueFont handles website scans, temporary caching, and browser storage.",
  alternates: { canonical: "/privacy" },
};

const SECTIONS = [
  {
    title: "What we collect",
    body: "HueFont does not require an account, login, or personal profile. When you submit a public website address, our server fetches and renders that public page solely to extract its fonts, type scale, colours, and visible assets.",
  },
  {
    title: "Temporary caching",
    body: "Completed scan reports may be held in temporary server memory for up to one hour so repeat lookups respond faster, after which they expire automatically. We do not maintain a permanent database of the sites you inspect.",
  },
  {
    title: "Browser storage",
    body: "HueFont uses no advertising or cross-site tracking cookies. Your browser's sessionStorage is used only to remember whether an active inspection tab has finished loading results, so refreshing that tab can prompt you before re-scanning.",
  },
  {
    title: "Rate limiting & security",
    body: "To keep the service reliable and prevent abuse, requests are subject to short-window per-IP rate limits and public-network checks that block private or internal addresses.",
  },
  {
    title: "Third-party sites",
    body: "When you inspect a site or follow external links (such as Google Fonts specimens or an inspected website), those third-party services operate under their own privacy policies.",
  },
];

export default function PrivacyPage() {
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
          <h1 className="display mt-3 text-[clamp(2.6rem,6vw,72px)]">Privacy Policy</h1>
          <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-white/65 sm:text-lg">
            HueFont inspects public web pages on demand without accounts, tracking cookies, or personal profiles.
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
            <Link href="/terms" className="text-black underline underline-offset-4">
              Terms of Use
            </Link>
            .
          </p>
        </div>
      </main>

      <CtaFooter showCta={false} />
    </>
  );
}
