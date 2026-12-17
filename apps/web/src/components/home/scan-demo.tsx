"use client";

import { ArrowUpRight, Check, FolderArchive, Globe } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAccentHex } from "@/lib/accent";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

/** Stands in for the page accent; swapped for the live colour when rendered. */
const ACCENT = "accent";

const DEMO_PALETTE = [
  { hex: "#F2F2F2", name: "Cream", share: 46 },
  { hex: "#111111", name: "Pine", share: 27 },
  { hex: ACCENT, name: "Roast", share: 11 },
  { hex: "#2B2B2B", name: "Ink", share: 9 },
  { hex: "#A3A3A3", name: "Oat", share: 7 },
];

/** Inspector callouts shown over the rendered site in Step 2. */
const DEMO_BOXES: { kind: "type" | "color" | "logo"; left: number; top: number; w: number; h: number; label: string; detail?: string; color?: string }[] = [
  { kind: "logo", left: 5, top: 3, w: 17, h: 6, label: "Logo", detail: "SVG" },
  { kind: "type", left: 5.5, top: 15, w: 47, h: 22, label: "H1", detail: "Georgia, 52px, 400" },
  { kind: "color", left: 57, top: 14, w: 38, h: 50, label: "#111111", color: "#111111" },
  { kind: "type", left: 5.5, top: 47, w: 33, h: 8, label: "Body", detail: "Arial, 14px, 400" },
  { kind: "type", left: 5.5, top: 60, w: 21, h: 7, label: "Button", detail: "Arial, 14px, 400" },
  { kind: "color", left: 36, top: 71, w: 27, h: 22, label: ACCENT, color: ACCENT },
];

const STEPS = [
  {
    title: "Paste an address",
    body: "Any public website. No account, no extension.",
    badge: "Input",
  },
  {
    title: "We render and measure",
    body: "A real browser loads the page, scrolls it, and reads every computed style.",
    badge: "Inspecting",
  },
  {
    title: "Take the brand kit",
    body: "Fonts, type scale, palette and logos, ready to copy or download as one ZIP.",
    badge: "Brand kit ready",
  },
] as const;

function DemoBox({ b: box }: { b: (typeof DEMO_BOXES)[number] }) {
  const accent = useAccentHex();
  const b = box.color === ACCENT ? { ...box, label: accent, color: accent } : box;
  const style = { left: `${b.left}%`, top: `${b.top}%`, width: `${b.w}%`, height: `${b.h}%` };
  if (b.kind === "color") {
    return (
      <div className="demo-callout absolute" style={style}>
        <div className="absolute inset-[3px] border border-dashed border-white/85" />
        <div className="absolute right-2 top-2 flex items-center gap-1.5 rounded-full bg-black/85 py-0.5 pl-0.5 pr-2 text-[10px] text-white">
          <span className="size-3.5 rounded-full ring-1 ring-white/70" style={{ background: b.color }} />
          <span className="numeric">{b.label}</span>
        </div>
      </div>
    );
  }
  return (
    <div className="demo-callout absolute" style={style}>
      <div className={`absolute -inset-[3px] border-[1.5px] border-black ${b.kind === "logo" ? "rounded-md border-dashed" : ""}`} />
      <div className="absolute -top-[21px] left-[-3px] flex whitespace-nowrap text-[10px] leading-none shadow-md">
        <span className="bg-black px-1.5 py-1 font-semibold text-white">{b.label}</span>
        {b.detail && <span className="bg-white px-1.5 py-1 text-black">{b.detail}</span>}
      </div>
    </div>
  );
}

