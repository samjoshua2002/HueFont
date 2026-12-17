import { AboutTools } from "@/components/home/about-tools";
import { CreativeAudience } from "@/components/home/creative-audience";
import { LandingFaq } from "@/components/home/landing-faq";
import { LandingHero } from "@/components/home/landing-hero";
import { CtaFooter } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";

export default function HomePage() {
  return (
    <>
      <Nav />
      <main>
        <LandingHero />
        <AboutTools />
        <CreativeAudience />
        <LandingFaq />
      </main>
      <CtaFooter showCta={false} />
    </>
  );
}
