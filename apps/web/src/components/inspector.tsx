"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Annotation, ColorReport, FontReport, ScanMode, ScanReport, ScanStage } from "@huefont/core";
import { downloadZip, hostOf, streamScan } from "@/lib/api";
import { kitFiles } from "@/lib/exports";
import { gsap, prefersReducedMotion, SplitText, useGSAP } from "@/lib/gsap";
import { specimenFamily, useFontFaces } from "@/lib/use-font-faces";
import { SideRays } from "./fx/side-rays";
import { ScanPreview, type PreviewImage } from "./scan-preview";
import { AssetsSection } from "./sections/assets-section";
import { ColorsSection, PaletteRibbon } from "./sections/colors-section";
import { FontsSection } from "./sections/fonts-section";
import { TypeSection } from "./sections/type-section";
import { CtaFooter } from "./site/footer";
import { Nav } from "./site/nav";

interface ScanState {
  /** "ready": finished, held on screen briefly so the measurements can be seen. */
  status: "scanning" | "ready" | "done" | "error";
  annotations?: Annotation[];
  elementCount?: number;
  log: { stage: ScanStage; message: string }[];
  preview?: PreviewImage;
  fonts?: FontReport[];
  colors?: ColorReport[];
  assetCount?: number;
  report?: ScanReport;
  error?: string;
}

const EMPTY_FONTS: FontReport[] = [];

export function Inspector({ url, mode }: { url: string; mode: ScanMode }) {
  const host = hostOf(url);
  const [state, setState] = useState<ScanState>({ status: "scanning", log: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setState({ status: "scanning", log: [] });
    return streamScan(url, mode, (event) => {
      setState((s) => {
        switch (event.type) {
          case "stage":
            return { ...s, log: [...s.log, { stage: event.stage, message: event.message }] };
          case "preview":
            return { ...s, preview: { src: event.image, width: event.width, height: event.height } };
          case "fonts":
            return { ...s, fonts: event.fonts };
          case "colors":
            return { ...s, colors: event.colors };
          case "assets":
            return { ...s, assetCount: event.count };
          case "annotations":
            return { ...s, annotations: event.items, elementCount: event.elementCount };
          case "done":
            return {
              ...s,
              status: event.report.mode === "full" && !prefersReducedMotion() ? "ready" : "done",
              annotations: s.annotations ?? event.report.annotations,
              report: event.report,
              preview: s.preview ?? (event.report.screenshot ? { src: event.report.screenshot, width: 720, height: 0 } : undefined),
            };
          case "error":
            return { ...s, status: "error", error: event.error };
        }
      });
    });
  }, [url, mode, attempt]);

  // Hold the finished scan for a beat, then open the report.
  useEffect(() => {
    if (state.status !== "ready") return;
    const t = setTimeout(() => setState((s) => (s.status === "ready" ? { ...s, status: "done" } : s)), 2600);
    return () => clearTimeout(t);
  }, [state.status]);

  const fonts = state.report?.fonts ?? state.fonts ?? EMPTY_FONTS;
  const families = useFontFaces(fonts);

  return (
    <>
      <Nav>
        <Link
          href="/"
          className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition-colors group-data-[scrolled=true]:bg-black group-data-[scrolled=true]:text-white"
        >
          New scan
        </Link>
      </Nav>
      {state.status === "done" && state.report ? (
        <Results report={state.report} preview={state.preview} families={families} />
      ) : (
        <Scanning
          host={host}
          mode={mode}
          url={url}
          state={state}
          families={families}
          onRetry={() => setAttempt((a) => a + 1)}
          onOpen={() => setState((s) => ({ ...s, status: "done" }))}
        />
      )}
    </>
  );
}

/* ---------------------------------------------------------------------------------- */

