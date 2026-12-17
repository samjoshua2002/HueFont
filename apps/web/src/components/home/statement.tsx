"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

const TEXT =
  "HueFont reads a website the way your eyes do. Every font, every colour, every logo, measured from the pixels on screen instead of guessed from the code.";

/** One large statement whose words light up as it scrolls through the viewport. */
export function Statement() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        ".st-word",
        { opacity: 0.14 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.12,
          scrollTrigger: { trigger: ".st-text", start: "top 78%", end: "bottom 45%", scrub: true },
        },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} className="bg-white px-5 py-28 text-black sm:px-8 sm:py-36 lg:px-12 lg:py-44">
      <div className="mx-auto max-w-[1400px]">
        <p className="text-sm font-medium text-graphite">How it works</p>
        <p className="st-text display mt-8 max-w-[22ch] text-[clamp(2rem,4.6vw,64px)] leading-[1.04]">
          {TEXT.split(" ").map((w, i) => (
            <span key={i} className="st-word">
              {w}{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
