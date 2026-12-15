"use client";

import { Check, Download } from "lucide-react";
import { useMemo, useState } from "react";
import type { AssetReport, AssetType } from "@huefont/core";
import { downloadZip, proxied } from "@/lib/api";
import { SectionHeading } from "./section-heading";

const FILTERS: { key: "all" | AssetType; label: string }[] = [
  { key: "all", label: "All" },
  { key: "logo", label: "Logos" },
  { key: "icon", label: "Favicons" },
  { key: "svg", label: "SVG" },
  { key: "image", label: "Images" },
  { key: "social", label: "Social" },
  { key: "background", label: "Backgrounds" },
];

const FOLDER: Record<AssetType, string> = {
  logo: "logos",
  icon: "favicons",
  svg: "svg",
  image: "images",
  social: "social",
  background: "backgrounds",
};

export function AssetsSection({ assets, zipName }: { assets: AssetReport[]; zipName: string }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: assets.length };
    for (const a of assets) c[a.type] = (c[a.type] ?? 0) + 1;
    return c;
  }, [assets]);
  const visible = filter === "all" ? assets : assets.filter((a) => a.type === filter);

  const toggle = (url: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(url)) next.delete(url);
      else next.add(url);
      return next;
    });

  const downloadSelected = async () => {
    const chosen = assets.filter((a) => selected.has(a.url));
    setBusy(true);
    setMessage(null);
    try {
      await downloadZip({ name: `${zipName}-assets`, assets: chosen.map((a) => ({ url: a.url, name: a.name, folder: FOLDER[a.type] })) });
      setMessage(`Downloaded ${chosen.length} file${chosen.length === 1 ? "" : "s"}.`);
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="assets" aria-labelledby="assets-heading" className="scroll-mt-6">
      <SectionHeading id="assets-heading" title="Assets" count={assets.length}>
        {selected.size > 0 && (
          <>
            <button type="button" onClick={() => setSelected(new Set())} className="px-2 py-2 text-sm underline underline-offset-4">
              Clear selection
            </button>
            <button
              type="button"
              onClick={downloadSelected}
              disabled={busy}
              className="rounded-full bg-ink px-4 py-2 text-sm text-sheet disabled:opacity-60"
            >
              {busy ? "Preparing ZIP…" : `Download ${selected.size} selected`}
            </button>
          </>
        )}
      </SectionHeading>
      {message && (
        <p role="status" className="-mt-3 mb-4 text-sm">
          {message}
        </p>
      )}

      {assets.length === 0 ? (
        <p className="text-graphite">No images, logos or icons found.</p>
      ) : (
        <>
          <div role="tablist" aria-label="Filter assets" className="mb-5 flex flex-wrap gap-1">
            {FILTERS.filter((f) => counts[f.key]).map((f) => (
              <button
                key={f.key}
                role="tab"
                aria-selected={filter === f.key}
                onClick={() => setFilter(f.key)}
                className={`rounded-full px-3 py-1.5 text-sm ${filter === f.key ? "bg-ink text-sheet" : "hover:bg-well"}`}
              >
                {f.label} <span className="numeric opacity-70">{counts[f.key]}</span>
              </button>
            ))}
          </div>

          <ul className="grid grid-cols-2 gap-px border border-ink bg-ink sm:grid-cols-3 xl:grid-cols-4">
            {visible.map((a) => {
              const isSelected = selected.has(a.url);
              return (
                <li key={a.url} className="flex flex-col bg-sheet">
                  <button
                    type="button"
                    onClick={() => toggle(a.url)}
                    aria-pressed={isSelected}
                    aria-label={`${isSelected ? "Deselect" : "Select"} ${a.name}`}
                    className={`checker relative flex aspect-[4/3] items-center justify-center overflow-hidden p-4 ${isSelected ? "outline-[3px] -outline-offset-[3px] outline-ink" : ""}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={proxied(a.url)}
                      alt={a.alt ?? ""}
                      loading="lazy"
                      className="max-h-full max-w-full object-contain"
                      onError={(e) => {
                        e.currentTarget.style.visibility = "hidden";
                      }}
                    />
                    <span
                      aria-hidden
                      className={`absolute top-2 left-2 flex size-5 items-center justify-center rounded-[3px] border border-ink ${
                        isSelected ? "bg-ink text-sheet" : "bg-sheet"
                      }`}
                    >
                      {isSelected && <Check size={13} strokeWidth={2.75} />}
                    </span>
                  </button>
                  <div className="flex items-center gap-2 border-t border-ink px-3 py-2 text-xs">
                    <div className="min-w-0 flex-1">
                      <p className="truncate" title={a.name}>
                        {a.name}
                      </p>
                      <p className="numeric text-graphite">
                        {FILTERS.find((f) => f.key === a.type)?.label.replace(/s$/, "")}
                        {a.width && a.height ? `, ${a.width}×${a.height}` : ""}
                      </p>
                    </div>
                    <a
                      href={a.svg ? a.url : proxied(a.url, { download: true, name: a.name })}
                      download={a.name.includes(".") ? a.name : `${a.name}.svg`}
                      aria-label={`Download ${a.name}`}
                      className="p-1 text-graphite hover:text-ink"
                    >
                      <Download size={15} strokeWidth={1.75} aria-hidden />
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 max-w-[70ch] text-xs text-graphite">
            Logos and images belong to their owners. Use them for reference, mockups and pitches, not as your own branding.
          </p>
        </>
      )}
    </section>
  );
}
