"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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
  status: "scanning" | "done" | "error";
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
const COMPLETED_SCAN_KEY = "huefont:completed-scan";

function clearCompletedScan() {
  try {
    sessionStorage.removeItem(COMPLETED_SCAN_KEY);
  } catch {
    /* ignore storage errors */
  }
}

export function Inspector({ url, mode }: { url: string; mode: ScanMode }) {
  const router = useRouter();
  const host = hostOf(url);
  const [state, setState] = useState<ScanState>({ status: "scanning", log: [] });
  const [attempt, setAttempt] = useState(0);
  const [reloadPrompt, setReloadPrompt] = useState<"pending" | "ask" | "none">("pending");

  useEffect(() => {
    if (attempt > 0) {
      clearCompletedScan();
      setReloadPrompt("none");
      return;
    }
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    let hadResults = false;
    try {
      hadResults = sessionStorage.getItem(COMPLETED_SCAN_KEY) === url;
    } catch {
      hadResults = false;
    }
    if (nav?.type === "reload" && hadResults) {
      setReloadPrompt("ask");
      return;
    }
    clearCompletedScan();
    setReloadPrompt("none");
  }, [url, attempt]);

  useEffect(() => {
    if (reloadPrompt !== "none") return;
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
              status: "done",
              annotations: s.annotations ?? event.report.annotations,
              report: event.report,
              preview: s.preview ?? (event.report.screenshot ? { src: event.report.screenshot, width: 720, height: 0 } : undefined),
            };
          case "error":
            return { ...s, status: "error", error: event.error };
        }
      });
    });
  }, [url, mode, attempt, reloadPrompt]);

  // Once results are shown, mark this scan complete and warn before reloading the tab.
  useEffect(() => {
    if (state.status !== "done") return;
    try {
      sessionStorage.setItem(COMPLETED_SCAN_KEY, url);
    } catch {
      /* ignore storage errors */
    }
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [state.status, url]);

  const fonts = state.report?.fonts ?? state.fonts ?? EMPTY_FONTS;
  const families = useFontFaces(fonts);

  const leaveToHome = () => {
    clearCompletedScan();
    router.push("/");
  };

  const stayAndRescan = () => {
    clearCompletedScan();
    setReloadPrompt("none");
  };

  return (
    <>
      <Nav>
        <Link
          href="/"
          onClick={clearCompletedScan}
          className="shrink-0 whitespace-nowrap rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-black transition-colors group-data-[scrolled=true]:bg-black group-data-[scrolled=true]:text-white sm:px-4 sm:py-2"
        >
          New scan
        </Link>
      </Nav>
      <Scanning host={host} state={state} families={families} onRetry={() => setAttempt((a) => a + 1)} />
      {state.status === "done" && state.report && <Results report={state.report} families={families} />}
      {reloadPrompt === "ask" && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 px-5 backdrop-blur-sm">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="reload-alert-title"
            aria-describedby="reload-alert-desc"
            className="w-full max-w-md rounded-2xl border border-white/20 bg-neutral-950 p-6 text-white shadow-2xl sm:p-8"
          >
            <h2 id="reload-alert-title" className="text-2xl font-bold tracking-tight">
              Leave result page?
            </h2>
            <p id="reload-alert-desc" className="mt-3 text-sm leading-relaxed text-white/70 sm:text-base">
              You reloaded the results page for <span className="font-medium text-white">{host}</span>. Do you want to go back to the home page, or stay and scan again?
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={leaveToHome}
                className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-white/90"
              >
                Go back to home page
              </button>
              <button
                type="button"
                onClick={stayAndRescan}
                className="rounded-full border border-white/30 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
              >
                Stay &amp; scan again
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ---------------------------------------------------------------------------------- */

/** Steps a full scan reports, used to fill the progress rule. */
const TOTAL_STEPS = 7;

function Scanning({
  host,
  state,
  families,
  onRetry,
}: {
  host: string;
  state: ScanState;
  families: Record<string, string>;
  onRetry: () => void;
}) {
  const root = useRef<HTMLElement>(null);
  const failed = state.status === "error";
  const report = state.status === "done" ? state.report : undefined;
  const done = !!report;
  const working = !done && !failed;
  const fonts = report?.fonts ?? state.fonts;
  const colors = report?.colors ?? state.colors;
  const elementCount = state.elementCount ?? report?.elementCount;
  const assetCount = report?.assets.length ?? state.assetCount;
  const progress = done ? 1 : Math.min(state.log.length / TOTAL_STEPS, 0.95);

  const status = failed
    ? "The scan didn't finish"
    : report
      ? state.log.length
        ? `Scanned in ${(report.durationMs / 1000).toFixed(1)} s`
        : "Loaded from a scan in the last hour"
      : (state.log.at(-1)?.message ?? "Connecting to the HueFont server");

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const split = SplitText.create(".scan-host", { type: "chars", charsClass: "hero-char" });
      gsap.from(split.chars, { "--wght": 200, opacity: 0, yPercent: 40, duration: 1.2, ease: "expo.out", stagger: 0.03 });
      gsap.from(".scan-frame", { y: 40, opacity: 0, duration: 1.2, ease: "expo.out", delay: 0.15 });
      return () => split.revert();
    },
    { scope: root },
  );

  useGSAP(
    () => {
      if (prefersReducedMotion() || !fonts?.length) return;
      gsap.from(".found-font", { yPercent: 100, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.08 });
    },
    { scope: root, dependencies: [fonts?.length ?? 0] },
  );

  return (
    <main ref={root} className="relative isolate overflow-hidden bg-black text-white">
      <SideRays intensity={0.75} />
      <div className="relative mx-auto grid max-w-[1600px] grid-cols-1 gap-x-16 gap-y-10 px-5 pb-20 pt-24 sm:px-10 sm:gap-y-12 sm:pb-24 sm:pt-28 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:px-20 lg:pt-36 xl:px-28">
        <ScanPreview
          image={state.preview}
          host={host}
          scanning={working}
          developed={!!colors && colors.length > 0}
          tone="dark"
          className="scan-frame min-w-0 lg:sticky lg:top-28 lg:self-start"
        />

        <div aria-live="polite" className="min-w-0">
          <h1 className="scan-host display break-words text-[clamp(2.1rem,5.6vw,5.4rem)]">{host}</h1>

          <div className="mt-5">
            <p className={`flex items-center gap-3 ${failed ? "text-white" : "text-white/70"}`}>
              {working && (
                <span className="relative flex size-2" aria-hidden>
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-white" />
                </span>
              )}
              {status}
            </p>
            {working && (
              <div className="mt-4 h-px bg-white/15" aria-hidden>
                <div
                  className="h-px origin-left bg-white transition-transform duration-700 ease-out"
                  style={{ transform: `scaleX(${progress})` }}
                />
              </div>
            )}
          </div>

          {failed ? (
            <div className="mt-8">
              <p className="max-w-[52ch] text-lg text-white/75">{state.error}</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <button type="button" onClick={onRetry} className="rounded-full bg-white px-6 py-3 font-semibold text-black">
                  Try again
                </button>
                <Link href="/" className="text-white/70 underline-offset-4 hover:text-white hover:underline">
                  Scan a different site
                </Link>
              </div>
            </div>
          ) : (
            <>
              <dl className="mt-10 border-t border-white/15">
                <SheetRow label="Fonts">
                  {fonts && fonts.length > 0 ? (
                    <ul>
                      {fonts.slice(0, 4).map((f) => (
                        <li key={f.name} className="overflow-hidden">
                          <span
                            className="found-font block truncate text-[clamp(1.9rem,3vw,2.6rem)] leading-[1.15]"
                            style={{ fontFamily: specimenFamily(families, f.name) }}
                          >
                            {f.name}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <Waiting>Read once the page has rendered</Waiting>
                  )}
                </SheetRow>

                <SheetRow label="Palette">
                  {colors && colors.length > 0 ? (
                    <PaletteRibbon colors={colors} animate className="h-12 rounded-md border-white/20" />
                  ) : (
                    <Waiting>Weighted by how much of the page each colour covers</Waiting>
                  )}
                </SheetRow>

                <SheetRow label="Measured">
                  {elementCount !== undefined || done ? (
                    <p className="text-lg leading-relaxed text-white/70">
                      <Tally value={elementCount} /> elements, <Tally value={colors?.length} /> colours and <Tally value={assetCount} /> logos,
                      icons and images
                    </p>
                  ) : (
                    <Waiting>Every visible element, once the page settles</Waiting>
                  )}
                </SheetRow>
              </dl>

              {report && <ReportActions report={report} />}
            </>
          )}
        </div>
      </div>
    </main>
  );
}

function SheetRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-x-6 gap-y-3 border-b border-white/15 py-6 sm:grid-cols-[6.5rem_minmax(0,1fr)]">
      <dt className="pt-1 text-sm text-white/50">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}

function Waiting({ children }: { children: React.ReactNode }) {
  return <p className="pt-0.5 text-white/35">{children}</p>;
}

/** A number that counts up to its value whenever the value changes. */
function Tally({ value }: { value?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);

  useGSAP(
    () => {
      const node = ref.current;
      if (value === undefined || !node) return;
      const obj = { v: shown.current };
      gsap.to(obj, {
        v: value,
        duration: prefersReducedMotion() ? 0 : 1.2,
        ease: "power3.out",
        onUpdate: () => {
          shown.current = obj.v;
          node.textContent = Math.round(obj.v).toLocaleString();
        },
      });
    },
    { dependencies: [value] },
  );

  return (
    <span ref={ref} className="numeric font-semibold text-white">
      0
    </span>
  );
}

/* ---------------------------------------------------------------------------------- */

function Results({
  report,
  families,
}: {
  report: ScanReport;
  families: Record<string, string>;
}) {
  const root = useRef<HTMLDivElement>(null);
  const zipName = hostOf(report.finalUrl).replace(/[^a-z0-9.-]+/gi, "-");

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.utils.toArray<HTMLElement>(".result-section").forEach((el) => {
        gsap.from(el, { y: 60, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%" } });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} id="report">
      <main className="bg-white">
        <div className="mx-auto max-w-[1600px] px-6 py-20 sm:px-10 lg:px-20 lg:py-28 xl:px-28">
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

/** Shown under the spec sheet once the scan is done: brand kit download, links and any warnings. */
function ReportActions({ report }: { report: ScanReport }) {
  const host = hostOf(report.finalUrl);
  const zipName = host.replace(/[^a-z0-9.-]+/gi, "-");
  const [kitBusy, setKitBusy] = useState(false);
  const [kitMessage, setKitMessage] = useState<string | null>(null);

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
    <div className="mt-10">
      <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
        <button
          type="button"
          onClick={downloadKit}
          disabled={kitBusy}
          className="rounded-full bg-white px-6 py-3 font-semibold text-black transition-opacity disabled:opacity-60"
        >
          {kitBusy ? "Preparing brand kit…" : "Download brand kit"}
        </button>
        <a href="#report" className="font-medium underline decoration-white/30 underline-offset-[6px] hover:decoration-white">
          See the full report
        </a>
        <a href={report.finalUrl} target="_blank" rel="noreferrer" className="text-white/60 hover:text-white">
          Open {host}
        </a>
      </div>
      {kitMessage && (
        <p role="status" className="mt-4 text-sm text-white/80">
          {kitMessage}
        </p>
      )}
      {report.warnings.length > 0 && (
        <ul className="mt-8 max-w-[60ch] space-y-1 border-l border-white/40 pl-4 text-sm text-white/65">
          {report.warnings.slice(0, 4).map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
