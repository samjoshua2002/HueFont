"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { hexToRgb, type Shade } from "@huefont/core";

/**
 * States the shades something is drawn in. Plain fills, text and icons are recognised without it;
 * it is for chart shapes, so the keyboard can reach them, and for blends such as gradients.
 */
export const mark = (...steps: number[]) => ({ "data-shade": steps.join(" ") });

/**
 * Makes a chart reachable by keyboard. The numbers say how many marks an arrow key moves by,
 * counted in the order the marks appear in the page.
 */
export const marks = (across: number, down: number) => ({ tabIndex: 0, "data-across": across, "data-down": down });

type Point = { clientX: number; clientY: number };
type Found = { el: Element; steps: number[] };
type Target = Found & { x: number; y: number; side: "right" | "left" | "above" | "below" };

const GAP = 12;
/** Things wider than this get the tip above the pointer, since beside them could be far away. */
const NARROW = 90;
/** Room the tip needs beside something. With too little on both sides it goes above. */
const TIP_WIDTH = 272;
/** Height of one row of the tip, and of the site header it must stay clear of. */
const ROW_HEIGHT = 64;
const HEADER = 72;
/** Drawings up to this size are icons, coloured by their text colour. */
const ICON = 64;

const isOpaque = (color: string) => color !== "transparent" && !/^rgba\(.*, 0\)$/.test(color);

/** True when the point is on the letters themselves, not just in the box around them. */
function onText(el: Element, { clientX: x, clientY: y }: Point): boolean {
  return [...el.childNodes].some((node) => {
    if (node.nodeType !== Node.TEXT_NODE) return false;
    const range = document.createRange();
    range.selectNodeContents(node);
    return [...range.getClientRects()].some((r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom);
  });
}

/** The shades something shows at a point: its text, icon or shape first, then the nearest fill behind it. */
function findShades(start: Element, root: Element, stepOf: Map<string, number>, point?: Point): Found | null {
  if (start instanceof HTMLImageElement) return null;
  for (let el: Element | null = start; el && el !== root; el = el.parentElement) {
    const marked = el.getAttribute("data-shade");
    if (marked) return { el, steps: marked.split(" ").map(Number) };

    const style = getComputedStyle(el);
    let step: number | undefined;
    if (el instanceof SVGSVGElement) {
      if (el.clientWidth <= ICON) step = stepOf.get(style.color);
    } else if (el instanceof SVGElement) {
      step = stepOf.get(style.fill === "none" ? style.stroke : style.fill);
    } else {
      if (el === start && point && onText(el, point)) step = stepOf.get(style.color);
      if (el instanceof HTMLInputElement) step ??= stepOf.get(style.accentColor);
      step ??= stepOf.get(style.backgroundColor);
    }
    if (step) return { el, steps: [step] };
    // Something else covers whatever is behind this.
    if (style.backgroundImage !== "none" || isOpaque(style.backgroundColor)) return null;
  }
  return null;
}

/** Shows the name, token and code of whichever palette colour is pointed at, tapped or reached by keyboard. */
export function ShadeTips({ shades, children }: { shades: Shade[]; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [target, setTarget] = useState<Target | null>(null);
  const stepOf = useMemo(() => new Map(shades.map((s) => [`rgb(${hexToRgb(s.hex).join(", ")})`, s.step as number])), [shades]);

  useEffect(() => {
    if (!target) return;
    target.el.setAttribute("data-active", "");
    return () => target.el.removeAttribute("data-active");
  }, [target]);

  const show = (found: Found | null, pointer?: Point) => {
    if (!found) return setTarget(null);
    const box = root.current!.getBoundingClientRect();
    const r = found.el.getBoundingClientRect();
    const narrow = r.width <= NARROW;
    const right = r.right - box.left + GAP;
    const left = r.left - box.left - GAP;
    const middle = r.top + r.height / 2 - box.top;
    if (narrow && right + TIP_WIDTH <= box.width) return setTarget({ ...found, x: right, y: middle, side: "right" });
    if (narrow && left >= TIP_WIDTH) return setTarget({ ...found, x: left, y: middle, side: "left" });

    const at = narrow ? undefined : pointer;
    const x = Math.min(box.width - TIP_WIDTH / 2, Math.max(TIP_WIDTH / 2, (at?.clientX ?? r.left + r.width / 2) - box.left));
    const top = at?.clientY ?? r.top;
    if (top - GAP - ROW_HEIGHT * found.steps.length > HEADER) setTarget({ ...found, x, y: top - box.top - GAP, side: "above" });
    // Below, clear of the cursor as well as the point it marks.
    else setTarget({ ...found, x, y: (at ? at.clientY + GAP : r.bottom) - box.top + GAP, side: "below" });
  };

  const point = (e: React.PointerEvent) => {
    const el = e.target as Element;
    show(findShades(el, root.current!, stepOf, e), e);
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
    if (next) show(findShades(next, root.current!, stepOf));
  };

  const rows = target?.steps.map((step) => shades.find((s) => s.step === step)!) ?? [];

  return (
    <div
      ref={root}
      className="relative"
      onPointerMove={point}
      onPointerDown={point}
      // A click can recolour what was clicked, such as a switch, so look again once it has.
      onClick={(e) => {
        const el = e.target as Element;
        const at = e.detail ? { clientX: e.clientX, clientY: e.clientY } : undefined;
        requestAnimationFrame(() => root.current && show(findShades(el, root.current, stepOf, at), at));
      }}
      // A finger always leaves when it lifts, so after a tap the tip stays until the next one.
      onPointerLeave={(e) => e.pointerType !== "touch" && setTarget(null)}
      onFocus={(e) => {
        if (!e.target.matches(":focus-visible")) return;
        const first = e.target.hasAttribute("data-across") ? e.target.querySelector("[data-shade]") : e.target;
        if (first) show(findShades(first, root.current!, stepOf));
      }}
      onBlur={() => setTarget(null)}
      onKeyDown={onKeyDown}
    >
      {children}
      <div role="status" className="pointer-events-none absolute left-0 top-0 z-20" style={target ? { transform: `translate(${target.x}px, ${target.y}px)` } : undefined}>
        {target && (
          <ul
            className={`flex w-max flex-col gap-2 rounded-2xl bg-white p-2 pr-4 text-base text-neutral-950 shadow-xl ring-1 ring-black/10 ${
              {
                right: "-translate-y-1/2",
                left: "-translate-x-full -translate-y-1/2",
                above: "-translate-x-1/2 -translate-y-full",
                below: "-translate-x-1/2",
              }[target.side]
            }`}
          >
            {rows.map((shade) => (
              <li key={shade.step} className="flex items-center gap-3">
                <span className="size-11 shrink-0 rounded-xl ring-1 ring-inset ring-black/10" style={{ background: shade.hex }} />
                <span>
                  <span className="block font-semibold leading-snug">{shade.name}</span>
                  <span className="flex gap-2.5 leading-snug text-neutral-600">
                    <span>brand-{shade.step}</span>
                    <span>{shade.hex}</span>
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
