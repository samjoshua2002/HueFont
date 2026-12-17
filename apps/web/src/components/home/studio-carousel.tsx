"use client";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  FolderArchive,
  Globe,
  Image as ImageIcon,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { handleHashLinkClick } from "@/lib/smooth-scroll";

const SLIDES = [
  { id: "scan", label: "01 · Live Website Scan", tag: "Available Now" },
  { id: "image", label: "02 · Color Extractor from Image", tag: "Coming Soon" },
  { id: "export", label: "03 · Code & Brand Kit Exports", tag: "Available Now" },
] as const;

const SCAN_STEPS = [
  { title: "Paste URL", body: "Any public website. No account required.", badge: "Input" },
  { title: "Render & Measure", body: "Real Chromium measures computed styles and areas.", badge: "Inspecting" },
  { title: "Brand Kit ZIP", body: "Download fonts, palette CSS, JSON, and SVGs.", badge: "Ready" },
];

const DEMO_BOXES = [
  { kind: "logo" as const, left: 5, top: 4, w: 18, h: 7, label: "Logo", detail: "SVG" },
  { kind: "type" as const, left: 5.5, top: 17, w: 46, h: 24, label: "H1", detail: "Georgia, 52px" },
  { kind: "color" as const, left: 57, top: 16, w: 38, h: 52, label: "#1F3D2B", color: "#1F3D2B" },
  { kind: "type" as const, left: 5.5, top: 49, w: 35, h: 10, label: "Body", detail: "Arial, 14px" },
  { kind: "color" as const, left: 36, top: 72, w: 28, h: 21, label: "#E4572E", color: "#E4572E" },
];

const IMAGE_PRESETS = [
  {
    name: "Amber Architecture",
    desc: "Golden hour concrete & warm shadow tones",
    gradient: "linear-gradient(135deg, #1E1B24 0%, #5B2E48 35%, #CE6D48 72%, #F3C677 100%)",
    colors: [
      { hex: "#1E1B24", share: 35, name: "Charcoal" },
      { hex: "#5B2E48", share: 25, name: "Plum" },
      { hex: "#CE6D48", share: 24, name: "Terracotta" },
      { hex: "#F3C677", share: 16, name: "Amber" },
    ],
  },
  {
    name: "Alpine Lake",
    desc: "Cool slate waters & misty pine peaks",
    gradient: "linear-gradient(135deg, #0D1F2D 0%, #244C5A 40%, #548687 72%, #DCE2E5 100%)",
    colors: [
      { hex: "#0D1F2D", share: 38, name: "Abyss" },
      { hex: "#244C5A", share: 27, name: "Fjord" },
      { hex: "#548687", share: 21, name: "Mist" },
      { hex: "#DCE2E5", share: 14, name: "Cloud" },
    ],
  },
  {
    name: "Botanical Studio",
    desc: "Deep olive leaf & vibrant coral accent",
    gradient: "linear-gradient(135deg, #1A2B1F 0%, #3A5A40 42%, #A3B18A 70%, #E07A5F 100%)",
    colors: [
      { hex: "#1A2B1F", share: 36, name: "Forest" },
      { hex: "#3A5A40", share: 29, name: "Fern" },
      { hex: "#A3B18A", share: 20, name: "Sage" },
      { hex: "#E07A5F", share: 15, name: "Coral" },
    ],
  },
];

const CODE_EXPORTS = {
  css: `:root {\n  --background: #F4EBDD;\n  --primary: #1F3D2B;\n  --accent: #E4572E;\n  --ink: #2B2B2B;\n}`,
  tailwind: `@theme {\n  --color-background: #F4EBDD;\n  --color-primary: #1F3D2B;\n  --color-accent: #E4572E;\n  --color-ink: #2B2B2B;\n}`,
  json: `{\n  "background": { "hex": "#F4EBDD", "share": 0.46 },\n  "primary":    { "hex": "#1F3D2B", "share": 0.27 },\n  "accent":     { "hex": "#E4572E", "share": 0.11 }\n}`,
};

