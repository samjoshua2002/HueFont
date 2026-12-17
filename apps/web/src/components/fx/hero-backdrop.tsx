"use client";

import { useEffect, useState } from "react";
import { extractPalette, paletteStore, publishAccent } from "@/lib/accent";
import { photoSrcSet, photoUrl, usePhoto } from "@/lib/photos";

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
      {/* bg-black is the page colour in either theme inside .surface-dark. Phones get an extra wash: text covers more of the photo there. */}
      <div className="absolute inset-0 bg-black/35 sm:hidden" />
      <div
        className={`absolute inset-0 bg-gradient-to-b ${
          theme === "light" ? "from-black/55 via-black/40 to-black" : "from-black/50 via-black/40 to-black"
        }`}
      />
    </div>
  );
}
