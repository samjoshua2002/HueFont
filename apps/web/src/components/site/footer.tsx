"use client";

import Link from "next/link";
import { useRef } from "react";
import { LogoMark } from "@/components/brand/logo";
import { SideRays } from "@/components/fx/side-rays";
import { UrlForm } from "@/components/url-form";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

/** Closing call to action and footer. The giant wordmark stretches across the width axis as it scrolls in. */
export function CtaFooter({ showCta = true }: { showCta?: boolean }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        ".footer-hue",
        { "--wdth": 125, "--wght": 200 },
        { "--wdth": 62, "--wght": 880, ease: "none", scrollTrigger: { trigger: ".footer-word", start: "top bottom", end: "bottom bottom", scrub: true } },
      );
      gsap.fromTo(
        ".footer-font",
        { "--wdth": 62, "--wght": 880 },
        { "--wdth": 125, "--wght": 200, ease: "none", scrollTrigger: { trigger: ".footer-word", start: "top bottom", end: "bottom bottom", scrub: true } },
      );
    },
    { scope: root },
  );

  return (
    <footer ref={root} className="relative isolate overflow-hidden bg-black text-white">
      {showCta && (
        <>
          <SideRays intensity={0.7} />
          <div className="relative mx-auto max-w-[1400px] px-5 pb-16 pt-32 sm:px-8 lg:px-12">
            <h2 className="display max-w-[14ch] text-[clamp(2.8rem,6.5vw,6.4rem)]">See what your favourite site is made of.</h2>
            <div className="mt-10 max-w-[44rem]">
              <UrlForm tone="dark" />
            </div>
          </div>
        </>
      )}

      <div className="relative mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-6 border-t border-white/15 px-5 py-8 text-sm text-white/60 sm:px-8 lg:px-12">
        <div className="flex items-center gap-3">
          <LogoMark size={22} className="text-white" />
          <span>Fonts and colours from any website.</span>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-6">
          <Link href="/#features" className="hover:text-white">
            Features
          </Link>
          <Link href="/#faq" className="hover:text-white">
            FAQ
          </Link>
          <a href="https://github.com/samjoshua2002/HueFont" className="hover:text-white">
            GitHub
          </a>
        </nav>
      </div>

      <p className="footer-word relative select-none overflow-hidden whitespace-nowrap px-3 pb-2 text-center leading-[0.78] text-white" aria-hidden>
        <span className="footer-hue var-type inline-block text-[21vw]" style={{ "--wdth": 62, "--wght": 880 } as React.CSSProperties}>
          Hue
        </span>
        <span className="footer-font var-type inline-block text-[21vw]" style={{ "--wdth": 125, "--wght": 200 } as React.CSSProperties}>
          Font
        </span>
      </p>
    </footer>
  );
}
