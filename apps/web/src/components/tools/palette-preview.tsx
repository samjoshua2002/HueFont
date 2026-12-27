"use client";

import { useRef, useState } from "react";
import { textOn, type Shade } from "@huefont/core";
import { Cards } from "./preview/cards";
import { Apps, Branding, Charts, Components, Dashboard, Gradients, Headings, Logos, Website } from "./preview/scenes";
import { ShadeTips } from "./preview/shade-tip";

const SCENES: { name: string; Scene: React.ComponentType<{ shades: Shade[] }> }[] = [
  { name: "Cards", Scene: Cards },
  { name: "Website", Scene: Website },
  { name: "Branding", Scene: Branding },
  { name: "Dashboard", Scene: Dashboard },
  { name: "Components", Scene: Components },
  { name: "Apps", Scene: Apps },
  { name: "Charts", Scene: Charts },
  { name: "Gradients", Scene: Gradients },
  { name: "Logos", Scene: Logos },
  { name: "Headings", Scene: Headings },
];

/** Sample designs dressed in the generated shades, one kind per tab. */
export function PalettePreview({ shades }: { shades: Shade[] }) {
  const [current, setCurrent] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const { Scene } = SCENES[current];
  // --brand-N is the shade, --on-brand-N the text colour that passes AA on it.
  const vars = Object.fromEntries(
    shades.flatMap((s) => [
      [`--brand-${s.step}`, s.hex],
      [`--on-brand-${s.step}`, textOn(s.hex)],
    ]),
  ) as React.CSSProperties;

  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = SCENES.length - 1;
    const next = { ArrowLeft: current ? current - 1 : last, ArrowRight: current < last ? current + 1 : 0, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setCurrent(next);
    tabs.current[next]?.focus();
  };

  return (
    <div style={vars}>
      <div role="tablist" aria-label="Preview type" onKeyDown={onKeyDown} className="-mx-5 mb-5 flex gap-6 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {SCENES.map(({ name }, i) => (
          <button
            key={name}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            id={`preview-tab-${name}`}
            type="button"
            role="tab"
            aria-selected={i === current}
            aria-controls="preview-panel"
            tabIndex={i === current ? 0 : -1}
            onClick={() => setCurrent(i)}
            className={`h-11 shrink-0 border-b-2 text-base focus-visible:-outline-offset-2 ${i === current ? "border-black font-semibold" : "border-transparent text-graphite hover:text-black"}`}
          >
            {name}
          </button>
        ))}
      </div>
      <div id="preview-panel" role="tabpanel" aria-labelledby={`preview-tab-${SCENES[current].name}`} className="text-neutral-950">
        <ShadeTips key={current} shades={shades}>
          <Scene shades={shades} />
        </ShadeTips>
      </div>
      <p className="mt-4 text-sm text-graphite">
        Sample content and figures. Photos from{" "}
        <a href="https://unsplash.com/?utm_source=huefont&utm_medium=referral" target="_blank" rel="noreferrer" className="underline underline-offset-4">
          Unsplash
        </a>
        .
      </p>
    </div>
  );
}
