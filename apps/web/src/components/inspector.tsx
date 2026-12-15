"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ScanMode, ScanReport } from "@huefont/core";
import { downloadZip, hostOf, streamScan } from "@/lib/api";
import { kitFiles } from "@/lib/exports";
import { gsap, prefersReducedMotion, SplitText, useGSAP } from "@/lib/gsap";
import { useFontFaces } from "@/lib/use-font-faces";
import { SideRays } from "./fx/side-rays";
import { AssetsSection } from "./sections/assets-section";
import { ColorsSection, PaletteRibbon } from "./sections/colors-section";
import { FontsSection } from "./sections/fonts-section";
import { TypeSection } from "./sections/type-section";
import { CtaFooter } from "./site/footer";
import { Nav } from "./site/nav";

interface ScanState {
  status: "loading" | "done" | "error";
  message?: string;
  report?: ScanReport;
  error?: string;
}

export function Inspector({ url, mode }: { url: string; mode: ScanMode }) {
  const host = hostOf(url);
  const [state, setState] = useState<ScanState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setState({ status: "loading" });
    return streamScan(url, mode, (event) => {
      setState((s) => {
        switch (event.type) {
          case "stage":
            return { ...s, message: event.message };
          case "done":
            return { ...s, status: "done", report: event.report };
          case "error":
            return { ...s, status: "error", error: event.error };
          default:
            return s;
        }
      });
    });
  }, [url, mode, attempt]);

  const families = useFontFaces(state.report?.fonts ?? []);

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
        <Results report={state.report} families={families} />
      ) : (
        <LoadingOrError
          host={host}
          mode={mode}
          url={url}
          state={state}
          onRetry={() => setAttempt((a) => a + 1)}
        />
      )}
    </>
  );
}

/* ---------------------------------------------------------------------------------- */

function LoadingOrError({
  host,
  url,
  mode,
  state,
  onRetry,
}: {
  host: string;
  url: string;
  mode: ScanMode;
  state: ScanState;
  onRetry: () => void;
}) {
  const failed = state.status === "error";

  return (
    <main className="relative isolate flex min-h-dvh items-center overflow-hidden bg-black text-white">
      <SideRays intensity={0.75} />
      <div className="relative mx-auto w-full max-w-[720px] px-5 py-28 sm:px-8" aria-live="polite">
        <h1 className="display break-words text-[clamp(2.8rem,6vw,5rem)]">{host}</h1>

        {failed ? (
          <div className="mt-8 rounded-2xl border border-white/20 bg-white/[0.04] p-6">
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
          <p className="mt-6 flex items-center gap-3 text-lg text-white/70">
            <span className="inline-block size-4 animate-spin rounded-full border-2 border-white/25 border-t-white" aria-hidden />
            <span>{state.message ?? "Loading results…"}</span>
          </p>
        )}
      </div>
    </main>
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
  const host = hostOf(report.finalUrl);
  const zipName = host.replace(/[^a-z0-9.-]+/gi, "-");
  const [kitBusy, setKitBusy] = useState(false);
  const [kitMessage, setKitMessage] = useState<string | null>(null);
  const seconds = (report.durationMs / 1000).toFixed(1);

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
        <div className="mx-auto max-w-[1500px] px-5 py-16 sm:px-8 lg:px-12">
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


