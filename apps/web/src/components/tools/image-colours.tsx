"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Check, Code2, Lock, Pipette, Search, Sparkles, Upload, X } from "lucide-react";
import { deltaE, hexToRgb, hslToHex, quantize, rgbToHex, toCmyk, toHsl } from "@huefont/core";
import { CopyButton } from "@/components/copy-button";
import { SideRays } from "@/components/fx/side-rays";
import { MakeShadesLink } from "@/components/make-shades-link";
import { CtaFooter } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";
import { PhotoSuggestions } from "./photo-suggestions";

const MAX_SIDE = 1600;
const MAX_PICKS = 12;
const LOUPE_CELLS = 11;

const SCAN_STEP_MS = 520;

type Loaded = { src: string; name: string; width: number; height: number };
type Spot = { hex: string; x: number; y: number };

/** Upload an image, pick colours with an eyedropper, get codes, palettes and matching photos. */
export function ImageColours() {
  const work = useRef<HTMLCanvasElement | null>(null);
  const view = useRef<HTMLCanvasElement>(null);
  const loupe = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [imagePalette, setImagePalette] = useState<string[]>([]);
  const [picks, setPicks] = useState<string[]>([]);
  const [selected, setSelected] = useState(0);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [spots, setSpots] = useState<Spot[]>([]);
  /** Index of the colour the opening scan is on; equal to spots.length once it has finished. */
  const [scan, setScan] = useState(0);
  const scanning = !!image && scan < spots.length;

  const load = useCallback((src: string, name: string) => {
    setError(null);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return setError("Your browser couldn't read this image.");
      ctx.drawImage(img, 0, 0, w, h);
      work.current = canvas;

      // Dominant colours from a small copy of the image (median cut, no AI).
      const small = document.createElement("canvas");
      const sw = 96;
      const sh = Math.max(1, Math.round((h / w) * sw));
      small.width = sw;
      small.height = sh;
      const sctx = small.getContext("2d");
      sctx?.drawImage(canvas, 0, 0, sw, sh);
      const data = sctx?.getImageData(0, 0, sw, sh).data ?? new Uint8ClampedArray();
      const palette: string[] = [];
      for (const { rgb } of quantize(data, 4, 16)) {
        const hex = rgbToHex(rgb);
        if (palette.every((p) => deltaE(p, hex) > 12)) palette.push(hex);
        if (palette.length === 6) break;
      }
      // Where each colour sits in the image: the pixel closest to it, for the scan to land on.
      const found = palette.map((hex) => {
        const [r, g, b] = hexToRgb(hex);
        let best = 0;
        let bestD = Infinity;
        for (let i = 0; i < data.length; i += 4) {
          const d = (data[i] - r) ** 2 + (data[i + 1] - g) ** 2 + (data[i + 2] - b) ** 2;
          if (d < bestD) {
            bestD = d;
            best = i / 4;
          }
        }
        return { hex, x: (((best % sw) + 0.5) / sw) * w, y: ((Math.floor(best / sw) + 0.5) / sh) * h };
      });
      setImagePalette(palette);
      setSpots(found);
      setScan(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? found.length : 0);
      setPicks(palette);
      setSelected(0);
      setCursor({ x: Math.round(w / 2), y: Math.round(h / 2) });
      setImage({ src, name, width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => setError("That file couldn't be opened as an image. Try a PNG, JPG, WebP or SVG.");
    img.src = src;
  }, []);

  useEffect(() => {
    if (!scanning) return;
    const t = setTimeout(() => setScan((n) => n + 1), SCAN_STEP_MS);
    return () => clearTimeout(t);
  }, [scanning, scan]);

  const onDrop = useCallback(
    (files: File[]) => {
      const file = files[0];
      if (file) load(URL.createObjectURL(file), file.name);
    },
    [load],
  );

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    onDropRejected: (r) =>
      setError(r[0]?.errors[0]?.code === "file-too-large" ? "That image is over 10 MB. Try a smaller one." : "Only image files can be used."),
    accept: { "image/*": [] },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
    noClick: true,
    noKeyboard: true,
  });

  // Paste an image from the clipboard anywhere on the page.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith("image/"));
      if (file) load(URL.createObjectURL(file), file.name || "Pasted image");
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [load]);

  // Draw the working canvas into the visible one whenever a new image loads.
  useEffect(() => {
    const src = work.current;
    const dst = view.current;
    if (!image || !src || !dst) return;
    dst.width = src.width;
    dst.height = src.height;
    dst.getContext("2d")?.drawImage(src, 0, 0);
  }, [image]);

  const sample = useCallback((x: number, y: number, radius = 0) => {
    const ctx = work.current?.getContext("2d", { willReadFrequently: true });
    if (!ctx || !work.current) return null;
    const x0 = Math.max(0, x - radius);
    const y0 = Math.max(0, y - radius);
    const w = Math.min(work.current.width - x0, radius * 2 + 1);
    const h = Math.min(work.current.height - y0, radius * 2 + 1);
    const d = ctx.getImageData(x0, y0, w, h).data;
    let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 8) continue;
      r += d[i];
      g += d[i + 1];
      b += d[i + 2];
      n++;
    }
    return n ? rgbToHex([r / n, g / n, b / n]) : null;
  }, []);

  // Magnified view around the cursor.
  useEffect(() => {
    const src = work.current;
    const dst = loupe.current?.getContext("2d");
    if (!src || !dst || !cursor) return;
    const half = Math.floor(LOUPE_CELLS / 2);
    dst.imageSmoothingEnabled = false;
    dst.clearRect(0, 0, 132, 132);
    dst.drawImage(src, cursor.x - half, cursor.y - half, LOUPE_CELLS, LOUPE_CELLS, 0, 0, 132, 132);
    setHover(sample(cursor.x, cursor.y));
  }, [cursor, sample]);

  const toImagePoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const c = work.current!;
    return {
      x: Math.min(c.width - 1, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * c.width))),
      y: Math.min(c.height - 1, Math.max(0, Math.floor(((e.clientY - rect.top) / rect.height) * c.height))),
    };
  };

  const pick = (x: number, y: number, average: boolean) => {
    const hex = sample(x, y, average ? 4 : 0);
    if (!hex) return;
    setPicks((prev) => {
      const existing = prev.indexOf(hex);
      if (existing >= 0) {
        setSelected(existing);
        return prev;
      }
      const next = [...prev, hex].slice(-MAX_PICKS);
      setSelected(next.length - 1);
      return next;
    });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (!cursor || !work.current) return;
    const step = e.shiftKey ? 10 : 1;
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[e.key]) {
      e.preventDefault();
      const [dx, dy] = moves[e.key];
      setCursor({
        x: Math.min(work.current.width - 1, Math.max(0, cursor.x + dx)),
        y: Math.min(work.current.height - 1, Math.max(0, cursor.y + dy)),
      });
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(cursor.x, cursor.y, e.shiftKey);
    }
  };

  const current = picks[selected] ?? null;

  if (!image) {
    return (
      <>
        <Nav />
        <main
          {...getRootProps()}
          className="relative isolate flex min-h-dvh flex-col justify-center overflow-hidden bg-black text-white"
        >
          <input {...getInputProps()} aria-label="Choose an image" />
          <SideRays intensity={0.95} />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-black" aria-hidden />

          <div className="relative mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-12 px-5 pb-16 pt-28 sm:px-8 sm:pt-32 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:px-12 lg:py-24">
            <div className="min-w-0">
              <h1 className="display text-[clamp(2.35rem,5.4vw,72px)] leading-[0.98]">Every colour in any image.</h1>
            <p className="mt-6 max-w-[42ch] text-[16px] leading-relaxed text-white/65 sm:text-[20px]">
              Drop in a photo, screenshot or logo. HueFont finds its six main colours, gives you every code, and shows
              palettes and free photos that match.
            </p>

            <button
              type="button"
              onClick={open}
              className={`mt-8 flex w-full max-w-[40rem] flex-col items-center gap-1 rounded-2xl border-2 border-dashed px-6 py-10 text-center backdrop-blur-sm transition-colors ${
                isDragActive ? "border-white bg-white/15" : "border-white/25 bg-white/[0.04] hover:border-white/60"
              }`}
            >
              <span className="mb-3 grid size-12 place-items-center rounded-xl bg-white text-black">
                <Upload size={20} strokeWidth={2} aria-hidden />
              </span>
              <span className="text-lg font-semibold">{isDragActive ? "Drop it to find its colours" : "Drag and drop an image here"}</span>
              <span className="text-sm text-white/55">
                or <span className="font-semibold text-white underline underline-offset-4">choose a file</span>, or paste
                with Ctrl + V. PNG, JPG, WebP or SVG up to 10 MB.
              </span>
            </button>
            <p className="mt-4 text-sm text-white/50">Your image stays in your browser. Nothing is uploaded.</p>

            {error && (
              <p role="alert" className="mt-5 flex max-w-[40rem] items-center gap-3 rounded-xl border border-white/30 px-4 py-3">
                {error}
                <button type="button" aria-label="Dismiss" onClick={() => setError(null)} className="ml-auto">
                  <X size={16} aria-hidden />
                </button>
              </p>
            )}
          </div>

            <PreviewCard />
          </div>
        </main>
        <AboutImageTool />
        <CtaFooter showCta={false} />
      </>
    );
  }


  return (
    <>
      <Nav solid />
      <main className="mx-auto flex max-w-[1400px] flex-col gap-8 px-5 pb-20 pt-24 sm:px-8 sm:pt-28 lg:px-12" {...getRootProps()}>
      <input {...getInputProps()} aria-label="Choose an image" />
      <h1 className="sr-only">Image colours</h1>

      {error && (
        <p role="alert" className="flex items-center gap-3 rounded-xl border border-black px-4 py-3">
          {error}
          <button type="button" aria-label="Dismiss" onClick={() => setError(null)} className="ml-auto">
            <X size={16} aria-hidden />
          </button>
        </p>
      )}

      {(
        <div className="flex flex-wrap items-start gap-8">
          <section aria-label="Image" className="flex min-w-0 flex-[999_1_480px] flex-col gap-4">
            <div className={`rounded-2xl ${isDragActive ? "ring-2 ring-black" : ""}`}>
              {/* Fill the column; tall images are capped at 70% of the screen height and centred. */}
              <div
                className="relative mx-auto overflow-hidden rounded-2xl"
                style={{ maxWidth: `calc(70vh * ${image.width / image.height})` }}
              >
              <canvas
                ref={view}
                tabIndex={0}
                role="img"
                aria-label={`${image.name}. Move with the arrow keys and press Enter to pick a colour.`}
                onPointerMove={(e) => setCursor(toImagePoint(e))}
                onClick={(e) => {
                  const p = toImagePoint(e as unknown as React.PointerEvent<HTMLCanvasElement>);
                  pick(p.x, p.y, e.shiftKey);
                }}
                onKeyDown={onKeyDown}
                className={`block h-auto w-full cursor-crosshair transition-[filter] duration-700 ${scanning ? "blur-md" : ""}`}
              />
              {work.current &&
                spots.slice(0, scanning ? scan : spots.length).map((spot) => (
                  <span
                    key={spot.hex}
                    aria-hidden
                    className="pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgba(0,0,0,.5)]"
                    style={{ left: `${(spot.x / work.current!.width) * 100}%`, top: `${(spot.y / work.current!.height) * 100}%`, background: spot.hex }}
                  />
                ))}
              {scanning && work.current && spots[scan] && (
                <ScanGlass
                  hex={spots[scan].hex}
                  left={(spots[scan].x / work.current.width) * 100}
                  top={(spots[scan].y / work.current.height) * 100}
                />
              )}
              {scanning && (
                <p role="status" className="absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-black px-4 py-2 text-sm font-semibold text-white">
                  Finding the main colours, {Math.min(scan + 1, spots.length)} of {spots.length}
                </p>
              )}
              {!scanning && cursor && work.current && (
                <Loupe
                  canvasRef={loupe}
                  hex={hover}
                  left={(cursor.x / work.current.width) * 100}
                  top={(cursor.y / work.current.height) * 100}
                />
              )}
              </div>
            </div>
            <p className="text-sm text-graphite">
              Click the image to pick a colour. Hold Shift to average the 9 × 9 pixels under the cursor.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button type="button" onClick={open} className="h-11 rounded-xl border border-black px-5 text-[15px] font-semibold">
                Replace image
              </button>
              <ExportMenu picks={picks} />
            </div>
          </section>

          {current && (
            <ColourPanel
              hex={current}
              picks={picks}
              selected={selected}
              onSelect={setSelected}
              onRemove={() => {
                setPicks((p) => p.filter((_, i) => i !== selected));
                setSelected((s) => Math.max(0, s - 1));
              }}
            />
          )}
        </div>
      )}

      {current && <PaletteSuggestions hex={current} imagePalette={imagePalette} />}

      {picks.length > 0 && !scanning && (
        <PhotoSuggestions
          colors={picks}
          onUse={(url, name) => {
            load(url, name);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}
    </main>
    <AboutImageTool />
    <CtaFooter showCta={false} />
    </>
  );
}

function Loupe({ canvasRef, hex, left, top }: { canvasRef: React.RefObject<HTMLCanvasElement | null>; hex: string | null; left: number; top: number }) {
  // Sit up and to the right of the cursor, flipping near the edges so it stays inside the image.
  const flipX = left > 70;
  const flipY = top < 30;
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute flex flex-col items-center gap-2"
      style={{
        left: `${left}%`,
        top: `${top}%`,
        transform: `translate(${flipX ? "calc(-100% - 20px)" : "20px"}, ${flipY ? "20px" : "calc(-100% - 20px)"})`,
      }}
    >
      <div className="relative size-[132px] overflow-hidden rounded-full border-4 border-white shadow-[0_0_0_1px_#000]">
        <canvas ref={canvasRef} width={132} height={132} className="block size-full" />
        <span className="absolute left-1/2 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 border-2 border-white shadow-[0_0_0_1px_#000]" />
      </div>
      {hex && <span className="rounded-full bg-black px-2.5 py-1 font-mono text-[13px] text-white">{hex}</span>}
    </div>
  );
}

/** A still of the tool at work, so the empty page shows what you will get. */
function PreviewCard() {
  const colours = ["#1B2A4A", "#3D5A80", "#EE6C4D", "#F4A261", "#F7D6BF", "#98C1D9"];
  return (
    <div className="relative hidden lg:block" aria-hidden>
      <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-neutral-950/80 p-4 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur-md">
        <div
          className="relative aspect-[4/3] overflow-hidden rounded-2xl"
          style={{ background: "linear-gradient(180deg,#98C1D9 0%,#F7D6BF 38%,#F4A261 52%,#EE6C4D 60%,#3D5A80 74%,#1B2A4A 100%)" }}
        >
          <span className="absolute left-[58%] top-[44%] grid size-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-white bg-[#F4A261] shadow-[0_0_0_1px_#000,0_12px_30px_rgba(0,0,0,.35)]">
            <Search size={24} strokeWidth={2.4} className="text-white" />
          </span>
          <span className="absolute left-[58%] top-[44%] mt-14 -translate-x-1/2 rounded-full bg-black px-2.5 py-1 font-mono text-[13px] text-white">
            #F4A261
          </span>
          {[["22%", "14%"], ["70%", "30%"], ["30%", "60%"], ["80%", "82%"]].map(([l, t]) => (
            <span key={l + t} className="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white" style={{ left: l, top: t }} />
          ))}
        </div>
        <div className="mt-4 flex h-12 overflow-hidden rounded-xl">
          {colours.map((c) => (
            <span key={c} className="flex-1" style={{ background: c }} />
          ))}
        </div>
        <div className="numeric mt-2.5 flex justify-between font-mono text-xs text-white/50">
          {colours.map((c) => (
            <span key={c}>{c}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function ScanGlass({ hex, left, top }: { hex: string; left: number; top: number }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute transition-[left,top] duration-500 ease-[cubic-bezier(.65,0,.35,1)]"
      style={{ left: `${left}%`, top: `${top}%` }}
    >
      <div className="relative -translate-x-1/2 -translate-y-1/2">
        <span
          className="grid size-24 place-items-center rounded-full border-4 border-white shadow-[0_0_0_1px_#000,0_12px_30px_rgba(0,0,0,.35)] transition-colors duration-300"
          style={{ background: hex }}
        >
          <Search size={26} strokeWidth={2.4} className="text-white mix-blend-difference" />
        </span>
        <span className="absolute left-1/2 top-full mt-2 -translate-x-1/2 rounded-full bg-black px-2.5 py-1 font-mono text-[13px] text-white">
          {hex}
        </span>
      </div>
    </div>
  );
}

function ColourPanel({
  hex,
  picks,
  selected,
  onSelect,
  onRemove,
}: {
  hex: string;
  picks: string[];
  selected: number;
  onSelect: (index: number) => void;
  onRemove: () => void;
}) {
  const rgb = hexToRgb(hex);
  const [h, s, l] = toHsl(rgb);
  const codes = [
    { label: "HEX", value: hex },
    { label: "RGB", value: `rgb(${rgb.join(", ")})` },
    { label: "HSL", value: `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)` },
    { label: "CMYK", value: toCmyk(rgb).join(", ") },
  ];

  return (
    <aside aria-label="Picked colour" className="min-w-0 flex-[1_1_320px]">
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <span className="mr-1 text-sm font-semibold">Colours</span>
        {picks.map((c, i) => (
          <button
            key={c}
            type="button"
            onClick={() => onSelect(i)}
            aria-label={`Show ${c}`}
            aria-pressed={i === selected}
            className={`size-11 rounded-xl ${i === selected ? "ring-2 ring-black ring-offset-2" : "ring-1 ring-inset ring-black/15"}`}
            style={{ background: c }}
          />
        ))}
        {picks.length > 1 && (
          <button
            type="button"
            onClick={onRemove}
            className="ml-1 text-sm text-graphite underline underline-offset-4 hover:text-black"
          >
            Remove
          </button>
        )}
      </div>
      <div className="h-28 rounded-2xl ring-1 ring-inset ring-black/10" style={{ background: hex }} />
      <p className="display mt-4 font-mono text-3xl">{hex}</p>
      <dl className="mt-4 border-t border-black">
        {codes.map((c) => (
          <div key={c.label} className="flex items-center gap-3 border-b border-rule py-1">
            <dt className="w-12 text-[13px] text-graphite">{c.label}</dt>
            <dd className="min-w-0 flex-1 truncate font-mono text-[15px]">{c.value}</dd>
            <CopyButton value={c.value} label={`Copy ${c.label} ${c.value}`} className="h-10 px-2 text-sm font-semibold">
              Copy
            </CopyButton>
          </div>
        ))}
      </dl>
      <MakeShadesLink hex={hex} className="mt-4 h-11 rounded-xl border border-black px-5 text-[15px] font-semibold" />
    </aside>
  );
}

function PaletteSuggestions({ hex, imagePalette }: { hex: string; imagePalette: string[] }) {
  const [h, s, l] = toHsl(hexToRgb(hex));
  // Near-black, near-white and grey picks give muddy harmonies, so build those from a mid tone.
  const hs = Math.max(s, 0.35);
  const hl = Math.min(Math.max(l, 0.32), 0.68);
  const rot = (d: number) => hslToHex(h + d, hs, hl);
  const palettes = [
    { label: "From this image", colors: imagePalette },
    { label: "Complementary", colors: [hex, rot(0), hslToHex(h, hs, Math.min(hl + 0.22, 0.9)), rot(180), hslToHex(h + 180, hs, Math.max(hl - 0.2, 0.12))] },
    { label: "Analogous", colors: [rot(-30), rot(-15), rot(0), rot(15), rot(30)] },
    { label: "Triadic", colors: [rot(0), rot(120), rot(240)] },
    { label: "Shades", colors: [0.92, 0.78, 0.6, 0.42, 0.26, 0.12].map((v) => hslToHex(h, hs, v)) },
  ];

  return (
    <section aria-labelledby="palettes-heading">
      <h2 id="palettes-heading" className="display mb-4 text-[1.9rem]">
        Palette suggestions
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {palettes.map((p) => (
          <div key={p.label} className="min-w-0">
            <p className="mb-1.5 text-[13px] text-graphite">{p.label}</p>
            <div className="flex h-11 overflow-hidden rounded-xl ring-1 ring-inset ring-black/10">
              {p.colors.map((c, i) => (
                <Swatch key={`${c}-${i}`} hex={c} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Swatch({ hex }: { hex: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      title={hex}
      aria-label={copied ? `Copied ${hex}` : `Copy ${hex}`}
      onClick={async () => {
        await navigator.clipboard.writeText(hex);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
      className="flex flex-1 items-center justify-center text-[11px] font-semibold focus-visible:z-10"
      style={{ background: hex, color: toHsl(hexToRgb(hex))[2] > 0.6 ? "#000" : "#fff" }}
    >
      {copied ? <Check size={14} strokeWidth={2.5} aria-hidden /> : null}
    </button>
  );
}

function ExportMenu({ picks }: { picks: string[] }) {
  const css = `:root {\n${picks.map((p, i) => `  --colour-${i + 1}: ${p};`).join("\n")}\n}`;
  const tailwind = `@theme {\n${picks.map((p, i) => `  --color-pick-${i + 1}: ${p};`).join("\n")}\n}`;
  const json = JSON.stringify(picks, null, 2);
  return (
    <div className="flex flex-wrap gap-2.5">
      <CopyButton value={css} label="Copy picks as CSS variables" className="h-11 rounded-xl bg-black px-5 text-[15px] font-semibold text-white">
        Copy CSS
      </CopyButton>
      <CopyButton value={tailwind} label="Copy picks as a Tailwind theme" className="h-11 rounded-xl border border-black px-4 text-[15px] font-semibold">
        Tailwind
      </CopyButton>
      <CopyButton value={json} label="Copy picks as JSON" className="h-11 rounded-xl border border-black px-4 text-[15px] font-semibold">
        JSON
      </CopyButton>
    </div>
  );
}

const ABOUT_CARDS = [
  {
    icon: Sparkles,
    title: "6 main colours automatically",
    body: "Uses median-cut quantization and perceptual colour spacing to isolate distinct primary and accent shades from any image.",
  },
  {
    icon: Pipette,
    title: "11×11 pixel eyedropper loupe",
    body: "Inspect individual pixels with keyboard or pointer precision, or hold Shift to average a 9×9 area under the cursor.",
  },
  {
    icon: Code2,
    title: "Every format & code export",
    body: "Get HEX, RGB, HSL, and CMYK values on one click, plus ready-to-paste CSS variables, Tailwind @theme, and JSON.",
  },
  {
    icon: Lock,
    title: "100% private in your browser",
    body: "Canvas sampling runs locally on your device—your photos, screenshots, and logos are never uploaded to a server.",
  },
];

const HOW_STEPS = [
  ["01", "Drop, paste, or choose an image", "Load any PNG, JPG, WebP, or SVG up to 10 MB—or paste directly from your clipboard with Ctrl + V."],
  ["02", "Explore extracted spots & sample pixels", "Review the six main colours found automatically, or click anywhere on the canvas to add up to 12 custom picks."],
  ["03", "Build harmonies & export tokens", "Generate complementary, analogous, triadic, and shade palettes, browse matching photos, or copy CSS/Tailwind/JSON."],
] as const;

function AboutImageTool() {
  return (
    <section aria-labelledby="about-image-tool-heading" className="border-t border-black/10 bg-booth px-5 py-20 text-black sm:px-8 sm:py-24 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-graphite">About the tool</p>
            <h2 id="about-image-tool-heading" className="display mt-3 text-[clamp(2.1rem,5vw,72px)]">
              Built for fast, accurate colour extraction.
            </h2>
          </div>
          <p className="max-w-[46ch] text-base text-graphite sm:text-lg lg:justify-self-end">
            Turn any photo, UI screenshot, or brand graphic into clean palettes, colour codes, and production CSS tokens in seconds.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ABOUT_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <article key={card.title} className="flex flex-col justify-between rounded-3xl border border-black bg-white p-6 sm:p-7">
                <div>
                  <span className="inline-flex size-10 items-center justify-center rounded-xl border border-black/15 bg-booth/60 text-black">
                    <Icon size={18} strokeWidth={1.8} aria-hidden />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight text-black">{card.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-graphite">{card.body}</p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-8 rounded-3xl border border-black bg-white p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
            {HOW_STEPS.map(([num, title, body]) => (
              <div key={num} className="flex flex-col gap-2">
                <span className="numeric font-mono text-xs font-semibold text-graphite">{num}</span>
                <h3 className="text-base font-semibold text-black">{title}</h3>
                <p className="text-sm leading-relaxed text-graphite">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
