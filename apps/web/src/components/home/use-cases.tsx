"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { handleHashLinkClick } from "@/lib/smooth-scroll";

const TOP_CASES = [
  {
    title: "Brand & Identity",
    body: "Benchmark live websites for typeface pairings, dominant color ratios, and crisp vector marks.",
    bg: "radial-gradient(120% 100% at 80% 20%, rgba(164, 46, 75, 0.72) 0%, rgba(28, 12, 18, 0.96) 72%)",
    graphic: (
      <div className="flex items-center gap-2.5 self-end opacity-90">
        {["#F4EBDD", "#D95D39", "#541328", "#18181B"].map((c, idx) => (
          <div
            key={c}
            className="h-24 w-10 rounded-xl border border-white/20 shadow-lg transition-transform duration-300 group-hover:-translate-y-1.5"
            style={{ background: c, transform: `rotate(${(idx - 1.5) * 4}deg)` }}
          />
        ))}
      </div>
    ),
  },
  {
    title: "Frontend & Systems",
    body: "Pull computed :root CSS variables, Tailwind v4 @theme blocks, and JSON tokens straight into code.",
    bg: "radial-gradient(120% 100% at 50% 15%, rgba(22, 92, 114, 0.78) 0%, rgba(10, 22, 30, 0.97) 75%)",
    graphic: (
      <div className="w-full max-w-[15rem] self-center rounded-xl border border-white/15 bg-black/50 p-3.5 font-mono text-[11px] text-white/85 shadow-xl backdrop-blur-sm transition-transform duration-300 group-hover:scale-[1.03]">
        <p className="text-sky-300">@theme &#123;</p>
        <p className="pl-3 text-white/80">--color-ink: #111113;</p>
        <p className="pl-3 text-white/80">--color-accent: #38BDF8;</p>
        <p className="text-sky-300">&#125;</p>
      </div>
    ),
  },
  {
    title: "Editorial Typography",
    body: "Inspect rendered font families, active weights, line heights, and optical letter spacing.",
    bg: "radial-gradient(120% 100% at 30% 20%, rgba(30, 96, 76, 0.78) 0%, rgba(12, 22, 18, 0.97) 75%)",
    graphic: (
      <div className="flex w-full items-baseline justify-between self-center px-2 text-white/90 transition-transform duration-300 group-hover:-translate-y-1">
        <span className="text-[4.5rem] font-extrabold leading-none tracking-tighter">Aa</span>
        <div className="text-right font-mono text-[11px] text-white/70">
          <p>H1 · 56px</p>
          <p>800 · -0.025em</p>
        </div>
      </div>
    ),
  },
];

export function UseCases() {
  return (
    <section className="bg-studio pb-20 text-black sm:pb-24 lg:pb-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        {/* Split Header */}
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <h2 className="display max-w-[24ch] text-[clamp(1.85rem,3.8vw,2.9rem)] leading-[1.06] text-black">
              From quick inspiration to production code
            </h2>
            <p className="mt-3 max-w-[54ch] text-sm text-graphite sm:text-base">
              Built for product teams, brand designers, and creative developers working across websites today and visual imagery next.
            </p>
          </div>
          <Link
            href="/#inspect"
            onClick={(e) => handleHashLinkClick(e, "/#inspect")}
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[#111113] px-5 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 sm:text-sm"
          >
            Start a scan
            <ArrowUpRight size={15} aria-hidden />
          </Link>
        </div>

        {/* 3 + 1 Bento Cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {TOP_CASES.map((item) => (
            <article
              key={item.title}
              className="group relative flex min-h-[20rem] flex-col justify-between overflow-hidden rounded-2xl border border-black/10 p-6 text-white sm:min-h-[22rem]"
              style={{ background: item.bg }}
            >
              <div className="flex flex-1 items-center justify-center py-4">{item.graphic}</div>
              <div>
                <h3 className="text-lg font-semibold tracking-tight text-white">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-white/75 sm:text-sm">{item.body}</p>
              </div>
            </article>
          ))}

          {/* Wide Bottom Card highlighting Color Extractor from Image */}
          <article
            className="group relative flex min-h-[16.5rem] flex-col justify-between overflow-hidden rounded-2xl border border-black/10 p-6 text-white sm:p-8 md:col-span-3 md:flex-row md:items-end md:gap-10"
            style={{
              background:
                "radial-gradient(100% 140% at 65% 15%, rgba(114, 134, 152, 0.55) 0%, rgba(28, 34, 42, 0.92) 52%, rgba(14, 16, 20, 0.98) 100%)",
            }}
          >
            <div className="max-w-[34rem]">
              <span className="inline-flex items-center rounded-full border border-rose-300/35 bg-rose-400/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rose-100">
                Coming Soon · Future Tool
              </span>
              <h3 className="mt-3 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                Color Extractor from Image &amp; Visual Moodboards
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-white/75 sm:text-sm">
                Soon you won&apos;t just scan live URLs—you&apos;ll drop product shots, editorial photography, and UI screenshots directly into HueFont to extract proportional palettes and CSS tokens in seconds.
              </p>
            </div>

            <div className="mt-6 flex shrink-0 items-center gap-2 md:mt-0">
              {["#31485A", "#6F8CA2", "#D7A27E", "#8A3B48", "#181C24"].map((hex) => (
                <div
                  key={hex}
                  className="flex h-20 w-12 flex-col justify-end rounded-xl border border-white/20 p-1.5 shadow-lg transition-transform duration-300 group-hover:-translate-y-1 sm:w-14"
                  style={{ background: hex }}
                >
                  <span className="numeric font-mono text-[9px] font-medium text-white drop-shadow">{hex}</span>
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
