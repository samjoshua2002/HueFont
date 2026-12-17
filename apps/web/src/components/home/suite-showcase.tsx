"use client";

import {
  ArrowUpRight,
  Check,
  Code2,
  FolderArchive,
  Globe,
  Image as ImageIcon,
  Layers,
  Palette,
  Ruler,
  Sparkles,
  Type,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { handleHashLinkClick } from "@/lib/smooth-scroll";

type TabId = "inspector" | "image-colors" | "type-scale" | "assets" | "exports";

interface TabDef {
  id: TabId;
  label: string;
  soon?: boolean;
  badge: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  bullets: { icon: React.ComponentType<{ size?: number; className?: string }>; title: string; body: string }[];
  backdrop: string;
}

const TABS: TabDef[] = [
  {
    id: "inspector",
    label: "Website Inspector",
    badge: "Live Tool",
    title: "Real browser inspection",
    description:
      "Open any public site in headless Chromium to capture the exact fonts, colors, type scale, and assets rendered on screen.",
    ctaLabel: "Inspect a website",
    ctaHref: "/#inspect",
    bullets: [
      {
        icon: Globe,
        title: "Computed styles, not guesses",
        body: "Measures every visible DOM node instead of scanning dead CSS declarations.",
      },
      {
        icon: Palette,
        title: "Area-weighted color palette",
        body: "Ranks colors by screen coverage and preserves original CSS variable names.",
      },
      {
        icon: FolderArchive,
        title: "One-click brand kit ZIP",
        body: "Bundle CSS, Tailwind, JSON tokens, logos, favicons, and SVGs together.",
      },
    ],
    backdrop: "linear-gradient(135deg, rgba(145,56,92,0.75) 0%, rgba(78,34,69,0.75) 55%, rgba(28,24,28,0.95) 100%)",
  },
  {
    id: "image-colors",
    label: "Image Color Extractor",
    soon: true,
    badge: "Coming Soon · Next Release",
    title: "Color Extractor from Image",
    description:
      "Soon you can drop any photo, artwork, or screenshot into HueFont to pull balanced color palettes, pixel shares, and shade ramps.",
    ctaLabel: "See roadmap details",
    ctaHref: "/#tools",
    bullets: [
      {
        icon: ImageIcon,
        title: "PNG, JPG, WebP & SVG support",
        body: "Client-fast median-cut quantization built on HueFont's existing color core.",
      },
      {
        icon: Sparkles,
        title: "Dominant & accent detection",
        body: "Automatically separates background washes from vivid focal accents.",
      },
      {
        icon: Code2,
        title: "Instant CSS & Tailwind tokens",
        body: "Copy extracted swatches straight as HEX, OKLCH, :root vars, or @theme.",
      },
    ],
    backdrop: "linear-gradient(135deg, rgba(176,68,54,0.8) 0%, rgba(102,30,52,0.82) 55%, rgba(24,18,22,0.96) 100%)",
  },
  {
    id: "type-scale",
    label: "Type Scale",
    badge: "Live Tool",
    title: "Every font weight & step",
    description:
      "Inspect exact font families, foundry sources, rendered weights, line heights, and letter spacing from hero display down to captions.",
    ctaLabel: "Run a type scan",
    ctaHref: "/#inspect",
    bullets: [
      {
        icon: Type,
        title: "Google, Adobe & custom fonts",
        body: "Detects live loaded faces and links directly to free Google Fonts specimens.",
      },
      {
        icon: Ruler,
        title: "Full role hierarchy",
        body: "Captures H1–H6, body copy, navigation links, and button specs.",
      },
      {
        icon: Layers,
        title: "Ready-to-paste typography.css",
        body: "Export clean reusable CSS utility classes straight into your codebase.",
      },
    ],
    backdrop: "linear-gradient(135deg, rgba(28,89,122,0.8) 0%, rgba(20,44,72,0.82) 55%, rgba(20,20,24,0.96) 100%)",
  },
  {
    id: "assets",
    label: "Brand Assets",
    badge: "Live Tool",
    title: "Logos, SVGs & favicons",
    description:
      "Automatically gather crisp vector logos, inline SVGs, apple-touch icons, and Open Graph imagery into tidy downloadable folders.",
    ctaLabel: "Extract site assets",
    ctaHref: "/#inspect",
    bullets: [
      {
        icon: Layers,
        title: "Smart asset categorization",
        body: "Separates logos, favicons, inline SVGs, social cards, and page photos.",
      },
      {
        icon: Check,
        title: "Preview before downloading",
        body: "Inspect transparent assets over a crisp checkerboard booth grid.",
      },
      {
        icon: FolderArchive,
        title: "Organized ZIP archives",
        body: "Download individual marks or pack the entire brand kit in one click.",
      },
    ],
    backdrop: "linear-gradient(135deg, rgba(58,86,74,0.82) 0%, rgba(24,46,42,0.85) 55%, rgba(20,22,22,0.96) 100%)",
  },
  {
    id: "exports",
    label: "Token Exports",
    badge: "Live Tool",
    title: "Production-ready tokens",
    description:
      "Copy CSS variables, Tailwind v4 @theme definitions, JSON specs, and typography stylesheets generated directly from live measurements.",
    ctaLabel: "View export formats",
    ctaHref: "/#exports",
    bullets: [
      {
        icon: Code2,
        title: "Preserves native CSS vars",
        body: "Keeps the site's original custom property names whenever present.",
      },
      {
        icon: Palette,
        title: "Tailwind v4 @theme ready",
        body: "Drop extracted color tokens directly into modern Tailwind stylesheets.",
      },
      {
        icon: FolderArchive,
        title: "Structured JSON reports",
        body: "Machine-readable color shares, font metadata, and scale metrics.",
      },
    ],
    backdrop: "linear-gradient(135deg, rgba(84,64,132,0.8) 0%, rgba(36,28,66,0.85) 55%, rgba(20,18,24,0.96) 100%)",
  },
];

const SAMPLE_IMAGES = [
  {
    name: "Desert Terracotta",
    mood: "Warm editorial",
    gradient: "linear-gradient(135deg, #2D142C 0%, #801336 38%, #C72C41 68%, #EE4540 88%, #F6C28B 100%)",
    swatches: [
      { hex: "#801336", pct: "34%", role: "Primary" },
      { hex: "#2D142C", pct: "26%", role: "Surface" },
      { hex: "#C72C41", pct: "19%", role: "Accent" },
      { hex: "#EE4540", pct: "12%", role: "Highlight" },
      { hex: "#F6C28B", pct: "9%", role: "Sand" },
    ],
  },
  {
    name: "Nordic Pine",
    mood: "Botanical packaging",
    gradient: "linear-gradient(135deg, #132A13 0%, #31572C 40%, #4F772D 68%, #90A955 88%, #ECF39E 100%)",
    swatches: [
      { hex: "#132A13", pct: "38%", role: "Deep Pine" },
      { hex: "#31572C", pct: "25%", role: "Moss" },
      { hex: "#4F772D", pct: "18%", role: "Sage" },
      { hex: "#90A955", pct: "11%", role: "Olive" },
      { hex: "#ECF39E", pct: "8%", role: "Linen" },
    ],
  },
  {
    name: "Midnight Cobalt",
    mood: "Studio lighting",
    gradient: "linear-gradient(135deg, #0B132B 0%, #1C2541 38%, #3A506B 66%, #5BC0BE 88%, #F4F7F5 100%)",
    swatches: [
      { hex: "#0B132B", pct: "41%", role: "Obsidian" },
      { hex: "#1C2541", pct: "24%", role: "Navy" },
      { hex: "#3A506B", pct: "16%", role: "Slate" },
      { hex: "#5BC0BE", pct: "11%", role: "Cyan Glow" },
      { hex: "#F4F7F5", pct: "8%", role: "Paper" },
    ],
  },
];

export function SuiteShowcase() {
  const [activeTab, setActiveTab] = useState<TabId>("inspector");
  const [sampleImageIdx, setSampleImageIdx] = useState(0);
  const current = TABS.find((t) => t.id === activeTab)!;

  return (
    <section id="features" className="scroll-mt-20 bg-studio px-5 py-20 text-black sm:px-8 sm:py-24 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-[1320px]">
        {/* Centered Header */}
        <div className="mx-auto max-w-[44rem] text-center">
          <h2 className="display text-[clamp(2rem,4.4vw,3.5rem)] leading-[1.03] text-black">
            Everything in one workflow
          </h2>
          <p className="mx-auto mt-3.5 max-w-[54ch] text-base text-graphite sm:text-lg">
            Inspect live websites today—and preview upcoming tools like Color Extractor from Image as HueFont expands into a full creative suite.
          </p>
        </div>

        {/* Centered Pill Tab Bar */}
        <div className="mt-8 flex justify-center">
          <div
            role="tablist"
            aria-label="HueFont suite tools"
            className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-full border border-black/10 bg-white p-1.5 shadow-[0_6px_24px_-12px_rgba(0,0,0,0.12)]"
          >
            {TABS.map((t) => {
              const selected = t.id === activeTab;
              return (
                <button
                  key={t.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-all sm:text-sm ${
                    selected
                      ? "bg-[#111113] text-white shadow-sm"
                      : "text-graphite hover:bg-black/[0.04] hover:text-black"
                  }`}
                >
                  <span>{t.label}</span>
                  {t.soon && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                        selected ? "bg-rose-400/25 text-rose-200" : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      Soon
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Split Dark Studio Showcase Card */}
        <div className="mt-8 overflow-hidden rounded-3xl border border-black/10 bg-[#1b1918] text-white shadow-[0_32px_90px_-34px_rgba(0,0,0,0.35)]">
          <div className="grid grid-cols-1 lg:grid-cols-[0.42fr_0.58fr]">
            {/* Left Dark Info Column */}
            <div className="flex flex-col justify-between p-7 sm:p-10">
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                    current.soon
                      ? "border border-rose-400/35 bg-rose-500/15 text-rose-200"
                      : "border border-white/15 bg-white/10 text-white/85"
                  }`}
                >
                  {current.badge}
                </span>

                <h3 className="mt-4 text-2xl font-semibold tracking-tight text-white sm:text-[1.85rem]">
                  {current.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/70 sm:text-[0.95rem]">
                  {current.description}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href={current.ctaHref}
                    onClick={(e) => handleHashLinkClick(e, current.ctaHref)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4.5 py-2 text-xs font-semibold text-black transition-opacity hover:opacity-90 sm:text-sm"
                  >
                    {current.ctaLabel}
                    <ArrowUpRight size={14} aria-hidden />
                  </Link>
                  <Link
                    href="/#how"
                    onClick={(e) => handleHashLinkClick(e, "/#how")}
                    className="text-xs font-medium text-white/65 underline-offset-4 hover:text-white hover:underline sm:text-sm"
                  >
                    Interactive studio ↓
                  </Link>
                </div>
              </div>

              <ul className="mt-10 space-y-4 border-t border-white/10 pt-6">
                {current.bullets.map((b) => {
                  const Icon = b.icon;
                  return (
                    <li key={b.title} className="flex items-start gap-3">
                      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-white/85">
                        <Icon size={14} />
                      </span>
                      <div>
                        <p className="text-sm font-medium text-white">{b.title}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-white/55">{b.body}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Right Atmospheric Visual Preview Stage */}
            <div className="relative flex items-center justify-center p-6 sm:p-10" style={{ background: current.backdrop }}>
              <div className="w-full overflow-hidden rounded-2xl border border-white/15 bg-[#121215]/95 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)] backdrop-blur-md">
                {/* Mock App Window Bar */}
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-[11px] text-white/55">
                  <div className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full bg-white/25" />
                    <span className="size-2 rounded-full bg-white/25" />
                    <span className="size-2 rounded-full bg-white/25" />
                    <span className="ml-2 rounded-md bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] text-white/75">
                      huefont.app/{activeTab}
                    </span>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] font-medium text-white/70">
                    {current.soon ? "Upcoming Preview" : "Live Workspace"}
                  </span>
                </div>

                {/* Tab-Specific Visual Stage */}
                <div className="p-4 sm:p-5">
                  {activeTab === "inspector" && <InspectorStagePreview />}
                  {activeTab === "image-colors" && (
                    <ImageExtractorPreview
                      sampleIdx={sampleImageIdx}
                      onSelectSample={setSampleImageIdx}
                    />
                  )}
                  {activeTab === "type-scale" && <TypeScaleStagePreview />}
                  {activeTab === "assets" && <AssetsStagePreview />}
                  {activeTab === "exports" && <ExportsStagePreview />}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function InspectorStagePreview() {
  const tiles = [
    { label: "Display Font", value: "Instrument Serif", sub: "400, 400 Italic", bg: "#271b24" },
    { label: "Body Font", value: "Plus Jakarta Sans", sub: "400 · 500 · 700", bg: "#1a1f28" },
    { label: "Primary Surface", value: "#F4EBDD", sub: "46% page area", swatch: "#F4EBDD", light: true },
    { label: "Brand Accent", value: "#E4572E", sub: "11% page area", swatch: "#E4572E" },
    { label: "H1 Scale", value: "64px / 1.02", sub: "Tracking -0.025em", bg: "#202226" },
    { label: "SVG Marks", value: "14 vectors", sub: "Ready for ZIP kit", bg: "#261c19" },
  ];

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {tiles.map((t) => (
        <div
          key={t.label}
          className="flex aspect-[4/3] flex-col justify-between rounded-xl border border-white/10 p-3.5"
          style={{
            background: t.swatch ?? t.bg,
            color: t.light ? "#161616" : "#ffffff",
          }}
        >
          <span className={`text-[10px] font-medium uppercase tracking-wider ${t.light ? "text-black/60" : "text-white/55"}`}>
            {t.label}
          </span>
          <div>
            <p className="truncate text-sm font-semibold sm:text-base">{t.value}</p>
            <p className={`mt-0.5 truncate text-[11px] ${t.light ? "text-black/65" : "text-white/60"}`}>{t.sub}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function ImageExtractorPreview({
  sampleIdx,
  onSelectSample,
}: {
  sampleIdx: number;
  onSelectSample: (idx: number) => void;
}) {
  const sample = SAMPLE_IMAGES[sampleIdx];
  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-white/65">Preview upcoming workflow · Click an image sample:</span>
        <div className="flex gap-1.5">
          {SAMPLE_IMAGES.map((img, i) => (
            <button
              key={img.name}
              type="button"
              onClick={() => onSelectSample(i)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                i === sampleIdx ? "bg-white text-black" : "bg-white/10 text-white/75 hover:bg-white/20"
              }`}
            >
              {img.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[0.48fr_0.52fr]">
        {/* Simulated Artwork Frame */}
        <div
          className="relative flex min-h-[11.5rem] flex-col justify-between overflow-hidden rounded-xl border border-white/15 p-3.5"
          style={{ background: sample.gradient }}
        >
          <span className="w-fit rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
            {sample.mood}
          </span>
          <div>
            <p className="text-sm font-semibold text-white drop-shadow">{sample.name}</p>
            <p className="text-[11px] text-white/80">Drop JPG / PNG / WebP · Coming soon</p>
          </div>
        </div>

        {/* Extracted Swatches */}
        <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3">
          <div className="space-y-2">
            {sample.swatches.map((s) => (
              <div key={s.hex} className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="size-4 rounded-md border border-white/20" style={{ background: s.hex }} />
                  <span className="numeric font-mono text-white">{s.hex}</span>
                  <span className="text-[11px] text-white/45">{s.role}</span>
                </div>
                <span className="numeric text-[11px] text-white/65">{s.pct}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex h-2.5 overflow-hidden rounded-full border border-white/15">
            {sample.swatches.map((s) => (
              <span key={s.hex} style={{ background: s.hex, width: s.pct }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function TypeScaleStagePreview() {
  const rows = [
    { role: "H1", font: "Plus Jakarta Sans · 800", size: "56px / 0.96", sample: "Visual clarity" },
    { role: "H2", font: "Plus Jakarta Sans · 700", size: "36px / 1.05", sample: "Measured on screen" },
    { role: "H3", font: "Plus Jakarta Sans · 600", size: "24px / 1.2", sample: "Font family tokens" },
    { role: "Body", font: "Inter · 400", size: "16px / 1.6", sample: "Readable paragraphs & copy" },
  ];
  return (
    <div className="space-y-2">
      {rows.map((r) => (
        <div
          key={r.role}
          className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
        >
          <div className="min-w-0">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-300">{r.role}</span>
            <p className="truncate text-sm font-semibold text-white">{r.sample}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="numeric text-xs font-medium text-white/85">{r.size}</p>
            <p className="text-[10px] text-white/45">{r.font}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function AssetsStagePreview() {
  const items = [
    { name: "brand-wordmark.svg", kind: "Logo · SVG" },
    { name: "app-icon.svg", kind: "Favicon · 32×32" },
    { name: "hero-badge.svg", kind: "Inline SVG" },
    { name: "og-banner.png", kind: "Social · 1200×630" },
    { name: "mark-mono.svg", kind: "Logo · SVG" },
    { name: "arrow-mark.svg", kind: "Icon · 24×24" },
  ];
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {items.map((item, idx) => (
        <div key={item.name} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
          <div className="flex h-16 items-center justify-center rounded-lg border border-white/10 bg-[radial-gradient(#ffffff18_1px,transparent_1px)] [background-size:8px_8px]">
            <span
              className="block bg-white/85"
              style={{
                width: idx % 2 === 0 ? 28 : 22,
                height: idx % 3 === 0 ? 28 : 18,
                borderRadius: idx % 3 === 0 ? "999px" : "6px",
              }}
            />
          </div>
          <p className="mt-2 truncate text-[11px] font-medium text-white">{item.name}</p>
          <p className="text-[10px] text-white/50">{item.kind}</p>
        </div>
      ))}
    </div>
  );
}

function ExportsStagePreview() {
  return (
    <div className="rounded-xl border border-white/10 bg-black/50 p-4 font-mono text-xs leading-relaxed text-white/85">
      <p className="text-white/45">/* palette.tailwind.css — generated by HueFont */</p>
      <p className="mt-1 text-emerald-300">@theme &#123;</p>
      <p className="pl-4">--color-surface: #F4EBDD;</p>
      <p className="pl-4">--color-forest: #1F3D2B;</p>
      <p className="pl-4">--color-accent: #E4572E;</p>
      <p className="pl-4">--color-ink: #2B2B2B;</p>
      <p className="text-emerald-300">&#125;</p>
      <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3 font-sans text-[11px] text-white/60">
        <span className="rounded-md bg-white/10 px-2 py-0.5">palette.css</span>
        <span className="rounded-md bg-white/10 px-2 py-0.5">palette.json</span>
        <span className="rounded-md bg-white/10 px-2 py-0.5">typography.css</span>
        <span className="rounded-md bg-white/10 px-2 py-0.5">brand-kit.zip</span>
      </div>
    </div>
  );
}
