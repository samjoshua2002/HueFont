import type { Metadata } from "next";
import { AboutTools } from "@/components/home/about-tools";
import { CreativeAudience } from "@/components/home/creative-audience";
import { LandingFaq } from "@/components/home/landing-faq";
import { LandingHero } from "@/components/home/landing-hero";
import { Statement } from "@/components/home/statement";
import { CtaFooter } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    absolute: "HueFont — Website Brand Kit Extractor & Free Image Color Picker",
  },
  description:
    "Free website brand extractor and online image color picker. Inspect fonts, brand guidelines, SVG logos, and palettes from any URL, or find HEX, RGB, HSL, and CMYK colour codes from any image.",
  keywords: [
    "website brand extractor",
    "brand kit extractor",
    "website brand kit extractor",
    "brand guidelines extractor",
    "image color picker",
    "colour picker from image",
    "color finder from image",
    "extract colors from any image",
    "free image color picker",
  ],
  alternates: { canonical: "/" },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "HueFont",
  url: SITE_URL,
  description:
    "Free website brand kit extractor and online image color picker for designers and developers.",
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <Nav />
      <main>
        <LandingHero />
        <Statement />
        <AboutTools />
        <CreativeAudience />
        <LandingFaq />
      </main>
      <CtaFooter showCta={false} />
    </>
  );
}
