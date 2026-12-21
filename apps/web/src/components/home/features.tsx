"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

export function Features() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".feature", {
        y: 50,
        opacity: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.1,
        scrollTrigger: { trigger: ".feature-grid", start: "top 80%" },
      });
      gsap.from(".ladder-line", {
        scaleX: 0,
        transformOrigin: "left",
        duration: 1,
        ease: "expo.out",
        stagger: 0.07,
        scrollTrigger: { trigger: ".ladder", start: "top 85%" },
      });
      gsap.from(".fan-bar", {
        scaleY: 0,
        transformOrigin: "bottom",
        duration: 1,
        ease: "expo.out",
        stagger: 0.06,
        scrollTrigger: { trigger: ".fan", start: "top 85%" },
      });
      // The specimen breathes along the weight axis while it's on screen.
      gsap.fromTo(
        ".breathe",
        { "--wght": 200 },
        { "--wght": 800, duration: 2.6, ease: "sine.inOut", repeat: -1, yoyo: true, scrollTrigger: { trigger: ".breathe", toggleActions: "play pause resume pause" } },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} id="features" className="scroll-mt-16 overflow-hidden bg-booth px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
          <h2 className="display min-w-0 text-[clamp(2rem,4.4vw,56px)]">One scan. The whole visual language.</h2>
          <p className="min-w-0 max-w-[48ch] text-base text-graphite sm:text-lg lg:justify-self-end">
            Not a guess from the stylesheet. HueFont reads computed styles from the rendered page, so what you get is what visitors
            actually see.
          </p>
        </div>

        <div className="feature-grid mt-10 grid grid-cols-1 gap-4 sm:mt-12 md:grid-cols-6">
          {/* Fonts */}
          <article className="feature flex min-h-[15rem] min-w-0 flex-col justify-between gap-6 rounded-3xl border border-black bg-white p-6 sm:min-h-[17rem] sm:p-7 md:col-span-4">
            <div className="flex items-start justify-between gap-6">
              <div className="min-w-0">
                <h3 className="text-xl font-semibold">Fonts</h3>
                <p className="mt-2 max-w-[38ch] text-graphite">The typefaces that actually render, with every weight in use and a link to get them.</p>
              </div>
              <p className="hidden shrink-0 text-right text-sm text-graphite sm:block">
                Google, Adobe,
                <br />
                self-hosted, system
              </p>
            </div>
            <p className="breathe var-type overflow-hidden whitespace-nowrap text-[clamp(2.6rem,7vw,6.5rem)] leading-[0.9]" style={{ "--wght": 800 } as React.CSSProperties}>
              Aa Gg Rr
            </p>
          </article>

          {/* Type scale */}
          <article className="feature flex min-h-[15rem] min-w-0 flex-col justify-between gap-6 rounded-3xl border border-black bg-white p-6 sm:min-h-[17rem] sm:p-7 md:col-span-2">
            <div>
              <h3 className="text-xl font-semibold">Type scale</h3>
              <p className="mt-2 text-graphite">Size, weight, line height and tracking for every heading, body text, link and button.</p>
            </div>
            <ul className="ladder space-y-2.5">
              {[
                ["H1", 56, 800],
                ["H2", 38, 700],
                ["H3", 26, 600],
                ["Body", 16, 400],
                ["Small", 13, 400],
              ].map(([label, size, weight]) => (
                <li key={label} className="flex items-center gap-3">
                  <span className="w-12 shrink-0 text-xs text-graphite">{label}</span>
                  <span className="ladder-line h-[2px] bg-black" style={{ width: `${(size as number) * 1.6}%`, height: Math.max(2, (size as number) / 8), opacity: (weight as number) / 800 }} />
                </li>
              ))}
            </ul>
          </article>

          {/* Colour */}
          <article className="feature surface-raised flex min-h-[15rem] min-w-0 flex-col justify-between gap-6 rounded-3xl border border-black bg-black p-6 text-white sm:min-h-[17rem] sm:p-7 md:col-span-3">
            <div>
              <h3 className="text-xl font-semibold">Colour</h3>
              <p className="mt-2 max-w-[40ch] text-white/60">
                Every colour ranked by how much of the page it covers, merged when two are near-identical, with the site's own variable names.
              </p>
            </div>
            <div className="fan flex h-24 items-end gap-2">
              {[100, 86, 72, 60, 48, 38, 30, 22].map((h, i) => (
                <span key={h} className="fan-bar flex-1 rounded-t-md" style={{ height: `${h}%`, background: i === 3 ? "var(--color-signal)" : `hsl(0 0% ${100 - i * 12}%)` }} />
              ))}
            </div>
          </article>

          {/* Assets */}
          <article className="feature flex min-h-[15rem] min-w-0 flex-col justify-between gap-6 rounded-3xl border border-black bg-white p-6 sm:min-h-[17rem] sm:p-7 md:col-span-3">
            <div>
              <h3 className="text-xl font-semibold">Assets</h3>
              <p className="mt-2 max-w-[40ch] text-graphite">Logos, inline SVGs, favicons, social images and photos. Pick what you need or take the whole kit as a ZIP.</p>
            </div>
            <div className="grid grid-cols-8 gap-1.5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="checker flex aspect-square items-center justify-center rounded-lg border border-black/10">
                  <span
                    className="block bg-black"
                    style={{
                      width: `${30 + ((i * 17) % 40)}%`,
                      height: `${30 + ((i * 23) % 40)}%`,
                      borderRadius: i % 3 === 0 ? "999px" : i % 3 === 1 ? "4px" : "0",
                      opacity: 0.35 + (i % 4) * 0.2,
                    }}
                  />
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
