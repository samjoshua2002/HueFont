"use client";

import {
  ArrowUpRight,
  Cpu,
  Eye,
  FolderArchive,
  Globe,
  Lock,
  Palette,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { handleHashLinkClick } from "@/lib/smooth-scroll";

const SCAN_METRICS = [
  { name: "Fonts & Weights", scope: "Google, Adobe, Custom", status: "Active", dot: "bg-emerald-400" },
  { name: "Type Scale Ladder", scope: "H1–H6, Body, Buttons", status: "Active", dot: "bg-sky-400" },
  { name: "Surface Color %", scope: "Area-weighted hues", status: "Active", dot: "bg-amber-400" },
  { name: "Logos & Vectors", scope: "SVG, Icons, OG Media", status: "ZIP Ready", dot: "bg-violet-400" },
];

const PIPELINE = [
  { tool: "Website Brand Inspector", stage: "Live Now", pct: 100, bar: "bg-emerald-400" },
  { tool: "Color Extractor from Image", stage: "Coming Next", pct: 78, bar: "bg-rose-400" },
  { tool: "WCAG Contrast Auditor", stage: "In Design", pct: 44, bar: "bg-sky-400" },
  { tool: "Figma Variable Sync", stage: "Roadmap", pct: 26, bar: "bg-amber-400" },
];

const PILLARS = [
  {
    icon: Eye,
    title: "Real browser rendering",
    body: "Reads computed styles from a real Chromium viewport—never guessed from unparsed CSS files.",
  },
  {
    icon: Palette,
    title: "Surface-weighted color",
    body: "Ranks every color by how much of the page it covers, merging near-identical shades cleanly.",
  },
  {
    icon: Zap,
    title: "No account required",
    body: "Paste a public website address and inspect immediately with zero login walls.",
  },
  {
    icon: Cpu,
    title: "Shared color engine",
    body: "Our median-cut quantizer powers both website thumbnails and the upcoming image color extractor.",
  },
  {
    icon: Lock,
    title: "Ephemeral memory cache",
    body: "Reports stay in memory up to one hour for fast repeat scans, with no personal tracking.",
  },
  {
    icon: FolderArchive,
    title: "Code & ZIP ready",
    body: "Download CSS variables, Tailwind @theme, JSON tokens, and organized vector assets together.",
  },
];

const BOTTOM_NOTES = [
  {
    icon: Globe,
    title: "Public URLs only",
    body: "Built with SSRF protections and safe public-network checks for reliable scanning.",
  },
  {
    icon: ShieldCheck,
    title: "Respects font licensing",
    body: "Identifies font families and links to Google Fonts without redistributing commercial font files.",
  },
  {
    icon: Sparkles,
    title: "Growing creative toolkit",
    body: "Starting with Color Extractor from Image, every new tool fits the same zero-friction workflow.",
  },
];

export function PlatformDark() {
  return (
    <section className="bg-[#111113] px-5 py-20 text-white sm:px-8 sm:py-28 lg:px-12">
      <div className="mx-auto max-w-[1320px]">
        <h2 className="display max-w-[20ch] text-[clamp(2rem,4.2vw,3.3rem)] leading-[1.04] text-white">
          A toolkit built for clarity and future tools
        </h2>

        {/* 2-Column Overview */}
        <div className="mt-10 grid grid-cols-1 gap-8 border-b border-white/10 pb-12 md:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
              Live Website Inspector
            </p>
            <p className="mt-2.5 max-w-[44ch] text-sm leading-relaxed text-white/75 sm:text-base">
              Paste any URL to extract real rendered typography, proportional color palettes, and clean SVG/logo ZIP kits in seconds.
            </p>
            <Link
              href="/#inspect"
              onClick={(e) => handleHashLinkClick(e, "/#inspect")}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black transition-opacity hover:opacity-90 sm:text-sm"
            >
              Inspect a site
              <ArrowUpRight size={14} aria-hidden />
            </Link>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-rose-300/90">
              Upcoming Tools Pipeline
            </p>
            <p className="mt-2.5 max-w-[46ch] text-sm leading-relaxed text-white/75 sm:text-base">
              We&apos;re introducing standalone tools next—beginning with{" "}
              <span className="font-semibold text-white">Color Extractor from Image</span>, followed by contrast auditing and Figma variable syncing.
            </p>
            <Link
              href="/#roadmap"
              onClick={(e) => handleHashLinkClick(e, "/#roadmap")}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-white/10 sm:text-sm"
            >
              View roadmap modules ↓
            </Link>
          </div>
        </div>

        {/* 2 Telemetry / Pipeline Dark Cards */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Left Card: Telemetry Table */}
          <div className="rounded-2xl border border-white/10 bg-[#18181b] p-6">
            <h3 className="text-lg font-semibold text-white">Every visual layer measured</h3>
            <p className="mt-1 text-xs text-white/55 sm:text-sm">
              Computed directly from the live page before exporting your tokens.
            </p>

            <div className="mt-5 overflow-hidden rounded-xl border border-white/8 bg-[#121215]">
              <div className="grid grid-cols-[1.2fr_1.1fr_0.7fr] border-b border-white/8 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-white/45">
                <span>Layer</span>
                <span>Coverage</span>
                <span className="text-right">Status</span>
              </div>
              <ul className="divide-y divide-white/8">
                {SCAN_METRICS.map((m) => (
                  <li key={m.name} className="grid grid-cols-[1.2fr_1.1fr_0.7fr] items-center px-4 py-3 text-xs">
                    <span className="font-medium text-white">{m.name}</span>
                    <span className="text-white/55">{m.scope}</span>
                    <span className="flex items-center justify-end gap-1.5 text-[11px] font-medium text-white/85">
                      <span className={`size-1.5 rounded-full ${m.dot}`} />
                      {m.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Card: Tools Pipeline */}
          <div className="rounded-2xl border border-white/10 bg-[#18181b] p-6">
            <h3 className="text-lg font-semibold text-white">Tool rollout &amp; roadmap</h3>
            <p className="mt-1 text-xs text-white/55 sm:text-sm">
              Expanding from live website scans into image &amp; workflow tools.
            </p>

            <ul className="mt-5 space-y-3.5 rounded-xl border border-white/8 bg-[#121215] p-4">
              {PIPELINE.map((item) => (
                <li key={item.tool}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-white">{item.tool}</span>
                    <span className="text-[11px] text-white/60">{item.stage}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div className={`h-full rounded-full ${item.bar}`} style={{ width: `${item.pct}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 6-Pillar Wide Card */}
        <div className="mt-5 rounded-2xl border border-white/10 bg-[#18181b] p-6 sm:p-8">
          <h3 className="text-lg font-semibold text-white">Engineered for accuracy and speed</h3>
          <p className="mt-1 text-xs text-white/55 sm:text-sm">
            The same core architecture powers both existing inspections and upcoming extraction utilities.
          </p>

          <div className="mt-7 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-white/85">
                    <Icon size={15} />
                  </span>
                  <div>
                    <h4 className="text-sm font-semibold text-white">{p.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-white/60">{p.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom 3-Column Callouts */}
        <div className="mt-10 grid grid-cols-1 gap-6 border-t border-white/10 pt-10 md:grid-cols-3">
          {BOTTOM_NOTES.map((n) => {
            const Icon = n.icon;
            return (
              <div key={n.title} className="flex flex-col gap-2">
                <span className="inline-flex size-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-white">
                  <Icon size={15} />
                </span>
                <h3 className="text-sm font-semibold text-white">{n.title}</h3>
                <p className="text-xs leading-relaxed text-white/60">{n.body}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
