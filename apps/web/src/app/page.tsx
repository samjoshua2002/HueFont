import { BentoShowcase } from "@/components/home/bento-showcase";
import { Faq } from "@/components/home/compare-faq";
import { EnginesStrip } from "@/components/home/engines-strip";
import { Hero } from "@/components/home/hero";
import { PlatformDark } from "@/components/home/platform-dark";
import { StudioCarousel } from "@/components/home/studio-carousel";
import { SuiteShowcase } from "@/components/home/suite-showcase";
import { ToolkitTiers } from "@/components/home/toolkit-tiers";
import { ToolsRoadmap } from "@/components/home/tools-roadmap";
import { UseCases } from "@/components/home/use-cases";
import { CtaFooter } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";

export default function HomePage() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <SuiteShowcase />
        <EnginesStrip />
        <BentoShowcase />
        <ToolsRoadmap />
        <UseCases />
        <StudioCarousel />
        <PlatformDark />
        <ToolkitTiers />
        <Faq />
      </main>
      <CtaFooter />
    </>
  );
}
