"use client";

import {
  ChevronLeft,
  ChevronRight,
  Contrast,
  FileCode2,
  FolderArchive,
  Globe,
  Image as ImageIcon,
  Layers,
  Ruler,
  Sparkles,
  Type,
} from "lucide-react";
import { useRef, useState } from "react";

type ToolCategory = "all" | "live" | "soon" | "exports";

interface ToolCard {
  id: string;
  name: string;
  status: "Live" | "Coming Soon" | "Planned";
  category: ("live" | "soon" | "exports")[];
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  iconBg: string;
}

const TOOLS: ToolCard[] = [
  {
    id: "website-inspector",
    name: "Website Brand Inspector",
    status: "Live",
    category: ["live"],
    description: "Render any public URL in real Chromium to capture fonts, colors, type hierarchy, and assets.",
    icon: Globe,
    iconBg: "bg-sky-50 text-sky-600 border-sky-200/70",
  },
  {
    id: "color-extractor-image",
    name: "Color Extractor from Image",
    status: "Coming Soon",
    category: ["soon", "exports"],
    description: "Drop PNG, JPG, WebP, or SVG files to extract dominant hues, pixel coverage, and CSS tokens.",
    icon: ImageIcon,
    iconBg: "bg-rose-50 text-rose-600 border-rose-200/70",
  },
  {
    id: "font-detector",
    name: "Font & Weight Detector",
    status: "Live",
    category: ["live"],
    description: "Identify Google Fonts, Adobe Fonts, and custom web fonts along with every weight in use.",
    icon: Type,
    iconBg: "bg-indigo-50 text-indigo-600 border-indigo-200/70",
  },
  {
    id: "type-scale",
    name: "Type Scale Analyzer",
    status: "Live",
    category: ["live"],
    description: "Measure exact H1–H6, body, link, and button font sizes, line heights, and tracking.",
    icon: Ruler,
    iconBg: "bg-emerald-50 text-emerald-600 border-emerald-200/70",
  },
  {
    id: "brand-kit-zip",
    name: "Brand Kit ZIP Exporter",
    status: "Live",
    category: ["live", "exports"],
    description: "Download palette.css, Tailwind @theme, JSON specs, logos, favicons, and SVGs in one ZIP.",
    icon: FolderArchive,
    iconBg: "bg-amber-50 text-amber-700 border-amber-200/70",
  },
  {
    id: "contrast-auditor",
    name: "Contrast & WCAG Auditor",
    status: "Planned",
    category: ["soon"],
    description: "Automatically test AA/AAA contrast ratios across every extracted foreground and surface pair.",
    icon: Contrast,
    iconBg: "bg-violet-50 text-violet-600 border-violet-200/70",
  },
  {
    id: "font-pairing",
    name: "Font Pairing Explorer",
    status: "Planned",
    category: ["soon"],
    description: "Discover balanced display and body pairings inspired by scanned sites and color moods.",
    icon: Sparkles,
    iconBg: "bg-fuchsia-50 text-fuchsia-600 border-fuchsia-200/70",
  },
  {
    id: "code-tokens",
    name: "CSS & Tailwind Token Studio",
    status: "Live",
    category: ["live", "exports"],
    description: "Copy :root custom properties, Tailwind v4 @theme tokens, and clean JSON directly into code.",
    icon: FileCode2,
    iconBg: "bg-cyan-50 text-cyan-700 border-cyan-200/70",
  },
  {
    id: "figma-sync",
    name: "Figma Variable Sync",
    status: "Planned",
    category: ["soon", "exports"],
    description: "Send extracted palettes and typography scales straight into Figma Variables collections.",
    icon: Layers,
    iconBg: "bg-slate-100 text-slate-700 border-slate-200",
  },
];

const FILTERS: { id: ToolCategory; label: string }[] = [
  { id: "all", label: "All Tools" },
  { id: "live", label: "Live Now" },
  { id: "soon", label: "Coming Soon" },
  { id: "exports", label: "Exports" },
];

export function ToolsRoadmap() {
  const [filter, setFilter] = useState<ToolCategory>("all");
  const trackRef = useRef<HTMLDivElement>(null);

  const visibleTools =
    filter === "all" ? TOOLS : TOOLS.filter((tool) => tool.category.includes(filter));

  const scrollTrack = (dir: -1 | 1) => {
    trackRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  return (
    <section id="tools" className="scroll-mt-20 bg-studio pb-20 text-black sm:pb-24 lg:pb-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <h2 className="display text-[clamp(1.85rem,3.8vw,2.9rem)] leading-[1.06] text-black">
          Tools built for every step
        </h2>
        <p className="mt-2.5 max-w-[56ch] text-sm text-graphite sm:text-base">
          Start with live site inspection today—more specialized tools are actively on the way, starting with{" "}
          <span className="font-semibold text-black">Color Extractor from Image</span>.
        </p>

        {/* Filter Pills + Arrow Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-black/10 bg-white p-1">
            {FILTERS.map((f) => {
              const active = f.id === filter;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-[13px] ${
                    active ? "bg-[#111113] text-white" : "text-graphite hover:text-black"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollTrack(-1)}
              aria-label="Scroll tools left"
              className="inline-flex size-9 items-center justify-center rounded-full border border-black/12 bg-white text-black transition-colors hover:bg-black hover:text-white"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(1)}
              aria-label="Scroll tools right"
              className="inline-flex size-9 items-center justify-center rounded-full border border-black/12 bg-white text-black transition-colors hover:bg-black hover:text-white"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Horizontal Scrollable Cards */}
        <div
          ref={trackRef}
          className="no-scrollbar mt-6 flex gap-3.5 overflow-x-auto pb-2"
        >
          {visibleTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <article
                key={tool.id}
                className={`flex min-w-[235px] max-w-[260px] shrink-0 flex-col justify-between rounded-2xl border bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-md ${
                  tool.id === "color-extractor-image"
                    ? "border-rose-300/80 ring-1 ring-rose-200/70"
                    : "border-black/8"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-flex size-9 items-center justify-center rounded-xl border ${tool.iconBg}`}>
                      <Icon size={17} />
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                        tool.status === "Live"
                          ? "bg-emerald-50 text-emerald-700"
                          : tool.status === "Coming Soon"
                            ? "bg-rose-100 text-rose-800"
                            : "bg-black/[0.06] text-graphite"
                      }`}
                    >
                      {tool.status}
                    </span>
                  </div>

                  <h3 className="mt-4 text-[0.98rem] font-semibold tracking-tight text-black">
                    {tool.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-graphite">
                    {tool.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