export function StudioCarousel() {
  const [slide, setSlide] = useState(0);
  const [scanStep, setScanStep] = useState(1);
  const [imagePreset, setImagePreset] = useState(0);
  const [exportTab, setExportTab] = useState<keyof typeof CODE_EXPORTS>("css");
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const next = () => setSlide((s) => (s + 1) % SLIDES.length);
  const prev = () => setSlide((s) => (s - 1 + SLIDES.length) % SLIDES.length);

  const copyHex = (hex: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(hex).catch(() => {});
    }
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1500);
  };

  return (
    <section id="how" className="scroll-mt-20 bg-studio pb-20 text-black sm:pb-24 lg:pb-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <h2 className="display text-[clamp(1.85rem,3.8vw,2.9rem)] leading-[1.06] text-black">
              Inside the HueFont studio
            </h2>
            <p className="mt-2.5 max-w-[54ch] text-sm text-graphite sm:text-base">
              Walk through a live website scan, preview the upcoming Color Extractor from Image, and inspect exported code tokens.
            </p>
          </div>
          <Link
            href="/#inspect"
            onClick={(e) => handleHashLinkClick(e, "/#inspect")}
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[#111113] px-5 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 sm:text-sm"
          >
            Inspect a site now
            <ArrowUpRight size={15} aria-hidden />
          </Link>
        </div>

        {/* Main Featured Stage */}
        <div className="mt-8 overflow-hidden rounded-3xl border border-black/10 bg-[#141417] text-white shadow-[0_32px_90px_-32px_rgba(0,0,0,0.4)]">
          {/* Top Slide Switcher Bar inside Stage */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5 sm:px-7">
            <div className="flex flex-wrap items-center gap-2">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlide(idx)}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    slide === idx
                      ? "bg-white text-black"
                      : "bg-white/[0.06] text-white/70 hover:bg-white/[0.12] hover:text-white"
                  }`}
                >
                  <span>{s.label}</span>
                  {s.tag === "Coming Soon" && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase ${
                        slide === idx ? "bg-rose-600 text-white" : "bg-rose-500/25 text-rose-200"
                      }`}
                    >
                      Soon
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous studio slide"
                className="inline-flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white hover:bg-white/15"
              >
                <ArrowLeft size={14} />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next studio slide"
                className="inline-flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white hover:bg-white/15"
              >
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/* Slide Body */}
          <div className="p-6 sm:p-9 lg:p-10">
            {slide === 0 && (
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[0.42fr_0.58fr]">
                <div>
                  <span className="inline-flex items-center rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-200">
                    Live Tool · Website Inspector
                  </span>
                  <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white">
                    How a live scan works
                  </h3>
                  <ol className="mt-5 space-y-2.5">
                    {SCAN_STEPS.map((st, idx) => {
                      const active = scanStep === idx;
                      return (
                        <li key={st.title}>
                          <button
                            type="button"
                            onClick={() => setScanStep(idx)}
                            className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
                              active
                                ? "border-white/25 bg-white/[0.08] text-white"
                                : "border-white/8 bg-transparent text-white/55 hover:border-white/15 hover:text-white/85"
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                                active ? "bg-white text-black" : "border border-white/30 text-white"
                              }`}
                            >
                              {idx + 1}
                            </span>
                            <span>
                              <span className="block text-sm font-semibold">{st.title}</span>
                              <span className="mt-0.5 block text-xs text-white/65">{st.body}</span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                {/* Live Interactive Mock Browser Stage */}
                <div className="overflow-hidden rounded-2xl border border-white/15 bg-white text-black shadow-2xl">
                  <div className="flex items-center justify-between border-b border-black/10 bg-[#f7f6f3] px-4 py-2 text-[11px]">
                    <span className="font-mono text-graphite">emberandoak.example</span>
                    <span className="rounded-full bg-black px-2.5 py-0.5 text-[10px] font-medium text-white">
                      {SCAN_STEPS[scanStep].badge}
                    </span>
                  </div>

                  <div className="@container relative aspect-[16/10] w-full bg-[#F4EBDD]">
                    {scanStep === 0 && (
                      <div className="flex h-full flex-col items-center justify-center bg-[#f4f2ee] px-6 text-center">
                        <div className="flex w-full max-w-sm items-center justify-between rounded-xl border border-black bg-white px-3 py-2 shadow-sm">
                          <span className="flex items-center gap-2 text-xs font-medium text-black">
                            <Globe size={14} className="text-graphite" />
                            https://emberandoak.example
                          </span>
                          <span className="rounded-lg bg-black px-3 py-1 text-[11px] font-semibold text-white">
                            Inspect
                          </span>
                        </div>
                        <p className="mt-3 text-xs text-graphite">Launching Chromium at 1440×900 · measuring DOM styles</p>
                      </div>
                    )}

                    {scanStep === 1 && (
                      <div className="relative h-full w-full p-[6%] text-[#2B2B2B]" style={{ fontFamily: "Georgia, serif" }}>
                        <div className="flex items-center justify-between text-xs" style={{ fontFamily: "Arial, sans-serif" }}>
                          <span className="font-bold text-[#1F3D2B]">Ember &amp; Oak</span>
                          <span className="rounded-full bg-[#1F3D2B] px-3 py-1 text-[10px] text-[#F4EBDD]">Shop</span>
                        </div>
                        <div className="mt-5 grid grid-cols-[1.2fr_1fr] gap-4">
                          <div>
                            <p className="text-[clamp(1.2rem,2.6vw,2rem)] leading-tight text-[#1F3D2B]">
                              Roasted in small batches.
                            </p>
                            <p className="mt-2 text-[11px] opacity-75" style={{ fontFamily: "Arial, sans-serif" }}>
                              Single-origin coffee shipped within 48h.
                            </p>
                            <span className="mt-3 inline-block rounded-full bg-[#E4572E] px-3 py-1 text-[10px] text-white">
                              Subscribe
                            </span>
                          </div>
                          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#1F3D2B]">
                            <div className="absolute -bottom-3 -right-3 size-16 rounded-full bg-[#E4572E]" />
                          </div>
                        </div>
                        {/* Callout overlays */}
                        {DEMO_BOXES.map((b) => (
                          <div
                            key={b.label + b.top}
                            className="pointer-events-none absolute"
                            style={{ left: `${b.left}%`, top: `${b.top}%`, width: `${b.w}%`, height: `${b.h}%` }}
                          >
                            {b.kind === "color" ? (
                              <div className="h-full w-full border border-dashed border-white/80">
                                <span className="absolute right-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-black/85 px-2 py-0.5 text-[9px] text-white">
                                  <span className="size-2 rounded-full" style={{ background: b.color }} />
                                  {b.label}
                                </span>
                              </div>
                            ) : (
                              <div className="h-full w-full border border-black/85">
                                <span className="absolute -top-4 left-0 bg-black px-1.5 py-0.5 text-[9px] font-medium text-white">
                                  {b.label} · {b.detail}
                                </span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {scanStep === 2 && (
                      <div className="grid h-full grid-cols-1 gap-3 bg-white p-4 sm:grid-cols-2 sm:p-5">
                        <div className="flex flex-col justify-between rounded-xl border border-black/15 p-3.5">
                          <div>
                            <p className="text-[11px] text-graphite">Fonts detected</p>
                            <p className="mt-1 text-xl font-semibold" style={{ fontFamily: "Georgia, serif" }}>
                              Georgia
                            </p>
                            <p className="text-sm text-graphite" style={{ fontFamily: "Arial, sans-serif" }}>
                              Arial
                            </p>
                          </div>
                          <div>
                            <p className="mb-1.5 text-[11px] text-graphite">Palette shares</p>
                            <div className="flex h-5 overflow-hidden rounded border border-black/15">
                              <span className="flex-[46] bg-[#F4EBDD]" />
                              <span className="flex-[27] bg-[#1F3D2B]" />
                              <span className="flex-[11] bg-[#E4572E]" />
                              <span className="flex-[16] bg-[#2B2B2B]" />
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col justify-between rounded-xl bg-[#111113] p-3.5 text-white">
                          <div>
                            <div className="flex items-center justify-between text-[11px] text-white/60">
                              <span>Brand Kit ZIP</span>
                              <FolderArchive size={14} />
                            </div>
                            <p className="mt-1.5 text-sm font-semibold">emberandoak-kit.zip</p>
                            <ul className="mt-2.5 space-y-1 text-[11px] text-white/75">
                              <li className="flex items-center gap-1.5">
                                <Check size={11} /> palette.css &amp; @theme
                              </li>
                              <li className="flex items-center gap-1.5">
                                <Check size={11} /> typography.css &amp; fonts.json
                              </li>
                              <li className="flex items-center gap-1.5">
                                <Check size={11} /> logos/ &amp; svg/ vectors
                              </li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {slide === 1 && (
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[0.42fr_0.58fr]">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/35 bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rose-200">
                    <Sparkles size={10} /> Coming Soon · Preview
                  </span>
                  <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white">
                    Color Extractor from Image
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/70">
                    Our next major tool brings HueFont&apos;s perceptual quantizer directly to images. Upload photography, packaging, or UI screenshots to extract proportional swatches and CSS tokens.
                  </p>

                  <div className="mt-5 space-y-2">
                    {IMAGE_PRESETS.map((preset, idx) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => setImagePreset(idx)}
                        className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                          imagePreset === idx
                            ? "border-white/30 bg-white/[0.1] text-white"
                            : "border-white/10 bg-transparent text-white/60 hover:border-white/20 hover:text-white"
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold">{preset.name}</p>
                          <p className="text-xs text-white/60">{preset.desc}</p>
                        </div>
                        <ImageIcon size={15} className="shrink-0 opacity-70" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Interactive Palette Extractor Stage */}
                <div className="rounded-2xl border border-white/15 bg-[#0b0b0e] p-5">
                  <div
                    className="flex h-48 flex-col justify-between rounded-xl border border-white/15 p-4 sm:h-56"
                    style={{ background: IMAGE_PRESETS[imagePreset].gradient }}
                  >
                    <span className="w-fit rounded-full bg-black/55 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                      Sample artwork · {IMAGE_PRESETS[imagePreset].name}
                    </span>
                    <div className="flex h-3 overflow-hidden rounded-full border border-white/30 shadow">
                      {IMAGE_PRESETS[imagePreset].colors.map((c) => (
                        <span key={c.hex} style={{ background: c.hex, width: `${c.share}%` }} />
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {IMAGE_PRESETS[imagePreset].colors.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => copyHex(c.hex)}
                        className="group flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-left transition-colors hover:border-white/25 hover:bg-white/[0.08]"
                      >
                        <div className="h-9 w-full rounded-lg border border-white/15" style={{ background: c.hex }} />
                        <div className="mt-2 flex items-center justify-between">
                          <span className="numeric font-mono text-xs font-semibold text-white">
                            {copiedHex === c.hex ? "Copied!" : c.hex}
                          </span>
                          <Copy size={11} className="text-white/45 group-hover:text-white" />
                        </div>
                        <span className="numeric text-[10px] text-white/55">
                          {c.name} · {c.share}%
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {slide === 2 && (
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[0.42fr_0.58fr]">
                <div>
                  <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/85">
                    Developer Ready Exports
                  </span>
                  <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white">
                    Copy tokens or download the full ZIP kit
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/70">
                    Every scan exports clean variables keeping the site&apos;s own token names, alongside structured JSON and organized SVG/logo folders.
                  </p>
                  <ul className="mt-5 grid grid-cols-2 gap-2 text-xs text-white/80">
                    {["palette.css", "palette.tailwind.css", "palette.json", "typography.css", "fonts.json", "logos/ & svg/"].map(
                      (f) => (
                        <li key={f} className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 font-mono">
                          {f}
                        </li>
                      ),
                    )}
                  </ul>
                </div>

                <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0b0b0e]">
                  <div className="flex flex-wrap gap-1 border-b border-white/10 p-2">
                    {(["css", "tailwind", "json"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setExportTab(t)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                          exportTab === t ? "bg-white text-black" : "text-white/65 hover:text-white"
                        }`}
                      >
                        {t === "css" ? "CSS variables" : t === "tailwind" ? "Tailwind @theme" : "JSON tokens"}
                      </button>
                    ))}
                  </div>
                  <pre className="min-h-[13.5rem] overflow-x-auto p-5 font-mono text-xs leading-relaxed text-white/90 sm:text-sm">
                    <code>{CODE_EXPORTS[exportTab]}</code>
                  </pre>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Dots Indicator (mirroring reference image) */}
          <div className="flex items-center justify-center gap-2 border-t border-white/10 py-3.5">
            {SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Go to ${s.label}`}
                onClick={() => setSlide(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  slide === idx ? "w-6 bg-white" : "w-1.5 bg-white/30 hover:bg-white/55"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
