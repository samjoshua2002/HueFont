import { Faq } from "@/components/home/compare-faq";
import { Exports } from "@/components/home/exports";
import { Hero } from "@/components/home/hero";
import { ScanDemo } from "@/components/home/scan-demo";
import { CtaFooter } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";

export default function HomePage() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <ScanDemo />
        <Exports />
        <Faq />
      </main>
      <CtaFooter />
    </>
  );
}
