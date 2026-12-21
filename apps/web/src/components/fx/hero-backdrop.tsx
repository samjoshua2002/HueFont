"use client";

import { useEffect, useState } from "react";
import { extractPalette, paletteStore, publishAccent } from "@/lib/accent";
import { markBroken, photoSrcSet, photoUrl, usePhoto } from "@/lib/photos";

/** Follows <html data-theme>, which the theme toggle flips. */
export function useTheme() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  useEffect(() => {
    const el = document.documentElement;
    const read = () => setTheme(el.dataset.theme === "light" ? "light" : "dark");
    read();
    const mo = new MutationObserver(read);
    mo.observe(el, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);
  return theme;
}

/**
 * A full-bleed photo behind a header, from the current theme's pool. Each slot on a page gets a
 * different photo, and the order changes on every load. A wash of the page colour keeps text readable.
 */
export function HeroBackdrop({ className = "", slot = 0 }: { className?: string; slot?: number }) {
  const theme = useTheme();
  const id = usePhoto(theme, slot);
  const [loaded, setLoaded] = useState<string | null>(null);

  if (!id) return null;
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={id}
        src={photoUrl(id, 2000)}
        srcSet={photoSrcSet(id, [1200, 2000, 2800])}
        sizes="50vw"
        alt=""
        fetchPriority={slot === 0 ? "high" : "auto"}
        crossOrigin="anonymous"
        onError={() => id && markBroken(id)}
        onLoad={(e) => {
          setLoaded(id);
          if (slot === 0) {
            publishAccent(e.currentTarget);
            paletteStore.set(extractPalette(e.currentTarget));
          }
        }}
        className={`size-full scale-[1.2] object-cover blur-[10px] saturate-[1.15] transition-[opacity,transform] duration-[1400ms] ease-out ${
          loaded === id ? "scale-[1.12] opacity-100" : "opacity-0"
        }`}
      />
      {/* An even, see-through layer of the page colour over the whole photo (bg-black is the page colour in
          either theme inside .surface-dark), so text reads anywhere on it; then a fade into the page at the bottom. */}
      <div className={`absolute inset-0 ${theme === "light" ? "bg-black/50 max-sm:bg-black/65" : "bg-black/45 max-sm:bg-black/60"}`} />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black to-transparent" />
    </div>
  );
}
