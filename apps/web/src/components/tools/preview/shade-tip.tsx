"use client";

import { useEffect, useRef, useState } from "react";
import type { Shade } from "@huefont/core";

/** Put this on anything drawn in one shade, and pointing at it names the colour. */
export const mark = (step: number) => ({ "data-shade": step });

/**
 * Makes a chart reachable by keyboard. The numbers say how many marks an arrow key moves by,
 * counted in the order the marks appear in the page.
 */
export const marks = (across: number, down: number) => ({ tabIndex: 0, "data-across": across, "data-down": down });

type Target = { el: Element; x: number; y: number; side: "right" | "left" | "above" };

const GAP = 12;
/** Marks wider than this get the tip above the pointer, since beside them could be far away. */
const NARROW = 90;
/** Room the tip needs beside a mark. With too little on both sides it goes above. */
const TIP_WIDTH = 272;

/** Shows the name, token and code of whichever marked colour is pointed at or reached by keyboard. */
export function ShadeTips({ shades, children }: { shades: Shade[]; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [target, setTarget] = useState<Target | null>(null);

  useEffect(() => {
    if (!target) return;
    target.el.setAttribute("data-active", "");
    return () => target.el.removeAttribute("data-active");
  }, [target]);

  const show = (el: Element, pointer?: { clientX: number; clientY: number }) => {
    const box = root.current!.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const narrow = r.width <= NARROW;
    const right = r.right - box.left + GAP;
    const left = r.left - box.left - GAP;
    const middle = r.top + r.height / 2 - box.top;
    if (narrow && right + TIP_WIDTH <= box.width) return setTarget({ el, x: right, y: middle, side: "right" });
    if (narrow && left >= TIP_WIDTH) return setTarget({ el, x: left, y: middle, side: "left" });

    const at = narrow ? undefined : pointer;
    const x = (at?.clientX ?? r.left + r.width / 2) - box.left;
    setTarget({ el, x: Math.min(box.width - TIP_WIDTH / 2, Math.max(TIP_WIDTH / 2, x)), y: (at?.clientY ?? r.top) - box.top - GAP, side: "above" });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const chart = e.target as HTMLElement;
    if (e.key === "Escape") return setTarget(null);
    if (!chart.dataset.across) return;
    const all = [...chart.querySelectorAll("[data-shade]")];
    const across = Number(chart.dataset.across);
    const down = Number(chart.dataset.down);
    const move = { ArrowRight: across, ArrowLeft: -across, ArrowDown: down, ArrowUp: -down }[e.key];
    if (!move) return;
    e.preventDefault();
    const next = all[(target ? all.indexOf(target.el) : 0) + move];
    if (next) show(next);
  };

  const shade = target && shades.find((s) => s.step === Number(target.el.getAttribute("data-shade")));

  return (
    <div
      ref={root}
      className="relative"
      onPointerMove={(e) => {
        const el = (e.target as Element).closest("[data-shade]");
        if (el) show(el, e);
        else if (target) setTarget(null);
      }}
      onPointerDown={(e) => {
        const el = (e.target as Element).closest("[data-shade]");
        if (el) show(el, e);
        else setTarget(null);
      }}
      // A finger always leaves when it lifts, so after a tap the tip stays until the next one.
      onPointerLeave={(e) => e.pointerType !== "touch" && setTarget(null)}
      onFocus={(e) => {
        if (!e.target.matches("[data-across]:focus-visible")) return;
        const first = e.target.querySelector("[data-shade]");
        if (first) show(first);
      }}
      onBlur={() => setTarget(null)}
      onKeyDown={onKeyDown}
    >
      {children}
      <div role="status" className="pointer-events-none absolute left-0 top-0 z-20" style={target ? { transform: `translate(${target.x}px, ${target.y}px)` } : undefined}>
        {target && shade && (
          <div
            className={`flex w-max items-center gap-3 rounded-2xl text-base bg-white p-2 pr-4 text-neutral-950 shadow-xl ring-1 ring-black/10 ${
              { right: "-translate-y-1/2", left: "-translate-x-full -translate-y-1/2", above: "-translate-x-1/2 -translate-y-full" }[target.side]
            }`}
          >
            <span className="size-11 shrink-0 rounded-xl ring-1 ring-inset ring-black/10" style={{ background: shade.hex }} />
            <span>
              <span className="block font-semibold leading-snug">{shade.name}</span>
              <span className="flex gap-2.5 leading-snug text-neutral-600">
                <span>brand-{shade.step}</span>
                <span>{shade.hex}</span>
              </span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
