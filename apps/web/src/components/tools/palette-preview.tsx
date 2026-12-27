"use client";

import { useState } from "react";
import { CircleAlert, CircleCheck, TriangleAlert, type LucideIcon } from "lucide-react";
import { textOn, type ShadeScales, type ShadeStep } from "@huefont/core";

const ORDERS = [
  ["Mon", 32],
  ["Tue", 45],
  ["Wed", 38],
  ["Thu", 61],
  ["Fri", 74],
  ["Sat", 52],
  ["Sun", 27],
] as const;
const CHART_MAX = 80;

/** A small interface dressed in the generated shades: a card, buttons in each style, and a chart. */
export function PalettePreview({ scales }: { scales: ShadeScales }) {
  const shade = (name: keyof ShadeScales, step: ShadeStep) => scales[name].find((s) => s.step === step)!.hex;
  const vars = Object.fromEntries(
    Object.entries(scales).flatMap(([name, shades]) => shades.map((s) => [`--${name}-${s.step}`, s.hex])),
  );
  const style = {
    ...vars,
    "--on-brand": textOn(shade("brand", 600)),
    "--on-brand-hover": textOn(shade("brand", 700)),
    "--on-error": textOn(shade("error", 600)),
  } as React.CSSProperties;

  return (
    <div
      style={style}
      className="grid grid-cols-1 gap-5 rounded-2xl border border-[var(--neutral-200)] bg-[var(--neutral-50)] p-4 text-[var(--neutral-950)] sm:p-6 lg:grid-cols-3"
    >
      <article className="flex flex-col rounded-2xl border border-[var(--neutral-200)] bg-white p-5">
        <span className="self-start rounded-full bg-[var(--brand-100)] px-3 py-1 text-[13px] font-semibold text-[var(--brand-800)]">Team plan</span>
        <h3 className="mt-4 text-lg font-semibold">Everything in one place</h3>
        <p className="mt-1.5 text-sm text-[var(--neutral-700)]">
          Shared libraries, unlimited projects and a history of every change. Cancel at any time.
        </p>
        <ul className="mt-5 flex flex-wrap gap-2">
          <Badge icon={CircleCheck} className="bg-[var(--success-100)] text-[var(--success-800)]">Active</Badge>
          <Badge icon={TriangleAlert} className="bg-[var(--warning-100)] text-[var(--warning-800)]">Renews soon</Badge>
          <Badge icon={CircleAlert} className="bg-[var(--error-100)] text-[var(--error-800)]">Card expired</Badge>
        </ul>
      </article>

      <div className="rounded-2xl border border-[var(--neutral-200)] bg-white p-5">
        <h3 className="text-lg font-semibold">Buttons</h3>
        <div className="mt-4 flex flex-wrap gap-2.5 [&>button]:h-11 [&>button]:rounded-xl [&>button]:px-4 [&>button]:text-sm [&>button]:font-semibold [&>button]:transition-colors">
          <button type="button" className="bg-[var(--brand-600)] text-[var(--on-brand)] hover:bg-[var(--brand-700)] hover:text-[var(--on-brand-hover)]">
            Primary
          </button>
          <button type="button" className="bg-[var(--brand-100)] text-[var(--brand-800)] hover:bg-[var(--brand-200)]">
            Secondary
          </button>
          <button type="button" className="border border-[var(--neutral-400)] text-[var(--neutral-800)] hover:bg-[var(--neutral-100)]">
            Outline
          </button>
          <button type="button" className="text-[var(--brand-700)] underline underline-offset-4 hover:bg-[var(--brand-50)]">
            Text
          </button>
          <button type="button" className="bg-[var(--error-600)] text-[var(--on-error)] hover:bg-[var(--error-700)]">
            Delete
          </button>
          <button type="button" disabled className="cursor-not-allowed bg-[var(--neutral-100)] text-[var(--neutral-500)]">
            Disabled
          </button>
        </div>
      </div>

      <OrdersChart />
    </div>
  );
}

function Badge({ icon: Icon, className, children }: { icon: LucideIcon; className: string; children: React.ReactNode }) {
  return (
    <li className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-semibold ${className}`}>
      <Icon size={14} strokeWidth={2} aria-hidden />
      {children}
    </li>
  );
}

function OrdersChart() {
  const [active, setActive] = useState<number | null>(null);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = ORDERS.length - 1;
    const at = active ?? 0;
    const next = { ArrowLeft: Math.max(0, at - 1), ArrowRight: Math.min(last, at + 1), Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
  };

  return (
    <figure className="flex flex-col rounded-2xl border border-[var(--neutral-200)] bg-white p-5">
      <figcaption>
        <h3 className="text-lg font-semibold">Orders this week</h3>
        <p className="text-sm text-[var(--neutral-700)]">Sample data</p>
      </figcaption>

      <div
        tabIndex={0}
        role="img"
        aria-label={`Bar chart of orders per day. ${ORDERS.map(([day, n]) => `${day} ${n}`).join(", ")}. Move between days with the arrow keys.`}
        onKeyDown={onKeyDown}
        onFocus={() => setActive((a) => a ?? 0)}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
        className="mt-9 flex h-32 border-b border-[var(--neutral-400)]"
      >
        {ORDERS.map(([day, n], i) => (
          <div key={day} onPointerEnter={() => setActive(i)} onPointerDown={() => setActive(i)} className="flex h-full flex-1 items-end justify-center">
            <div
              className={`relative w-3/5 max-w-6 rounded-t transition-colors ${active === i ? "bg-[var(--brand-800)]" : "bg-[var(--brand-600)]"}`}
              style={{ height: `${(n / CHART_MAX) * 100}%` }}
            >
              {active === i && (
                <span className="absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-[var(--neutral-950)] px-2 py-1 text-xs font-semibold text-white">
                  {n} orders
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      <div aria-hidden className="mt-1.5 flex text-xs text-[var(--neutral-700)]">
        {ORDERS.map(([day]) => (
          <span key={day} className="flex-1 text-center">
            {day}
          </span>
        ))}
      </div>
      <p aria-live="polite" className="sr-only">
        {active !== null && `${ORDERS[active][0]}, ${ORDERS[active][1]} orders`}
      </p>
    </figure>
  );
}
