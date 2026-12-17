import type { Metadata } from "next";
import { Faq } from "@/components/home/compare-faq";
import { Exports } from "@/components/home/exports";
import { Features } from "@/components/home/features";
import { Hero } from "@/components/home/hero";
import { ScanDemo } from "@/components/home/scan-demo";
import { CtaFooter } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";

export const metadata: Metadata = {
  title: "Style Scanner — Website Font, Colour & Brand Kit Extractor",
  description:
    "Paste any website address to inspect its rendered fonts, type scale, colour palette and logos, then download a complete brand kit.",
  alternates: { canonical: "/style-scanner" },
};

export default function StyleScannerPage() {
  return (
    <>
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