/** A made-up coffee brand's homepage, rendered in full colour for the live inspector stage. */
function MockSite() {
  return (
    <div className="h-full w-full bg-[#F2F2F2] text-[#2B2B2B]" style={{ fontFamily: "Georgia, serif", fontSize: "1.45cqw" }}>
      <div className="flex items-center justify-between px-[6%] py-[3.5%] text-[1em]" style={{ fontFamily: "Arial, sans-serif" }}>
        <span className="font-bold tracking-tight text-[#111111]" style={{ fontFamily: "Georgia, serif", fontSize: "1.5em" }}>
          Ember &amp; Oak
        </span>
        <span className="flex gap-[1.6em] opacity-80">
          <span>Coffee</span>
          <span>Subscriptions</span>
          <span>Visit</span>
        </span>
        <span className="rounded-full bg-[#111111] px-[1.2em] py-[0.5em] text-[#F2F2F2]">Shop</span>
      </div>
      <div className="grid grid-cols-[1.2fr_1fr] gap-[5%] px-[6%] pt-[4%]">
        <div>
          <p className="text-[3.6em] leading-[1.02] text-[#111111]">Roasted in small batches, every Tuesday.</p>
          <p className="mt-[5%] max-w-[30ch] text-[1em] leading-relaxed opacity-80" style={{ fontFamily: "Arial, sans-serif" }}>
            Single-origin beans from growers we visit, shipped within 48 hours of roasting.
          </p>
          <span className="mt-[6%] inline-block rounded-full bg-signal px-[1.4em] py-[0.7em] text-[1em] text-white" style={{ fontFamily: "Arial, sans-serif" }}>
            Start a subscription
          </span>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-[6%] bg-[#111111]">
          <div className="absolute -right-[20%] bottom-[-10%] aspect-square w-[85%] rounded-full bg-signal" />
          <div className="absolute left-[12%] top-[14%] aspect-square w-[34%] rounded-full bg-[#A3A3A3]" />
        </div>
      </div>
      <div className="mt-[6%] grid grid-cols-3 gap-[3%] px-[6%]">
        {["#A3A3A3", "#111111", "var(--color-signal)"].map((c) => (
          <div key={c} className="aspect-[4/3] rounded-[8%] transition-colors duration-700" style={{ background: c }} />
        ))}
      </div>
    </div>
  );
}

export function ScanDemo() {
  const accent = useAccentHex();
  const palette = DEMO_PALETTE.map((c) => (c.hex === ACCENT ? { ...c, hex: accent } : c));
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(1);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || prefersReducedMotion()) return;
    const id = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 3800);
    return () => clearInterval(id);
  }, [paused]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".demo-panel", {
        y: 28,
        opacity: 0,
        duration: 0.9,
        ease: "expo.out",
        scrollTrigger: { trigger: root.current, start: "top 80%" },
      });
    },
    { scope: root },
  );

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(".demo-stage", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" });
      if (step === 1) {
        gsap.fromTo(
          ".demo-callout",
          { opacity: 0, scale: 0.94 },
          { opacity: 1, scale: 1, duration: 0.45, ease: "expo.out", stagger: 0.08, delay: 0.1 },
        );
      }
    },
    { scope: root, dependencies: [step] },
  );

  return (
    <section ref={root} id="how" className="scroll-mt-16 overflow-x-clip bg-white px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-32">
      <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.68fr)_minmax(0,1.32fr)] lg:items-center lg:gap-14">
        <div className="min-w-0">
          <h2 className="display text-[clamp(2.2rem,5vw,72px)]">How a scan works</h2>
          <ol className="relative mt-8 space-y-3 sm:mt-10 sm:space-y-4">
            {STEPS.map((s, i) => {
              const active = step === i;
              return (
                <li key={s.title}>
                  <button
                    type="button"
                    onClick={() => {
                      setPaused(true);
                      setStep(i);
                    }}
                    aria-current={active ? "step" : undefined}
                    className={`group flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all ${
                      active ? "border-black bg-booth/60 opacity-100" : "border-transparent opacity-55 hover:border-rule hover:opacity-90"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors ${
                        active ? "border-black bg-black text-white" : "border-black/40 bg-white text-black"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span>
                      <span className="block text-lg font-semibold sm:text-xl">{s.title}</span>
                      <span className="mt-1 block max-w-[40ch] text-sm text-graphite sm:text-base">{s.body}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <figure
          className="demo-panel min-w-0 overflow-hidden rounded-2xl border border-black bg-white shadow-[0_30px_70px_-35px_rgba(0,0,0,0.35)]"
          aria-label="Interactive preview of a HueFont scan"
        >
          <figcaption className="flex items-center justify-between gap-3 border-b border-black px-4 py-2.5 text-xs">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex shrink-0 gap-1.5" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <span key={i} className="size-2 rounded-full border border-black" />
                ))}
              </span>
              <span className="ml-2 truncate rounded-full bg-booth px-3 py-1">emberandoak.example</span>
            </div>
            <span className="shrink-0 rounded-full border border-black/15 px-2.5 py-0.5 text-[11px] font-medium text-graphite">{STEPS[step].badge}</span>
          </figcaption>

          <div className="demo-stage @container relative min-h-[16rem] overflow-hidden bg-booth/40 sm:aspect-[16/10]">
            {step === 0 && (
              <div className="flex min-h-[16rem] flex-col items-center justify-center px-5 py-8 text-center sm:h-full">
                <div className="w-full max-w-md rounded-2xl border border-black bg-white p-1.5 shadow-sm sm:p-2">
                  <div className="flex items-center justify-between gap-2 pl-2.5 sm:gap-3 sm:pl-3">
                    <span className="flex min-w-0 items-center gap-2 text-sm font-medium sm:text-base">
                      <Globe size={16} strokeWidth={1.75} className="shrink-0 text-graphite" aria-hidden />
                      <span className="truncate">https://emberandoak.example</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-black px-3.5 py-2 text-xs font-semibold text-white sm:px-4 sm:text-sm">
                      Inspect
                      <ArrowUpRight size={14} aria-hidden />
                    </span>
                  </div>
                </div>
                <p className="mt-5 text-xs text-graphite sm:text-sm">Launching Chromium at 1440×900 · loading styles and fonts</p>
              </div>
            )}

            {step === 1 && (
              <div className="relative aspect-[16/10] w-full sm:h-full sm:aspect-auto">
                <MockSite />
                <div className="pointer-events-none absolute inset-0" aria-hidden>
                  {DEMO_BOXES.map((b) => (
                    <DemoBox key={b.label + b.top} b={b} />
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="grid grid-cols-1 gap-4 bg-white p-5 sm:h-full sm:grid-cols-2 sm:p-7">
                <div className="flex flex-col justify-between gap-4 rounded-xl border border-black p-4">
                  <div>
                    <p className="text-xs text-graphite">Fonts detected</p>
                    <p className="mt-2 text-2xl sm:text-3xl" style={{ fontFamily: "Georgia, serif" }}>
                      Georgia
                    </p>
                    <p className="text-xl text-graphite sm:text-2xl" style={{ fontFamily: "Arial, sans-serif" }}>
                      Arial
                    </p>
                  </div>
                  <div>
                    <p className="mb-2 text-xs text-graphite">Palette</p>
                    <div className="flex h-7 overflow-hidden rounded-md border border-black">
                      {palette.map((c) => (
                        <span key={c.hex} style={{ background: c.hex, flexGrow: c.share }} />
                      ))}
                    </div>
                    <div className="numeric mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-graphite">
                      {palette.slice(0, 3).map((c) => (
                        <span key={c.hex}>{c.hex}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-xl border border-black bg-black p-4 text-white">
                  <div>
                    <div className="flex items-center justify-between text-xs text-white/60">
                      <span>Brand kit ZIP</span>
                      <FolderArchive size={16} aria-hidden />
                    </div>
                    <p className="mt-2 text-base font-semibold">emberandoak-brand-kit.zip</p>
                    <ul className="mt-3 space-y-1.5 text-xs text-white/75">
                      {["palette.css & palette.json", "typography.css & fonts.json", "logos/ & svg/ assets"].map((item) => (
                        <li key={item} className="flex items-center gap-2">
                          <Check size={12} className="text-white" aria-hidden />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <span className="mt-4 inline-flex w-fit items-center rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black">
                    Ready to download
                  </span>
                </div>
              </div>
            )}
          </div>
        </figure>
      </div>
    </section>
  );
}