function Scanning({
  host,
  url,
  mode,
  state,
  families,
  onRetry,
  onOpen,
}: {
  host: string;
  url: string;
  mode: ScanMode;
  state: ScanState;
  families: Record<string, string>;
  onRetry: () => void;
  onOpen: () => void;
}) {
  const root = useRef<HTMLElement>(null);
  const failed = state.status === "error";
  const ready = state.status === "ready";
  const current = state.log.at(-1);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const split = SplitText.create(".scan-host", { type: "chars", charsClass: "hero-char" });
      gsap.from(split.chars, { "--wdth": 125, "--wght": 200, opacity: 0, yPercent: 40, duration: 1.2, ease: "expo.out", stagger: 0.03 });
      gsap.from(".scan-frame", { y: 40, opacity: 0, duration: 1.2, ease: "expo.out", delay: 0.15 });
      return () => split.revert();
    },
    { scope: root },
  );

  useGSAP(
    () => {
      const items = root.current?.querySelectorAll(".log-item");
      if (prefersReducedMotion() || !items?.length) return;
      gsap.from(items[items.length - 1], { x: -12, opacity: 0, duration: 0.5, ease: "power3.out" });
    },
    { scope: root, dependencies: [state.log.length] },
  );

  useGSAP(
    () => {
      if (prefersReducedMotion() || !state.fonts?.length) return;
      gsap.from(".found-font", { yPercent: 100, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.08 });
    },
    { scope: root, dependencies: [state.fonts] },
  );

  return (
    <main ref={root} className="relative isolate min-h-dvh overflow-hidden bg-black text-white">
      <SideRays intensity={0.75} />
      <div className="relative mx-auto grid max-w-[1500px] gap-12 px-5 pb-20 pt-28 sm:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:px-12 lg:pt-32">
        <ScanPreview
          image={state.preview}
          host={host}
          scanning={!failed && !ready}
          developed={!!state.colors && state.colors.length > 0}
          annotations={state.annotations}
          tone="dark"
          className="scan-frame lg:sticky lg:top-28 lg:self-start"
        />

        <div aria-live="polite" className="min-w-0">
          <p className="text-sm text-white/50">{mode === "full" ? "Full render" : "Quick read"}</p>
          <h1 className="scan-host display mt-2 break-words text-[clamp(3rem,6.5vw,6.2rem)]">{host}</h1>

          {failed ? (
            <div className="mt-10 rounded-2xl border border-white/20 bg-white/[0.04] p-6">
              <h2 className="text-xl font-semibold">The scan didn't finish</h2>
              <p className="mt-2 text-lg text-white/75">{state.error}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" onClick={onRetry} className="rounded-full bg-white px-5 py-3 font-medium text-black">
                  Try again
                </button>
                {mode === "full" && (
                  <Link href={`/inspect?${new URLSearchParams({ url, mode: "quick" })}`} className="rounded-full border border-white/40 px-5 py-3 hover:bg-white/10">
                    Try a quick read
                  </Link>
                )}
                <Link href="/" className="px-3 py-3 underline underline-offset-4 opacity-80 hover:opacity-100">
                  Scan a different site
                </Link>
              </div>
            </div>
          ) : (
            <>
              <ol className="mt-10 space-y-px overflow-hidden rounded-2xl border border-white/15">
                {state.log.length === 0 && <li className="bg-white/[0.04] px-5 py-3.5 text-white/60">Connecting to the HueFont server</li>}
                {state.log.map((entry, i) => {
                  const isCurrent = entry === current;
                  return (
                    <li key={i} className="log-item flex items-center justify-between gap-4 bg-white/[0.04] px-5 py-3.5">
                      <span className={isCurrent ? "text-white" : "text-white/45"}>{entry.message}</span>
                      {isCurrent ? (
                        <span className="relative flex size-2.5" aria-label="Working">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-60" />
                          <span className="relative inline-flex size-2.5 rounded-full bg-white" />
                        </span>
                      ) : (
                        <span className="text-xs text-white/40">Done</span>
                      )}
                    </li>
                  );
                })}
              </ol>

              <Counters
                stats={[
                  { label: "Elements measured", value: state.elementCount },
                  { label: "Fonts", value: state.fonts?.length },
                  { label: "Colours", value: state.colors?.length },
                  { label: "Assets", value: state.assetCount },
                ]}
              />

              {ready && (
                <div className="mt-8 flex items-center justify-between gap-4 rounded-2xl bg-white p-4 pl-5 text-black">
                  <span className="font-medium">Report ready</span>
                  <button type="button" onClick={onOpen} className="rounded-full bg-black px-5 py-2.5 text-sm font-medium text-white">
                    Open report
                  </button>
                </div>
              )}

              {state.fonts && state.fonts.length > 0 && (
                <div className="mt-12">
                  <h2 className="mb-3 text-sm text-white/50">Fonts found</h2>
                  <ul className="space-y-1">
                    {state.fonts.slice(0, 4).map((f) => (
                      <li key={f.name} className="overflow-hidden">
                        <span className="found-font block truncate text-[2.6rem] leading-tight" style={{ fontFamily: specimenFamily(families, f.name) }}>
                          {f.name}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {state.colors && state.colors.length > 0 && (
                <div className="mt-10">
                  <h2 className="mb-3 text-sm text-white/50">Palette found</h2>
                  <PaletteRibbon colors={state.colors} animate className="rounded-xl border-white/20" />
                </div>
              )}

            </>
          )}
        </div>
      </div>
    </main>
  );
}

/* ---------------------------------------------------------------------------------- */

function Results({
  report,
  preview,
  families,
}: {
  report: ScanReport;
  preview?: PreviewImage;
  families: Record<string, string>;
}) {
  const root = useRef<HTMLDivElement>(null);
  const host = hostOf(report.finalUrl);
  const zipName = host.replace(/[^a-z0-9.-]+/gi, "-");
  const [kitBusy, setKitBusy] = useState(false);
  const [kitMessage, setKitMessage] = useState<string | null>(null);
  const seconds = (report.durationMs / 1000).toFixed(1);

  const nav = useMemo(
    () => [
      { href: "#fonts", label: "Fonts", count: report.fonts.length },
      { href: "#type", label: "Type scale", count: report.typography.length },
      { href: "#colours", label: "Colour", count: report.colors.length },
      { href: "#assets", label: "Assets", count: report.assets.length },
    ],
    [report],
  );

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const split = SplitText.create(".result-host", { type: "chars", charsClass: "hero-char" });
      gsap.from(split.chars, { "--wdth": 125, "--wght": 200, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.025 });
      gsap.from(".result-meta", { y: 16, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.08, delay: 0.2 });
      gsap.utils.toArray<HTMLElement>(".result-section").forEach((el) => {
        gsap.from(el, { y: 60, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%" } });
      });
      return () => split.revert();
    },
    { scope: root },
  );

  const downloadKit = async () => {
    setKitBusy(true);
    setKitMessage(null);
    try {
      const folders: Record<string, string> = { logo: "logos", icon: "favicons", svg: "svg", social: "social" };
      await downloadZip({
        name: `${zipName}-brand-kit`,
        files: kitFiles(report),
        // Logos, favicons, SVGs and social images; photos stay optional in the Assets section.
        assets: report.assets.filter((a) => folders[a.type]).slice(0, 120).map((a) => ({ url: a.url, name: a.name, folder: folders[a.type] })),
      });
      setKitMessage("Brand kit downloaded.");
    } catch (err) {
      setKitMessage((err as Error).message);
    } finally {
      setKitBusy(false);
    }
  };

  return (
    <div ref={root}>
      <header className="relative isolate overflow-hidden bg-black text-white">
        <SideRays intensity={0.55} />
        <div className="relative mx-auto max-w-[1500px] px-5 pb-14 pt-32 sm:px-8 lg:px-12">
          <p className="result-meta text-sm text-white/50">
            {report.mode === "full" ? "Full render" : "Quick read"} in {seconds} s
          </p>
          <h1 className="result-host display mt-2 break-words text-[clamp(3.4rem,9vw,9rem)]">{host}</h1>
          {report.title && <p className="result-meta mt-5 max-w-[70ch] text-lg text-white/65">{report.title}</p>}

          <div className="result-meta mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={downloadKit}
              disabled={kitBusy}
              className="semi-condensed rounded-full bg-white px-6 py-3 text-base font-semibold text-black disabled:opacity-60"
            >
              {kitBusy ? "Preparing brand kit…" : "Download brand kit"}
            </button>
            {report.mode === "quick" && (
              <Link href={`/inspect?${new URLSearchParams({ url: report.url, mode: "full" })}`} className="rounded-full border border-white/40 px-5 py-3 hover:bg-white/10">
                Run a full render
              </Link>
            )}
            <a href={report.finalUrl} target="_blank" rel="noreferrer" className="px-3 py-3 underline underline-offset-4 opacity-80 hover:opacity-100">
              Open the site
            </a>
          </div>
          {kitMessage && (
            <p role="status" className="mt-3 text-sm">
              {kitMessage}
            </p>
          )}
          {report.warnings.length > 0 && (
            <ul className="result-meta mt-8 max-w-[80ch] space-y-1 border-l-2 border-white/60 pl-4 text-sm text-white/75">
              {report.warnings.slice(0, 4).map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          )}

          {report.colors.length > 0 && <PaletteRibbon colors={report.colors} animate className="result-meta mt-12 h-20 rounded-2xl border-white/20" />}
        </div>
      </header>

      <main className="bg-booth">
        <div className="mx-auto grid max-w-[1500px] gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:px-12">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            {preview && <ScanPreview image={preview} host={host} scanning={false} developed annotations={report.annotations} />}
            <nav aria-label="Sections" className="mt-6 overflow-hidden rounded-2xl border border-ink bg-sheet">
              <ul>
                {nav.map((n) => (
                  <li key={n.href} className="border-b border-rule last:border-0">
                    <a href={n.href} className="flex items-baseline justify-between px-5 py-3 hover:bg-booth">
                      <span>{n.label}</span>
                      <span className="numeric text-graphite">{n.count}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <div className="min-w-0 space-y-24">
            <div className="result-section">
              <FontsSection fonts={report.fonts} families={families} />
            </div>
            <div className="result-section">
              <TypeSection styles={report.typography} families={families} />
            </div>
            <div className="result-section">
              <ColorsSection colors={report.colors} imagePalette={report.imagePalette} />
            </div>
            <div className="result-section">
              <AssetsSection assets={report.assets} zipName={zipName} />
            </div>
          </div>
        </div>
      </main>
      <CtaFooter showCta={false} />
    </div>
  );
}

/* ---------------------------------------------------------------------------------- */

/** Live tallies that count up as results stream in. */
function Counters({ stats }: { stats: { label: string; value?: number }[] }) {
  const root = useRef<HTMLDListElement>(null);
  const shown = useRef<number[]>(stats.map(() => 0));

  useGSAP(
    () => {
      const nodes = root.current?.querySelectorAll<HTMLElement>("[data-count]");
      nodes?.forEach((node, i) => {
        const target = stats[i].value;
        if (target === undefined) return;
        const obj = { v: shown.current[i] };
        gsap.to(obj, {
          v: target,
          duration: prefersReducedMotion() ? 0 : 1.2,
          ease: "power3.out",
          onUpdate: () => {
            shown.current[i] = obj.v;
            node.textContent = Math.round(obj.v).toLocaleString();
          },
        });
      });
    },
    { scope: root, dependencies: stats.map((s) => s.value ?? -1) },
  );

  return (
    <dl ref={root} className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/15 bg-white/15 sm:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="bg-black/60 px-4 py-4 backdrop-blur-sm">
          <dt className="text-xs text-white/50">{s.label}</dt>
          <dd data-count className={`numeric mt-1 text-3xl font-semibold ${s.value === undefined ? "text-white/25" : ""}`}>
            {s.value === undefined ? "0" : "0"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
