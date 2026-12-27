"use client";

import { useState } from "react";
import { CopyButton } from "@/components/copy-button";

export interface ExportOption {
  key: string;
  label: string;
  code: string;
}

/** Colour tokens as code: pick a format, read it, copy it. */
export function ExportPanel({ options, className = "" }: { options: ExportOption[]; className?: string }) {
  const [format, setFormat] = useState(options[0].key);
  const current = options.find((o) => o.key === format) ?? options[0];

  return (
    <div className={`border border-ink bg-sheet ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink px-4 py-3">
        <div role="group" aria-label="Export format" className="flex flex-wrap gap-1">
          {options.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              aria-pressed={format === key}
              onClick={() => setFormat(key)}
              className={`rounded-full px-3 py-1.5 text-sm ${format === key ? "bg-ink text-sheet" : "hover:bg-well"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <CopyButton value={current.code} label={`Copy palette as ${current.label}`} className="rounded-full border border-ink px-4 py-1.5 text-sm hover:bg-ink hover:text-sheet">
          Copy
        </CopyButton>
      </div>
      <pre tabIndex={0} aria-label={`${current.label} code`} className="max-h-72 overflow-auto p-4 text-xs leading-relaxed focus-visible:-outline-offset-2">
        <code>{current.code}</code>
      </pre>
    </div>
  );
}
