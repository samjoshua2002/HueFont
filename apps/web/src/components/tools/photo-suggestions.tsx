"use client";

import { useEffect, useState } from "react";
import { API_URL } from "@/lib/api";

/** Website use cases. Keys match the API; each is searched with keywords tuned for site imagery. */
export const PHOTO_THEMES = [
  { key: "hero", label: "Hero backgrounds" },
  { key: "abstract", label: "Abstract and gradients" },
  { key: "workspace", label: "Workspace" },
  { key: "technology", label: "Technology" },
  { key: "people", label: "People and teams" },
  { key: "product", label: "Product flat lays" },
  { key: "architecture", label: "Architecture" },
  { key: "nature", label: "Nature" },
] as const;
export type PhotoTheme = (typeof PHOTO_THEMES)[number]["key"];

interface Photo {
  id: string;
  distance: number;
  swatches: string[];
  width: number;
  height: number;
  alt: string;
  thumb: string;
  full: string;
  page: string;
  author: string;
  authorUrl: string;
}

const UNSPLASH = "https://unsplash.com/?utm_source=huefont&utm_medium=referral";

function closeness(distance: number) {
  if (distance < 20) return "Great match";
  if (distance < 30) return "Good match";
  return "Loose match";
}

/**
 * Unsplash photos that match a whole palette: searched by the palette's main hues, then ranked by how
 * well each photo's colour map (its BlurHash) covers the palette. No AI.
 */
export function PhotoSuggestions({ colors, onUse }: { colors: string[]; onUse?: (url: string, name: string) => void }) {
  const [attempt, setAttempt] = useState(0);
  const key = colors.map((c) => c.slice(1)).join(",");
  const [theme, setTheme] = useState<PhotoTheme>("hero");
  const [state, setState] = useState<{ status: "loading" | "done" | "error"; photos: Photo[]; error?: string }>({
    status: "loading",
    photos: [],
  });

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setState((s) => ({ ...s, status: "loading" }));
      try {
        const res = await fetch(`${API_URL}/v1/photos?${new URLSearchParams({ colors: key, theme })}`, {
          signal: controller.signal,
        });
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Couldn't load photos.");
        setState({ status: "done", photos: body.photos });
      } catch (err) {
        if (controller.signal.aborted) return;
        const message = err instanceof TypeError ? "Couldn't reach HueFont's server. Check your connection and try again." : (err as Error).message;
        setState({ status: "error", photos: [], error: message });
      }
    }, 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [key, theme, attempt]);

  return (
    <section aria-labelledby="photos-heading" className="border-t border-black pt-7">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id="photos-heading" className="display text-[1.9rem]">
          Photos that match your palette
        </h2>
        <p className="text-sm text-graphite">
          From{" "}
          <a href={UNSPLASH} target="_blank" rel="noreferrer" className="underline underline-offset-4">
            Unsplash
          </a>
          , ranked by how well each one fits all {colors.length} colours.
        </p>
      </div>

      <div role="group" aria-label="Photo theme" className="mt-4 flex flex-wrap gap-2">
        {PHOTO_THEMES.map((t) => (
          <button
            key={t.key}
            type="button"
            aria-pressed={t.key === theme}
            onClick={() => setTheme(t.key)}
            className={`h-9 rounded-full px-4 text-sm ${
              t.key === theme ? "btn-img font-semibold" : "border border-rule transition-colors hover:border-[var(--img-accent,currentColor)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {state.status === "error" ? (
        <div role="alert" className="mt-6 flex flex-wrap items-center gap-4">
          <p className="text-graphite">{state.error}</p>
          <button type="button" onClick={() => setAttempt((n) => n + 1)} className="h-10 rounded-xl border border-black px-4 font-semibold">
            Try again
          </button>
        </div>
      ) : (
        <ul
          aria-busy={state.status === "loading"}
          className={`mt-5 grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-5 transition-opacity ${
            state.status === "loading" ? "opacity-50" : ""
          }`}
        >
          {state.photos.length === 0 && state.status === "loading"
            ? Array.from({ length: 8 }, (_, i) => (
                <li key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-booth" />
              ))
            : state.photos.map((p) => {
                const use = () => onUse?.(p.full, `Unsplash photo by ${p.author}`);
                return (
                  <li key={p.id} className="flex flex-col gap-2">
                    <div className="group relative overflow-hidden rounded-2xl" style={{ background: p.swatches[0] }}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- Unsplash requires hotlinking its own URLs */}
                      <img src={p.thumb} alt={p.alt} loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                      {onUse && (
                        <button
                          type="button"
                          onClick={use}
                          aria-label={`Pick colours from ${p.alt}`}
                          className="absolute inset-0 cursor-pointer"
                        />
                      )}
                      {/* Credit sits on the photo and shows on hover or focus, as Unsplash asks for attribution. */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-gradient-to-t from-black/80 to-transparent px-3 pb-3 pt-10 text-xs text-white opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                        {onUse && <span className="font-semibold">Click to pick colours from this photo</span>}
                        <span className="pointer-events-auto">
                          <a href={p.authorUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                            {p.author}
                          </a>{" "}
                          on{" "}
                          <a href={UNSPLASH} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                            Unsplash
                          </a>
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-[13px]">
                      <span className="flex h-3.5 w-16 shrink-0 overflow-hidden rounded-full ring-1 ring-inset ring-black/10" title={p.swatches.join(", ")}>
                        {p.swatches.map((c) => (
                          <span key={c} className="flex-1" style={{ background: c }} />
                        ))}
                      </span>
                      <span className="text-graphite">{closeness(p.distance)}</span>
                      <a
                        href={`${API_URL}/v1/photos/${p.id}/download?${new URLSearchParams({ name: p.author })}`}
                        download={`unsplash-${p.id}.jpg`}
                        className="ml-auto font-semibold underline underline-offset-2"
                        aria-label={`Download photo by ${p.author}`}
                      >
                        Download
                      </a>
                    </div>
                  </li>
                );
              })}
        </ul>
      )}
    </section>
  );
}
