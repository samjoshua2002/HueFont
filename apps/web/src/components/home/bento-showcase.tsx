"use client";

import { ArrowUpRight, CheckCircle2, FileCode2, FolderArchive, Globe, Image as ImageIcon } from "lucide-react";
import Link from "next/link";
import { handleHashLinkClick } from "@/lib/smooth-scroll";

export function BentoShowcase() {
  return (
    <section id="exports" className="scroll-mt-20 bg-studio px-5 pb-20 text-black sm:px-8 sm:pb-24 lg:px-12 lg:pb-28">
      <div className="mx-auto max-w-[1320px]">
        {/* Header Row */}
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <h2 className="display text-[clamp(2rem,4.4vw,3.35rem)] leading-[1.03] text-black">
              Inspect deeper.
              <br />
              Build systems faster.
            </h2>
            <p className="mt-3 max-w-[52ch] text-sm text-graphite sm:text-base">
              Capture every font, computed color share, and export token—with image color extraction joining the toolkit next.
            </p>
          </div>
          <Link
            href="/#inspect"
            onClick={(e) => handleHashLinkClick(e, "/#inspect")}
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[#111113] px-5 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 sm:text-sm"
          >
            Inspect a website
            <ArrowUpRight size={15} aria-hidden />
          </Link>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left Tall Card */}
          <article className="flex flex-col justify-between rounded-2xl border border-black/8 bg-[#eae8e3] p-6 sm:p-7 lg:col-span-5">
            <div>
              <h3 className="text-xl font-semibold tracking-tight text-black">Complete visual language</h3>
              <p className="mt-2 max-w-[38ch] text-sm leading-relaxed text-graphite">
                One scan captures rendered typefaces, active weights, hierarchical sizes, palette coverage, and brand SVGs.
              </p>
            </div>

            <div className="mt-6 rounded-2xl border border-black/8 bg-white/85 p-3.5 shadow-sm">
              <div className="flex flex-wrap items-center gap-1.5 pb-3">
                {["All", "Fonts", "Colors", "Assets"].map((chip, idx) => (
                  <span
                    key={chip}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      idx === 0 ? "bg-[#111113] text-white" : "bg-black/[0.05] text-graphite"
                    }`}
                  >
                    {chip}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex aspect-square flex-col justify-between rounded-xl bg-gradient-to-br from-[#2d132c] to-[#801336] p-3.5 text-white">
                  <span className="text-[10px] uppercase tracking-wider text-white/70">Typeface</span>
                  <div>
                    <p className="text-3xl font-extrabold leading-none">Aa</p>
                    <p className="mt-1 text-xs text-white/80">Plus Jakarta 400–800</p>
                  </div>
                </div>

                <div className="flex aspect-square flex-col justify-between rounded-xl bg-[#13293d] p-3.5 text-white">
                  <span className="text-[10px] uppercase tracking-wider text-white/70">Palette</span>
                  <div className="space-y-1.5">
                    <div className="flex h-5 overflow-hidden rounded">
                      <span className="flex-[4] bg-[#F4EBDD]" />
                      <span className="flex-[3] bg-[#1F3D2B]" />
                      <span className="flex-[2] bg-[#E4572E]" />
                    </div>
                    <p className="numeric text-[11px] text-white/80">6 area-ranked hues</p>
                  </div>
                </div>

                <div className="flex aspect-[4/3] flex-col justify-between rounded-xl bg-[#18181b] p-3.5 text-white">
                  <span className="text-[10px] uppercase tracking-wider text-white/60">Scale</span>
                  <p className="numeric text-xs font-medium text-white/90">H1 56px · Body 16px</p>
                </div>

                <div className="flex aspect-[4/3] flex-col justify-between rounded-xl bg-[#412054] p-3.5 text-white">
                  <span className="text-[10px] uppercase tracking-wider text-white/70">Vectors</span>
                  <p className="text-xs font-medium text-white/90">Logos &amp; SVG Kit</p>
                </div>
              </div>
            </div>
          </article>

          {/* Right 7-Column Stack */}
          <div className="flex flex-col gap-4 lg:col-span-7">
            {/* Top Wide Dark Card */}
            <article className="relative overflow-hidden rounded-2xl bg-[#0d0e12] p-6 text-white sm:p-7">
              <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[1.05fr_0.95fr]">
                <div>
                  <h3 className="text-xl font-semibold tracking-tight text-white">
                    From live site to production code tokens
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/65">
                    Preserves the site&apos;s own CSS custom property names and generates clean `:root`, Tailwind v4 `@theme`, JSON, and ZIP archives.
                  </p>
                </div>

                {/* Connected Node Diagram */}
                <div className="relative flex flex-col gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs">
                    <span className="flex items-center gap-2 font-medium text-white">
                      <Globe size={13} className="text-sky-400" aria-hidden />
                      linear.app
                    </span>
                    <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] text-sky-300">URL</span>
                  </div>

                  <div className="mx-auto h-3 w-px bg-gradient-to-b from-sky-400/70 to-rose-400/70" aria-hidden />

                  <div className="flex items-center justify-between gap-2 rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs">
                    <span className="flex items-center gap-2 font-medium text-white">
                      <FileCode2 size={13} className="text-rose-400" aria-hidden />
                      palette.tailwind.css
                    </span>
                    <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] text-rose-200">@theme</span>
                  </div>

                  <div className="mx-auto h-3 w-px bg-gradient-to-b from-rose-400/70 to-emerald-400/70" aria-hidden />

                  <div className="flex items-center justify-between gap-2 rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs">
                    <span className="flex items-center gap-2 font-medium text-white">
                      <FolderArchive size={13} className="text-emerald-400" aria-hidden />
                      brand-kit.zip
                    </span>
                    <CheckCircle2 size={13} className="text-emerald-400" aria-hidden />
                  </div>
                </div>
              </div>
            </article>

            {/* Bottom 2-Card Split */}
            <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Deep Burgundy Card — Color Extractor from Image */}
              <article className="flex flex-col justify-between overflow-hidden rounded-2xl bg-[#430b14] p-6 text-white">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-300/30 bg-rose-400/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rose-100">
                    Coming Soon
                  </span>
                  <h3 className="mt-3 text-lg font-semibold tracking-tight text-white">
                    Color Extractor from Image
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/75 sm:text-sm">
                    Soon: upload any photo or graphic to extract dominant hues, pixel weights, and ready-to-copy palettes.
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  <div
                    className="flex h-24 items-end rounded-xl border border-white/15 p-2.5"
                    style={{
                      background: "linear-gradient(135deg, #2193b0 0%, #6dd5ed 45%, #cc2b5e 100%)",
                    }}
                  >
                    <span className="inline-flex items-center gap-1 rounded-md bg-black/55 px-2 py-0.5 text-[10px] text-white backdrop-blur-sm">
                      <ImageIcon size={10} aria-hidden />
                      photo.jpg
                    </span>
                  </div>
                  <div className="flex h-24 flex-col justify-between rounded-xl border border-white/15 bg-black/35 p-2.5">
                    <div className="grid grid-cols-2 gap-1.5">
                      {["#2193B0", "#6DD5ED", "#CC2B5E", "#1B1116"].map((hex) => (
                        <div key={hex} className="flex items-center gap-1 text-[9px] text-white/85">
                          <span className="size-2.5 shrink-0 rounded-sm" style={{ background: hex }} />
                          <span className="numeric font-mono">{hex}</span>
                        </div>
                      ))}
                    </div>
                    <span className="text-[10px] text-rose-200/85">Auto palette pull</span>
                  </div>
                </div>
              </article>

              {/* Deep Ocean Teal Card — Computed Accuracy */}
              <article className="flex flex-col justify-between overflow-hidden rounded-2xl bg-[#0e4866] p-6 text-white">
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-white">
                    Computed, never guessed
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/75 sm:text-sm">
                    Reads the exact rendered DOM styles and surface areas—so 1px borders never outrank primary colors.
                  </p>
                </div>

                <div className="mt-5 rounded-xl border border-white/20 bg-black/30 p-3.5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2 text-[11px]">
                    <span className="rounded bg-white px-1.5 py-0.5 font-semibold text-black">H1</span>
                    <span className="numeric text-white/85">Plus Jakarta · 56px · 800</span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1.5">
                      <span className="size-3 rounded-full border border-white/60 bg-[#0e4866]" />
                      <span className="numeric font-mono text-white">#0E4866</span>
                    </span>
                    <span className="numeric rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-white">
                      44% coverage
                    </span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
