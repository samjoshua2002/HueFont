import type { Metadata } from "next";
import { Faq } from "@/components/home/compare-faq";
import { Exports } from "@/components/home/exports";
import { Features } from "@/components/home/features";
import { Hero } from "@/components/home/hero";
import { ScanDemo } from "@/components/home/scan-demo";
import { CtaFooter } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Style Scanner — Website Brand Kit & Guidelines Extractor",
  description:
    "Free website brand extractor and brand kit extractor. Paste any URL to inspect rendered fonts, brand guidelines, type scale, HEX, RGB, CMYK and HSB colour palettes, logos and SVGs.",
  keywords: [
    "website brand extractor",
    "brand kit extractor",
    "website brand kit extractor",
    "brand guidelines extractor",
    "website color palette extractor",
    "website font finder",
    "hsb color picker",
    "css variables extractor",
  ],
  openGraph: {
    title: "Style Scanner — Website Brand Kit & Guidelines Extractor",
    description:
      "Paste any website URL to extract fonts, brand guidelines, colour codes (HEX, RGB, CMYK, HSB), and logos as a brand kit ZIP.",
    url: `${SITE_URL}/style-scanner`,
  },
  alternates: { canonical: "/style-scanner" },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "HueFont Style Scanner",
  applicationCategory: "DesignApplication",
  operatingSystem: "Any",
  url: `${SITE_URL}/style-scanner`,
  description:
    "Website brand kit and brand guidelines extractor that inspects computed fonts, type scale, colour palettes, and logos from any URL.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function StyleScannerPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <Nav />
      <main>
        <Hero />
        <Features />
        <ScanDemo />
        <Exports />
        <Faq />
      </main>
      <CtaFooter />
    </>
  );
}
