"use client";

import { X } from "lucide-react";
import { useRef, useState } from "react";
import type { ColorNotation, Shade } from "@huefont/core";
import { CopyButton } from "@/components/copy-button";
import { SHADE_EXPORTS } from "@/lib/shade-exports";

const COLOR_LABELS: Record<ColorNotation, string> = { hex: "Hex code", oklch: "OKLCH", hsl: "HSL", rgb: "RGB" };

/** The Export button and its popup: pick a format, pick how colours are written, copy the code. */
export function ExportDialog({ shades, name }: { shades: Shade[]; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const [format, setFormat] = useState(SHADE_EXPORTS[0].key);
  const [wanted, setWanted] = useState<ColorNotation>("hex");

  const current = SHADE_EXPORTS.find((e) => e.key === format)!;
  const color = current.colors.includes(wanted) ? wanted : current.colors[0];
  const code = current.build(shades, color);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="h-11 rounded-full bg-black px-5 font-semibold text-white hover:bg-neutral-800"
      >
        Export
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="export-heading"
        // Only a press that starts and ends outside closes it, so selecting code past the edge doesn't.
        onPointerDown={(e) => {
          pressedOutside.current = e.target === e.currentTarget;
        }}
        onClick={(e) => {
          if (pressedOutside.current && e.target === e.currentTarget) dialog.current?.close();
        }}
        className="m-auto h-[calc(100dvh-2rem)] max-h-none w-[calc(100%-2rem)] max-w-[77.5rem] flex-col scroll-pt-20 overflow-y-auto overscroll-contain rounded-2xl bg-white text-black backdrop:bg-black/50 backdrop:backdrop-blur-sm open:flex md:h-[34rem] md:max-h-[calc(100dvh-2rem)] md:rounded-3xl"
      >
        <div className="sticky top-0 z-10 flex shrink-0 items-center justify-between gap-4 border-b border-neutral-200 bg-white py-3 pl-4 pr-2 md:py-4 md:pl-7 md:pr-5">
          <h2 id="export-heading" className="min-w-0 font-semibold">
            Export <span className="font-normal text-graphite">· {name}</span>
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
            className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-neutral-100 focus-visible:-outline-offset-2"
          >
            <X size={22} aria-hidden />
          </button>
        </div>

        <div className="grid flex-1 grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_minmax(14rem,1fr)] md:grid-cols-[auto_auto_minmax(0,1fr)] md:grid-rows-1">
          <Choices
            legend="Format"
            options={SHADE_EXPORTS.map(({ key, label }) => [key, label])}
            value={format}
            onChange={setFormat}
            className="border-r border-neutral-200"
          />
          <Choices legend="Colour code" options={current.colors.map((c) => [c, COLOR_LABELS[c]])} value={color} onChange={setWanted} className="min-w-32 md:min-w-40" />

          <div className="relative col-span-2 bg-neutral-900 text-white md:col-span-1">
            <CopyButton
              value={code}
              label={`Copy to clipboard, ${current.label}`}
              className="absolute right-4 top-4 z-10 h-11 rounded-full bg-neutral-800 px-5 font-semibold hover:bg-neutral-700 focus-visible:outline-white md:right-6 md:top-6"
            >
              Copy to clipboard
            </CopyButton>
            {/* Beside the button where there is room, otherwise below it. */}
            <pre
              key={current.key}
              tabIndex={0}
              aria-label={`${current.label} code`}
              className="absolute inset-x-0 bottom-0 top-[4.75rem] scheme-dark overflow-auto px-4 pb-6 font-mono leading-[1.65] focus-visible:-outline-offset-4 focus-visible:outline-white md:top-[5.25rem] md:px-7 xl:top-0 xl:whitespace-pre-wrap xl:break-words xl:py-7 xl:pr-60"
            >
              <code>
                <Highlighted code={code} color={shades[2].hex} />
              </code>
            </pre>
          </div>
        </div>
      </dialog>
    </>
  );
}

function Choices<T extends string>({
  legend,
  options,
  value,
  onChange,
  className = "",
}: {
  legend: string;
  options: [T, string][];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <fieldset className={`px-4 py-3 md:px-7 md:py-6 ${className}`}>
      <legend className="sr-only">{legend}</legend>
      {options.map(([key, label]) => (
        <label
          key={key}
          className="relative flex min-h-10 cursor-pointer items-center rounded-md py-1.5 leading-tight text-graphite outline-offset-2 hover:text-black has-checked:font-semibold has-checked:text-black has-focus-visible:outline-2"
        >
          <input type="radio" name={legend} value={key} checked={key === value} onChange={() => onChange(key)} className="absolute opacity-0" />
          {label}
        </label>
      ))}
    </fieldset>
  );
}

/** Colour values take a pale shade of the palette, and punctuation steps back. */
function Highlighted({ code, color }: { code: string; color: string }) {
  // Splitting on two groups gives plain text, value, punctuation, over and over.
  const parts = code.split(/(['"]?(?:#[0-9A-F]{6}\b|\b(?:rgb|hsla?|oklch)\([^)]*\))['"]?)|([{}[\]:;,<>=/]+)/);
  return parts.map((part, i) =>
    !part ? null : i % 3 === 1 ? (
      <span key={i} style={{ color }}>
        {part}
      </span>
    ) : i % 3 === 2 ? (
      <span key={i} className="text-neutral-400">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
