"use client";

import { ArrowUpRight, Pipette, ScanSearch } from "lucide-react";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { extractPalette, paletteStore, type Swatch } from "@/lib/accent";
import { useTheme } from "@/components/fx/hero-backdrop";
import { markBroken, photoUrl, usePhoto } from "@/lib/photos";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

export function AboutTools() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".tool-card", {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: "expo.out",
        stagger: 0.14,
        scrollTrigger: { trigger: ".tool-cards-grid", start: "top 82%" },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="tools" className="scroll-mt-20 bg-booth px-5 py-20 text-black sm:px-8 sm:py-28 lg:px-12 lg:py-32">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
          <div className="min-w-0">
            <p className="text-sm font-medium text-graphite">The tools</p>
            <h2 className="display mt-5 text-[clamp(2.2rem,5.4vw,72px)]">
              Two focused tools. Zero sign-up.
            </h2>
          </div>
          <p className="min-w-0 max-w-[46ch] text-base text-graphite sm:text-lg lg:justify-self-end">
            Inspect the typography and palette of any live website, or drop an image to pull every colour and harmony right in your browser.
          </p>
        </div>

        <div className="tool-cards-grid mt-12 grid grid-cols-1 gap-6 sm:mt-16 lg:grid-cols-2">
          {/* Card 1: Style Scanner */}
          <article className="tool-card flex flex-col justify-between rounded-3xl bg-white p-7 transition-transform duration-500 hover:-translate-y-1 sm:p-10">
            <div>
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2 rounded-full border border-black/15 px-3 py-1 text-xs font-medium text-graphite">
                  <ScanSearch size={14} aria-hidden />
                  Website Extractor
                </span>
                <span className="text-xs font-medium text-graphite">Real browser scan</span>
              </div>

              <h3 className="display mt-6 text-[clamp(1.75rem,3vw,2.5rem)]">Style Scanner</h3>
              <p className="mt-3 max-w-[46ch] text-base leading-relaxed text-graphite">
                A complete website brand kit and brand guidelines extractor. Paste any public URL to capture computed fonts, type scale, area-weighted colour codes (HEX, RGB, CMYK, HSB), logos, and SVGs in one ZIP.
              </p>

              {/* Preview Box */}
              <div className="mt-7 rounded-2xl border border-black/15 bg-booth/45 p-5">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-3xl font-extrabold tracking-tight sm:text-4xl">Aa Gg Rr</span>
                  <span className="numeric text-xs text-graphite">H1 72px · Body 16px</span>
                </div>
                <div className="mt-4 flex h-8 overflow-hidden rounded-lg border border-black/15">
                  <LiveStrip />
                </div>
                <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-graphite">
                  {["Fonts & weights", "Type scale", "CSS / Tailwind", "Brand kit ZIP"].map((tag) => (
                    <span key={tag} className="rounded-full border border-black/15 bg-white px-3 py-1">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8">
              <Link
                href="/style-scanner"
                className="btn-accent group inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              >
                <span>Open Style Scanner</span>
                <ArrowUpRight size={16} aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </article>

          {/* Card 2: Image Color Extractor */}
          <article className="tool-card surface-dark flex flex-col justify-between rounded-3xl bg-black p-7 text-white transition-transform duration-500 hover:-translate-y-1 sm:p-10">
            <div>
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1 text-xs font-medium text-white/75">
                  <Pipette size={14} aria-hidden />
                  Browser Image Tool
                </span>
                <span className="text-xs font-medium text-white/60">Stays on your device</span>
              </div>

              <h3 className="display mt-6 text-[clamp(1.75rem,3vw,2.5rem)]">Image Color Extractor</h3>
              <p className="mt-3 max-w-[46ch] text-base leading-relaxed text-white/65">
                A free online image color picker and palette generator. Drop or paste any PNG, JPG, WebP, or SVG to find colour codes (HEX, RGB, HSL, CMYK), sample pixels with a magnified eyedropper, and generate complementary harmonies.
              </p>

              {/* Preview Box */}
              <div className="mt-7 rounded-2xl border border-white/15 bg-white/[0.04] p-5">
                <PhotoSample />
                <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-white/75">
                  {["Eyedropper loupe", "HEX / RGB / HSL / CMYK", "Harmonies", "CSS & JSON"].map((tag) => (
                    <span key={tag} className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8">
              <Link
                href="/tools/image-colours"
                className="btn-accent group inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              >
                <span>Open Image Color Extractor</span>
                <ArrowUpRight size={16} aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

/** A random photo with the colours actually read from it: a new one on every visit. */
/** The header photo's main colours as a strip, sized by how much of the photo each covers. */
function LiveStrip() {
  const swatches = useSyncExternalStore(paletteStore.subscribe, paletteStore.get, paletteStore.getServer).slice(0, 5);
  const list = swatches.length ? swatches : ["#FAFAFA", "#D4D4D4", "#8F8F8F", "#3F3F46", "#09090B"].map((hex) => ({ hex, share: 20 }));
  return (
    <>
      {list.map((c) => (
        <span key={c.hex} className="transition-colors duration-700" style={{ background: c.hex, flexGrow: Math.max(1, c.share) }} />
      ))}
    </>
  );
}

function PhotoSample() {
  const id = usePhoto(useTheme(), 3);
  const [swatches, setSwatches] = useState<Swatch[]>([]);
  const pick = [...swatches].sort((a, b) => saturation(b.hex) - saturation(a.hex))[0];
  return (
    <>
      <div className="relative h-28 overflow-hidden rounded-xl bg-white/10">
        {id && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={id}
            src={photoUrl(id, 800)}
            alt=""
            crossOrigin="anonymous"
            loading="lazy"
            onError={() => id && markBroken(id)}
            onLoad={(e) => setSwatches(extractPalette(e.currentTarget, 6))}
            className={`size-full object-cover transition-opacity duration-700 ${swatches.length ? "opacity-100" : "opacity-0"}`}
          />
        )}
        {pick && (
          <>
            <span className="absolute left-[62%] top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,.4)]" style={{ background: pick.hex }} />
            <span className="absolute bottom-2 right-2 rounded-full bg-black/85 px-2.5 py-0.5 font-mono text-[11px] text-white">{pick.hex}</span>
          </>
        )}
      </div>
      <div className="mt-4 flex h-8 overflow-hidden rounded-lg bg-white/10">
        {swatches.map((c) => (
          <span key={c.hex} title={c.hex} className="flex-1" style={{ background: c.hex }} />
        ))}
      </div>
    </>
  );
}

function saturation(hex: string) {
  const n = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(...n);
  const min = Math.min(...n);
  return max === 0 ? 0 : (max - min) / max;
}
