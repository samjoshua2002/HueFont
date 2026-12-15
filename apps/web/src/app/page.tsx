import { Compare, Faq } from "@/components/home/compare-faq";
import { Exports } from "@/components/home/exports";
import { Features } from "@/components/home/features";
import { Hero } from "@/components/home/hero";
import { CtaFooter } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";

export default function HomePage() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Features />
        <Exports />
        <Compare />
        <Faq />
      </main>
      <CtaFooter />
    </>
  );
}
