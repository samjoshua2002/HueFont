"use client";

import { Check, RefreshCw } from "lucide-react";
import { useRef, useState, useSyncExternalStore } from "react";
import { paletteStore } from "@/lib/accent";
import { nextPhoto } from "@/lib/photos";

/**
 * The hero's right-hand side: a small stack of cards that react to the pointer. The palette is read
 * live from the background photo (click a colour to copy it), the type specimen follows the pointer
 * across its weight axis, and "New photo" swaps the background, which recolours the whole page.
 */
export function HeroCards() {
  const stack = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !stack.current) return;
    const r = stack.current.getBoundingClientRect();
    setTilt({ x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 });
  };

  return (
    <div className="hx-in [perspective:1400px]">
      <div
        ref={stack}
        onPointerMove={onMove}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
        className="relative flex flex-col transition-transform duration-500 ease-out [transform-style:preserve-3d] lg:block"
        style={{ transform: `rotateY(${tilt.x * 6}deg) rotateX(${-tilt.y * 6}deg)` }}
      >
        <TypeCard />
        <PaletteCard />
        <ShuffleChip />
      </div>
    </div>
  );
}

const card = "rounded-3xl border border-white/15 bg-black/50 backdrop-blur-xl shadow-[var(--shadow-float)]";

function TypeCard() {
  const [weight, setWeight] = useState(800);
  return (
    <div
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setWeight(Math.round((200 + ((e.clientX - r.left) / r.width) * 600) / 10) * 10);
      }}
      onPointerLeave={() => setWeight(800)}
      className={`${card} relative z-10 mb-[-0.5rem] ml-auto w-[78%] -rotate-2 cursor-ew-resize max-lg:mb-3 max-lg:w-full max-lg:rotate-0 max-lg:hover:rotate-0 p-5 transition-transform duration-500 [transform:translateZ(40px)] hover:-rotate-1`}
    >
      <div className="flex items-baseline justify-between">
        <p className="text-[13px] font-medium text-white/60">Typeface</p>
        <p className="numeric text-[13px] text-white/60">Weight {weight}</p>
      </div>
      <p className="mt-1 text-[64px] leading-none tracking-[-0.04em] transition-[font-weight] duration-200" style={{ fontWeight: weight }}>
        Aa Gg
      </p>
      <p className="mt-2 text-[13px] text-white/60">Plus Jakarta Sans. Move across to try weights.</p>
    </div>
  );
}

function PaletteCard() {
  const swatches = useSyncExternalStore(paletteStore.subscribe, paletteStore.get, paletteStore.getServer);
  const [hover, setHover] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const rows = swatches.length ? swatches : Array.from({ length: 5 }, () => null);

  const copy = (hex: string) => {
    navigator.clipboard?.writeText(hex).catch(() => {});
    setCopied(hex);
    window.setTimeout(() => setCopied((c) => (c === hex ? null : c)), 1400);
  };

  return (
    <div className={`${card} relative p-5 pt-7 max-lg:pt-5 [transform:translateZ(0px)]`}>
      <p className="text-[13px] font-medium text-white/60">Colours in this photo</p>
      <div className="mt-4 flex h-10 overflow-hidden rounded-xl ring-1 ring-white/10">
        {rows.map((c, i) =>
          c ? (
            <span
              key={c.hex}
              className="transition-[flex-grow,opacity] duration-500"
              style={{ background: c.hex, flexGrow: hover === c.hex ? Math.max(c.share, 4) * 2.5 : Math.max(c.share, 4), flexBasis: 0, opacity: hover && hover !== c.hex ? 0.45 : 1 }}
            />
          ) : (
            <span key={i} className="flex-1 animate-pulse bg-white/10" />
          ),
        )}
      </div>
      <ul className="mt-3">
        {rows.map((c, i) => (
          <li key={c?.hex ?? i}>
            <button
              type="button"
              disabled={!c}
              onClick={() => c && copy(c.hex)}
              onPointerEnter={() => c && setHover(c.hex)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => c && setHover(c.hex)}
              onBlur={() => setHover(null)}
              aria-label={c ? `Copy ${c.hex}` : undefined}
              className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-lg px-2 py-1.5 text-left text-[15px] transition-colors hover:bg-white/[0.08] focus-visible:bg-white/[0.08] focus-visible:outline-none"
            >
              <span className="size-4 shrink-0 rounded-[5px] ring-1 ring-white/20" style={{ background: c?.hex ?? "transparent" }} />
              <span className="numeric flex-1 font-medium">{c?.hex ?? " "}</span>
              <span className="numeric text-white/55">
                {c && copied === c.hex ? (
                  <span className="inline-flex items-center gap-1 text-white">
                    <Check size={14} aria-hidden /> Copied
                  </span>
                ) : c ? (
                  `${c.share}%`
                ) : (
                  ""
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[13px] text-white/55">Click a colour to copy it.</p>
    </div>
  );
}

function ShuffleChip() {
  const [turns, setTurns] = useState(0);
  return (
    <button
      type="button"
      onClick={() => {
        setTurns((t) => t + 1);
        nextPhoto();
      }}
      className={`${card} relative z-10 mt-3 inline-flex items-center self-end max-lg:order-first max-lg:mb-3 max-lg:mt-0 gap-2.5 rounded-full px-4 py-2.5 text-[15px] font-semibold transition-transform duration-500 [transform:translateZ(60px)] hover:scale-[1.03] active:scale-[0.97]`}
    >
      <RefreshCw size={16} aria-hidden className="transition-transform duration-700" style={{ transform: `rotate(${turns * 360}deg)` }} />
      New photo
    </button>
  );
}
