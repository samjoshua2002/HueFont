import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { SideRays } from "@/components/fx/side-rays";
import { CtaFooter } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with the HueFont team about Style Scanner, Image Color Extractor, feedback, or support.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <Nav />

      <header className="surface-dark relative isolate overflow-hidden bg-black text-white">
        <SideRays intensity={0.9} />
        <div className="relative mx-auto max-w-[1400px] px-5 pb-16 pt-32 sm:px-8 lg:px-12 lg:pt-40">
          <p className="text-sm text-white/50">Get in touch</p>
          <h1 className="display mt-3 text-[clamp(2.6rem,6vw,72px)]">Contact us</h1>
          <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-white/65 sm:text-lg">
            Questions, tool feedback, or ideas for upcoming HueFont utilities? Send us a note.
          </p>
        </div>
      </header>

      <main className="bg-booth px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:items-start">
          <div className="space-y-6">
            <div className="rounded-3xl border border-black bg-white p-7">
              <h2 className="text-xl font-semibold">Explore HueFont tools</h2>
              <p className="mt-2 text-sm leading-relaxed text-graphite">
                Try inspecting any live website or extracting colours from images directly in your browser.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/style-scanner"
                  className="rounded-full bg-black px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                >
                  Style Scanner
                </Link>
                <Link
                  href="/tools/image-colours"
                  className="rounded-full border border-black px-4 py-2 text-xs font-semibold text-black hover:bg-black/5"
                >
                  Image Color Extractor
                </Link>
              </div>
            </div>

            <div className="rounded-3xl border border-black/15 bg-white p-7">
              <h2 className="text-lg font-semibold">Before you write</h2>
              <p className="mt-2 text-sm leading-relaxed text-graphite">
                Check our{" "}
                <Link href="/#faq" className="text-black underline underline-offset-4">
                  FAQ
                </Link>{" "}
                or review our{" "}
                <Link href="/privacy" className="text-black underline underline-offset-4">
                  Privacy Policy
                </Link>{" "}
                for details on temporary caching and browser-only image processing.
              </p>
            </div>
          </div>

          <ContactForm />
        </div>
      </main>

      <CtaFooter showCta={false} />
    </>
  );
}
