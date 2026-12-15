"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

const DEMO_PALETTE = [
  { hex: "#F4EBDD", share: 46 },
  { hex: "#1F3D2B", share: 27 },
  { hex: "#E4572E", share: 11 },
  { hex: "#2B2B2B", share: 9 },
  { hex: "#C9B79C", share: 7 },
];

/** Inspector boxes over the mock site, in % of the frame. `at` = when the scan line reaches it. */
const DEMO_BOXES: { kind: "type" | "color" | "logo"; left: number; top: number; w: number; h: number; label: string; detail?: string; color?: string }[] = [
  { kind: "logo", left: 5, top: 3, w: 17, h: 6, label: "Logo", detail: "SVG" },
  { kind: "type", left: 5.5, top: 15, w: 47, h: 22, label: "H1", detail: "Georgia, 52px, 400" },
  { kind: "color", left: 57, top: 14, w: 38, h: 50, label: "#1F3D2B", color: "#1F3D2B" },
  { kind: "type", left: 5.5, top: 47, w: 33, h: 8, label: "Body", detail: "Arial, 14px, 400" },
  { kind: "type", left: 5.5, top: 60, w: 21, h: 7, label: "Button", detail: "Arial, 14px, 400" },
  { kind: "color", left: 36, top: 71, w: 27, h: 22, label: "#E4572E", color: "#E4572E" },
];

function DemoBox({ b }: { b: (typeof DEMO_BOXES)[number] }) {
  const style = { left: `${b.left}%`, top: `${b.top}%`, width: `${b.w}%`, height: `${b.h}%` };
  if (b.kind === "color") {
    return (
      <div className="demo-anno absolute" style={style} data-at={b.top}>
        <div className="absolute inset-[3px] border border-dashed border-white/80" />
        <div className="absolute right-2 top-2 flex items-center gap-1.5 rounded-full bg-black/80 py-0.5 pl-0.5 pr-2 text-[10px] text-white">
          <span className="size-3.5 rounded-full ring-1 ring-white/70" style={{ background: b.color }} />
          <span className="numeric">{b.label}</span>
        </div>
      </div>
    );
  }
  return (
    <div className="demo-anno absolute" style={style} data-at={b.top}>
      <div className={`absolute -inset-[3px] border-[1.5px] border-black ${b.kind === "logo" ? "rounded-md border-dashed" : ""}`} />
      <div className="absolute -top-[21px] left-[-3px] flex whitespace-nowrap text-[10px] leading-none shadow-md">
        <span className="bg-black px-1.5 py-1 font-semibold text-white">{b.label}</span>
        {b.detail && <span className="bg-white px-1.5 py-1 text-black">{b.detail}</span>}
      </div>
    </div>
  );
}

const STEPS = [
  { title: "Paste an address", body: "Any public website. No account, no extension." },
  { title: "We render and measure", body: "A real browser loads the page, scrolls it, and reads every computed style." },
  { title: "Take the brand kit", body: "Fonts, type scale, palette and logos, ready to copy or download as one ZIP." },
];

