"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Annotation } from "@huefont/core";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

export interface PreviewImage {
  src: string;
  width: number;
  height: number;
}

/**
 * A browser-shaped frame holding a full-page screenshot.
 * While scanning: the page scrolls by itself in greyscale under a scan band, and the elements
 * HueFont measured are outlined on top of it like a design inspector. Once colours are found the
 * screenshot "develops" into full colour. After the scan it scrolls by hand.
 */
export function ScanPreview({
  image,
  host,
  scanning,
  developed,
  annotations = [],
  pageWidth = 1440,
  tone = "light",
  className = "",
}: {
  image?: PreviewImage;
  host: string;
  scanning: boolean;
  developed: boolean;
  annotations?: Annotation[];
  pageWidth?: number;
  tone?: "light" | "dark";
  className?: string;
}) {
  const root = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const [ratio, setRatio] = useState(0);
  const dark = tone === "dark";

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || !ratio) return;
    const measure = () => setDistance(Math.max(0, frame.clientWidth * ratio - frame.clientHeight));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(frame);
    return () => ro.disconnect();
  }, [ratio]);

  const pageHeight = ratio ? pageWidth * ratio : 0;
  const visible = useMemo(
    () => (pageHeight ? annotations.filter((a) => a.y < pageHeight && a.w > 0 && a.h > 0).sort((a, b) => a.y - b.y) : []),
    [annotations, pageHeight],
  );

  // Boxes draw themselves in, top to bottom, the moment measurements arrive.
  useGSAP(
    () => {
      if (!visible.length || prefersReducedMotion()) return;
      gsap.fromTo(
        ".anno-box",
        { clipPath: "inset(50% 50% 50% 50%)", opacity: 0 },
        { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 0.7, ease: "expo.out", stagger: 0.11 },
      );
      gsap.fromTo(".anno-chip", { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out", stagger: 0.11, delay: 0.25 });
    },
    { scope: root, dependencies: [visible.length] },
  );

  const duration = Math.min(36, Math.max(10, ratio * 5));

  return (
    <figure
      ref={root}
      className={`flex flex-col overflow-hidden rounded-2xl border ${
        dark ? "border-white/20 bg-neutral-950 text-white shadow-[0_50px_140px_-40px_rgba(255,255,255,0.22)]" : "border-ink bg-sheet"
      } ${className}`}
    >
      <figcaption className={`flex items-center gap-3 border-b px-4 py-2.5 text-xs ${dark ? "border-white/15" : "border-ink"}`}>
        <span aria-hidden className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-2.5 rounded-full border border-current opacity-40" />
          ))}
        </span>
        <span className={`mx-auto max-w-[60%] truncate rounded-full px-4 py-1 ${dark ? "bg-white/[0.07]" : "bg-booth"}`}>{host}</span>
        {scanning ? (
          <span className="flex shrink-0 items-center gap-1.5 opacity-70">
            <span className="size-1.5 animate-pulse rounded-full bg-current" />
            Scanning
          </span>
        ) : (
          <span className="w-14 shrink-0" />
        )}
      </figcaption>

      <div
        ref={frameRef}
        className={`scan-viewport relative aspect-[16/10] w-full ${scanning ? "overflow-hidden" : "overflow-y-auto overscroll-contain"}`}
        tabIndex={scanning ? -1 : 0}
        aria-label={scanning ? undefined : `Screenshot of ${host}. Scroll to see the whole page.`}
      >
        {image ? (
          <div
            className={`relative w-full ${scanning && distance > 0 ? "scan-scroll" : ""}`}
            style={{ "--scroll-distance": `${-distance}px`, "--scroll-duration": `${duration}s` } as React.CSSProperties}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.src}
              alt={`Screenshot of ${host}`}
              onLoad={(e) => setRatio(e.currentTarget.naturalHeight / e.currentTarget.naturalWidth)}
              data-developed={developed}
              className="scan-page block w-full"
            />
            {pageHeight > 0 && (
              <div className="pointer-events-none absolute inset-0" aria-hidden>
                {visible.map((a, i) => (
                  <AnnotationBox key={`${a.kind}-${a.x}-${a.y}-${i}`} a={a} pageWidth={pageWidth} pageHeight={pageHeight} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className={`absolute inset-0 flex items-center justify-center ${dark ? "bg-white/[0.03]" : "bg-well"}`}>
            <span className="display px-6 text-center text-[clamp(2rem,6cqw,4rem)] opacity-25">{host}</span>
          </div>
        )}

        {scanning && (
          <>
            <div className="scan-grid pointer-events-none absolute inset-0" aria-hidden />
            <div className="scan-band" aria-hidden />
            <Corners />
          </>
        )}
      </div>
    </figure>
  );
}

function AnnotationBox({ a, pageWidth, pageHeight }: { a: Annotation; pageWidth: number; pageHeight: number }) {
  const style: React.CSSProperties = {
    left: `${(a.x / pageWidth) * 100}%`,
    top: `${(a.y / pageHeight) * 100}%`,
    width: `${(a.w / pageWidth) * 100}%`,
    height: `${(a.h / pageHeight) * 100}%`,
  };

  if (a.kind === "color") {
    return (
      <div className="absolute" style={style}>
        <div className="anno-box absolute inset-[3px] border border-dashed border-white/70 mix-blend-difference" />
        <div className="anno-chip absolute right-2 top-2 flex items-center gap-1.5 rounded-full bg-black/80 py-0.5 pl-0.5 pr-2 text-[10px] text-white backdrop-blur-sm">
          <span className="size-3.5 rounded-full ring-1 ring-white/70" style={{ background: a.color }} />
          <span className="numeric">{a.label}</span>
        </div>
      </div>
    );
  }

  const logo = a.kind === "logo";
  return (
    <div className="absolute" style={style}>
      <div className={`anno-box absolute -inset-[3px] ${logo ? "rounded-md border-[1.5px] border-dashed" : "border-[1.5px]"} border-white shadow-[0_0_0_1px_rgba(0,0,0,0.55)]`}>
        {!logo &&
          ["-left-[3px] -top-[3px]", "-right-[3px] -top-[3px]", "-left-[3px] -bottom-[3px]", "-right-[3px] -bottom-[3px]"].map((pos) => (
            <span key={pos} className={`absolute size-[5px] bg-white ring-1 ring-black/60 ${pos}`} />
          ))}
      </div>
      <div className="anno-chip absolute -top-[22px] left-[-3px] flex whitespace-nowrap text-[10px] leading-none shadow-[0_2px_10px_rgba(0,0,0,0.35)]">
        <span className="bg-white px-1.5 py-1 font-semibold text-black">{a.label}</span>
        {a.detail && <span className="bg-black px-1.5 py-1 text-white">{a.detail}</span>}
      </div>
    </div>
  );
}

function Corners() {
  const base = "pointer-events-none absolute size-5 border-white/80";
  return (
    <div aria-hidden>
      <span className={`${base} left-3 top-3 border-l-2 border-t-2`} />
      <span className={`${base} right-3 top-3 border-r-2 border-t-2`} />
      <span className={`${base} bottom-3 left-3 border-b-2 border-l-2`} />
      <span className={`${base} bottom-3 right-3 border-b-2 border-r-2`} />
    </div>
  );
}
