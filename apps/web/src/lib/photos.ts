"use client";

import { useEffect, useState } from "react";

/**
 * Curated Unsplash photos (free licence) in the site's red, black and white.
 * - dark / light: full-bleed backgrounds for each theme
 * - art: imagery inside cards and panels, used in either theme
 */
export const POOLS = {
  dark: [
    "photo-1614852207233-e8d771f8e9fc",
    "photo-1708457753320-02e52a276a80",
    "photo-1499382926300-90a93d2d9990",
    "photo-1656926208217-8e933d05160f",
    "photo-1621251776263-67ef97662160",
    "photo-1637275075469-08fa9f2e511f",
    "photo-1622318614813-8f27b0ae8ce3",
    "photo-1673347765440-ce248bebc94d",
  ],
  // Mostly white with small red and black details. Big red areas turn pink under a white wash.
  light: [
    "photo-1553487856-471fbdf14cd0",
    "photo-1624334823455-d666b43c36c1",
    "photo-1588345921523-c2dcdb7f1dcd",
    "photo-1588345921586-7408ea1b2c3c",
    "photo-1588345921489-f61ad896c562",
    "photo-1707336862166-1e483cfa5c92",
    "photo-1584610559454-14c70cd3b869",
  ],
  art: [
    "photo-1614852207233-e8d771f8e9fc",
    "photo-1708457753320-02e52a276a80",
    "photo-1499382926300-90a93d2d9990",
    "photo-1656926208217-8e933d05160f",
    "photo-1621251776263-67ef97662160",
    "photo-1543421189-b53281ee444b",
    "photo-1658965516394-7e0e6572dbfe",
    "photo-1634331949448-da9a7a22dbb9",
    "photo-1553487856-471fbdf14cd0",
    "photo-1709625862266-014ef072fd93",
    "photo-1735454164584-74e27a02fcb0",
    "photo-1638438134099-a91e5373aaf0",
  ],
} as const;

export type Pool = keyof typeof POOLS;

export const photoUrl = (id: string, w: number) => `https://images.unsplash.com/${id}?w=${w}&q=75&auto=format&fit=crop`;
export const photoSrcSet = (id: string, widths = [640, 1200, 2000]) => widths.map((w) => `${photoUrl(id, w)} ${w}w`).join(", ");

/** One shuffled order per pool per page load, so slots on a page never repeat. */
const orders: Partial<Record<Pool, string[]>> = {};

function orderFor(pool: Pool): string[] {
  const existing = orders[pool];
  if (existing) return existing;
  const list = [...POOLS[pool]];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  // Never open with the photo the previous load opened with.
  try {
    const key = `huefont-photo-${pool}`;
    const last = sessionStorage.getItem(key);
    if (list.length > 1 && list[0] === last) list.push(list.shift()!);
    sessionStorage.setItem(key, list[0]);
  } catch {
    /* storage unavailable: plain shuffle is fine */
  }
  orders[pool] = list;
  return list;
}

/**
 * The photo for a numbered slot in a pool, chosen on the client after mount (so server and
 * client render the same thing first). `?bg=n` pins slot 0 of a pool to its n-th photo, for previews.
 */
export function usePhoto(pool: Pool, slot = 0): string | null {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    const list = orderFor(pool);
    const raw = new URLSearchParams(window.location.search).get("bg");
    const forced = raw === null || raw === "" ? NaN : Number(raw);
    if (slot === 0 && Number.isInteger(forced) && forced >= 0 && forced < POOLS[pool].length) {
      setId(POOLS[pool][forced]);
    } else {
      setId(list[slot % list.length]);
    }
  }, [pool, slot]);
  return id;
}
