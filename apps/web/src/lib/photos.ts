"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/**
 * Curated Unsplash photos (free licence) in many colours.
 * One set per theme, used for both full-bleed backgrounds and photos inside cards. Slots on a
 * page never repeat, so give each use its own slot number.
 */
export const POOLS = {
  // Vivid colour on dark grounds: fluid art, neon, glass, ink.
  dark: [
    "photo-1712295214766-a604cc48c1e7",
    "photo-1737834495647-f60b20534b22",
    "photo-1490049350474-498de43bc885",
    "photo-1773983679454-7b3db7546d2f",
    "photo-1791139305156-600283bd6f6e",
    "photo-1674305281997-b6538532f388",
    "photo-1663275162414-64dba99065a2",
    "photo-1620121684840-edffcfc4b878",
    "photo-1688494930244-6a7d73e4010a",
    "photo-1770286267842-fa061bd9dcf6",
    "photo-1776511136064-5ccd68d98062",
    "photo-1706783594629-a8b13bd277a1",
    "photo-1600682890628-a6c96cabf048",
    "photo-1675359325864-9e55a83916f4",
    "photo-1541701494587-cb58502866ab",
  ],
  // Vivid colour on light grounds: pastel fluids, gradients, ink on white.
  light: [
    "photo-1689005047267-b9bf392f0bb8",
    "photo-1721030019872-8fc1912887a1",
    "photo-1610311911648-24d33745eb39",
    "photo-1584968163863-ce89e7a6c475",
    "photo-1659092836478-20925c9fc7ae",
    "photo-1548350896-fafc317d3ceb",
    "photo-1771787872418-bb24a19e1b59",
    "photo-1618005182384-a83a8bd57fbe",
    "photo-1770839224987-2837aaa40e92",
    "photo-1771814565091-d615660dc4a4",
    "photo-1558470598-a5dda9640f68",
    "photo-1619963258837-b83f3406cfcd",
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

/** How many times "New photo" has been pressed on this page; every slot moves along together. */
let shift = 0;
const shiftListeners = new Set<() => void>();
const shiftStore = {
  subscribe(l: () => void) {
    shiftListeners.add(l);
    return () => shiftListeners.delete(l);
  },
  get: () => shift,
  getServer: () => 0,
};

/** Move every photo on the page to the next one in its pool. */
export function nextPhoto() {
  shift++;
  shiftListeners.forEach((l) => l());
}

/**
 * The photo for a numbered slot in a pool, chosen on the client after mount (so server and
 * client render the same thing first). `?bg=n` pins slot 0 of a pool to its n-th photo, for previews.
 */
export function usePhoto(pool: Pool, slot = 0): string | null {
  const [id, setId] = useState<string | null>(null);
  const step = useSyncExternalStore(shiftStore.subscribe, shiftStore.get, shiftStore.getServer);
  useEffect(() => {
    const list = orderFor(pool);
    const raw = new URLSearchParams(window.location.search).get("bg");
    const forced = raw === null || raw === "" ? NaN : Number(raw);
    if (step === 0 && slot === 0 && Number.isInteger(forced) && forced >= 0 && forced < POOLS[pool].length) {
      setId(POOLS[pool][forced]);
    } else {
      setId(list[(slot + step) % list.length]);
    }
  }, [pool, slot, step]);
  return id;
}