/** A made-up coffee brand's homepage, the subject of the demo scan. */
function MockSite() {
  return (
    <div className="h-full w-full bg-[#F4EBDD] text-[#2B2B2B]" style={{ fontFamily: "Georgia, serif", fontSize: "1.45cqw" }}>
      <div className="flex items-center justify-between px-[6%] py-[3.5%] text-[1em]" style={{ fontFamily: "Arial, sans-serif" }}>
        <span className="font-bold tracking-tight text-[#1F3D2B]" style={{ fontFamily: "Georgia, serif", fontSize: "1.5em" }}>
          Ember &amp; Oak
        </span>
        <span className="flex gap-[1.6em] opacity-80">
          <span>Coffee</span>
          <span>Subscriptions</span>
          <span>Visit</span>
        </span>
        <span className="rounded-full bg-[#1F3D2B] px-[1.2em] py-[0.5em] text-[#F4EBDD]">Shop</span>
      </div>
      <div className="grid grid-cols-[1.2fr_1fr] gap-[5%] px-[6%] pt-[4%]">
        <div>
          <p className="text-[3.6em] leading-[1.02] text-[#1F3D2B]">Roasted in small batches, every Tuesday.</p>
          <p className="mt-[5%] max-w-[30ch] text-[1em] leading-relaxed opacity-80" style={{ fontFamily: "Arial, sans-serif" }}>
            Single-origin beans from growers we visit, shipped within 48 hours of roasting.
          </p>
          <span className="mt-[6%] inline-block rounded-full bg-[#E4572E] px-[1.4em] py-[0.7em] text-[1em] text-white" style={{ fontFamily: "Arial, sans-serif" }}>
            Start a subscription
          </span>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-[6%] bg-[#1F3D2B]">
          <div className="absolute -right-[20%] bottom-[-10%] aspect-square w-[85%] rounded-full bg-[#E4572E]" />
          <div className="absolute left-[12%] top-[14%] aspect-square w-[34%] rounded-full bg-[#C9B79C]" />
        </div>
      </div>
      <div className="mt-[6%] grid grid-cols-3 gap-[3%] px-[6%]">
        {["#C9B79C", "#1F3D2B", "#E4572E"].map((c) => (
          <div key={c} className="aspect-[4/3] rounded-[8%]" style={{ background: c }} />
        ))}
      </div>
    </div>
  );
}

export function ScanDemo() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const reduced = prefersReducedMotion();
      if (reduced) {
        gsap.set(".demo-color", { clipPath: "inset(0 0 0% 0)" });
        gsap.set(".demo-line", { display: "none" });
        return;
      }
      const mm = gsap.matchMedia();
      mm.add(
        { desktop: "(min-width: 1024px)", mobile: "(max-width: 1023px)" },
        (ctx) => {
          const isDesktop = !!ctx.conditions?.desktop;
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: ".demo-pin",
              start: isDesktop ? "top top" : "top 75%",
              end: isDesktop ? "+=2200" : "bottom 65%",
              scrub: 0.6,
              pin: isDesktop,
            },
          });
          tl.fromTo(".demo-line", { top: "0%" }, { top: "100%", duration: 1 }, 0)
            .fromTo(".demo-color", { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1 }, 0)
            .from(".demo-font", { opacity: 0, y: 20, stagger: 0.08, duration: 0.15 }, 0.12)
            .from(".demo-swatch", { scaleX: 0, transformOrigin: "left", stagger: 0.05, duration: 0.18 }, 0.42)
            .from(".demo-asset", { opacity: 0, scale: 0.8, stagger: 0.04, duration: 0.12 }, 0.7)
            .to(".demo-step-1", { opacity: 1, duration: 0.05 }, 0)
            .to(".demo-step-2", { opacity: 1, duration: 0.05 }, 0.25)
            .to(".demo-step-3", { opacity: 1, duration: 0.05 }, 0.8)
            .to(".demo-progress", { scaleY: 1, duration: 1 }, 0);
          // Each inspector box draws in as the scan line reaches it.
          gsap.utils.toArray<HTMLElement>(".demo-anno").forEach((el) => {
            tl.fromTo(
              el,
              { clipPath: "inset(50% 50% 50% 50%)", opacity: 0 },
              { clipPath: "inset(-30px -10px -10px -10px)", opacity: 1, duration: 0.06, ease: "power2.out" },
              Number(el.dataset.at) / 100,
            );
          });
        },
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="how" className="scroll-mt-16 overflow-x-clip bg-white">
      <div className="demo-pin flex flex-col justify-center px-5 py-20 sm:px-8 sm:py-24 lg:min-h-dvh lg:px-12">
        <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.62fr)_minmax(0,1.38fr)] lg:items-center lg:gap-12">
          <div className="min-w-0">
            <h2 className="display text-[clamp(2.2rem,5vw,4.8rem)]">How a scan works</h2>
            <ol className="relative mt-10 space-y-8 pl-8">
              <span className="absolute left-[7px] top-2 h-[calc(100%-1rem)] w-px bg-rule" aria-hidden />
              <span className="demo-progress absolute left-[7px] top-2 h-[calc(100%-1rem)] w-px origin-top scale-y-0 bg-black" aria-hidden />
              {STEPS.map((s, i) => (
                <li key={s.title} className={`demo-step-${i + 1} relative opacity-35`}>
                  <span className="absolute -left-8 top-1 flex size-[15px] items-center justify-center rounded-full border border-black bg-white text-[0.55rem] font-semibold">
                    {i + 1}
                  </span>
                  <h3 className="text-xl font-semibold">{s.title}</h3>
                  <p className="mt-1 max-w-[40ch] text-graphite">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_13rem]">
            <figure className="min-w-0 overflow-hidden rounded-2xl border border-black bg-white shadow-[0_40px_80px_-40px_rgba(0,0,0,0.45)]" aria-label="Demo: a coffee shop website being scanned">
              <figcaption className="flex items-center gap-2 border-b border-black px-4 py-2.5 text-xs">
                <span className="flex gap-1.5" aria-hidden>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="size-2 rounded-full border border-black" />
                  ))}
                </span>
                <span className="ml-2 rounded-full bg-booth px-3 py-1">emberandoak.example</span>
              </figcaption>
              <div className="@container relative aspect-[16/11] overflow-hidden">
                <div className="absolute inset-0 grayscale" aria-hidden>
                  <MockSite />
                </div>
                <div className="demo-color absolute inset-0" style={{ clipPath: "inset(0 0 100% 0)" }}>
                  <MockSite />
                </div>
                <div className="pointer-events-none absolute inset-0" aria-hidden>
                  {DEMO_BOXES.map((b) => (
                    <DemoBox key={b.label + b.top} b={b} />
                  ))}
                </div>
                <div className="demo-line absolute inset-x-0 h-0" aria-hidden>
                  <div className="absolute inset-x-0 -top-16 h-16 bg-gradient-to-b from-transparent to-white/40 mix-blend-difference" />
                  <div className="absolute inset-x-0 top-0 h-[2px] bg-black shadow-[0_0_0_1px_white]" />
                </div>
              </div>
            </figure>

            <div className="grid gap-5 rounded-2xl border border-black p-5 text-sm sm:grid-cols-3 xl:flex xl:flex-col">
              <div>
                <p className="text-graphite">Fonts</p>
                <p className="demo-font mt-1 text-2xl" style={{ fontFamily: "Georgia, serif" }}>
                  Georgia
                </p>
                <p className="demo-font text-2xl" style={{ fontFamily: "Arial, sans-serif" }}>
                  Arial
                </p>
              </div>
              <div>
                <p className="text-graphite">Palette</p>
                <ul className="mt-2 space-y-1.5">
                  {DEMO_PALETTE.map((c) => (
                    <li key={c.hex} className="flex items-center gap-2">
                      <span className="demo-swatch block h-4 rounded-sm border border-black/10" style={{ background: c.hex, width: `${c.share * 1.6}%`, minWidth: 14 }} />
                      <span className="numeric text-xs">{c.hex}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-graphite">Assets</p>
                <div className="mt-2 grid grid-cols-4 gap-1.5">
                  {["#1F3D2B", "#E4572E", "#C9B79C", "#2B2B2B"].map((c, i) => (
                    <span key={c} className="demo-asset checker flex aspect-square items-center justify-center rounded-md">
                      <span className="block size-1/2" style={{ background: c, borderRadius: i % 2 ? 4 : 999 }} />
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
