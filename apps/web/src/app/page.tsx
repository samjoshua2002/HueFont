import type { Metadata } from "next";
import { AboutTools } from "@/components/home/about-tools";
import { CreativeAudience } from "@/components/home/creative-audience";
import { LandingFaq } from "@/components/home/landing-faq";
import { LandingHero } from "@/components/home/landing-hero";
import { Statement } from "@/components/home/statement";
import { CtaFooter } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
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
