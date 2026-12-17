"use client";

import { useState } from "react";
import { type Pool, photoSrcSet, photoUrl, usePhoto } from "@/lib/photos";

/** A decorative photo from a pool slot that fades in once loaded. Fills its parent. */
export function StockPhoto({ pool = "art", slot, sizes = "50vw", className = "" }: { pool?: Pool; slot: number; sizes?: string; className?: string }) {
  const id = usePhoto(pool, slot);
  const [loaded, setLoaded] = useState<string | null>(null);
  return (
    <div aria-hidden className={`overflow-hidden bg-neutral-900 ${className}`}>
      {id && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={id}
          src={photoUrl(id, 1200)}
          srcSet={photoSrcSet(id)}
          sizes={sizes}
          alt=""
          loading="lazy"
          onLoad={() => setLoaded(id)}
          className={`size-full object-cover transition-[opacity,transform] duration-700 ease-out group-hover:scale-105 ${loaded === id ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}
