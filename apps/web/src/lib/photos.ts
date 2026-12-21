"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/**
 * Curated Unsplash photos (free licence), one set per theme, grouped into colour families.
 * Each visit picks one family, so every photo on the page shares a colour (the header photo, the
 * cards, the footer); the next visit, or "New photo", moves to another family. Slots on a page
 * never repeat, so give each use its own slot number.
 */
export const POOLS = {
  dark: {
    warm: [
      "photo-1620121684840-edffcfc4b878",
      "photo-1675359325864-9e55a83916f4",
      "photo-1654676066221-500d63a81951",
      "photo-1709557992576-b05c4b0eb847",
      "photo-1655016025526-2332e56ab8f6",
      "photo-1573869522166-0eed5b27f2d6",
      "photo-1662330357283-93ab0a0c4843",
      "photo-1635423867647-074d3df5f0ce",
      "photo-1619286627925-634cddbafcbf",
    ],
    violet: [
      "photo-1776511136064-5ccd68d98062",
      "photo-1602981256888-244edc1f444f",
      "photo-1602979082099-7971376fce79",
      "photo-1655292339285-f312d5fb485e",
      "photo-1608065243748-00c6001ba03c",
      "photo-1658937364065-60f3f6818724",
      "photo-1579547945156-1f19a38202b5",
      "photo-1719090024421-f29c83ab4034",
      "photo-1706512199216-0e9fe07bca27",
    ],
    green: [
      "photo-1591981864041-afda2ddf5031",
      "photo-1591981901345-873e577ff5ff",
      "photo-1634976276568-9ea10353a8cd",
      "photo-1591981901350-797e798dbdd8",
      "photo-1521713510747-75b634644582",
      "photo-1636011497948-13d7aaa84f31",
      "photo-1702034748753-6af587188286",
      "photo-1609668787753-3ac7fe840efc",
      "photo-1636119429637-3c21657b3844",
    ],
  },
  light: {
    blue: [
      "photo-1721030019872-8fc1912887a1",
      "photo-1635776063328-153b13e3c245",
      "photo-1618397746666-63405ce5d015",
      "photo-1615715494651-a15832fc0fd5",
      "photo-1707305639760-477e8052c037",
      "photo-1615715410082-5bffb239d5e5",
      "photo-1615715874896-dd7052d3dee6",
      "photo-1702285566327-2df5bc5b4e67",
      "photo-1656926208209-a7528af41f02",
      "photo-1660254149750-f31f1c59a86b",
      "photo-1615714881212-676de6e1b538",
    ],
    pink: [
      "photo-1584968163863-ce89e7a6c475",
      "photo-1610311911648-24d33745eb39",
      "photo-1708991439993-19916e23d238",
      "photo-1617957772039-694195b83a35",
      "photo-1651860845501-5f7bb3bf8c81",
      "photo-1614283252399-085bca0575f0",
      "photo-1663725143572-158403ee3c06",
      "photo-1614285653636-af3191aa94bd",
      "photo-1617957743119-58f49f264188",
    ],
    mint: [
      "photo-1642754389554-50ec2f21a513",
      "photo-1654027533986-9252ac069794",
      "photo-1661092133357-e50572adedc1",
      "photo-1661092133234-b96b766ccda1",
      "photo-1661092133239-2a2cece1da0e",
      "photo-1657215374010-786fefd1dbbc",
      "photo-1656248396925-ec086a35c568",
      "photo-1651488829517-95af02975dd5",
      "photo-1587044479693-522f30058d2c",
    ],
  },
} as const;

export type Pool = keyof typeof POOLS;

export const photoUrl = (id: string, w: number) => `https://images.unsplash.com/${id}?w=${w}&q=75&auto=format&fit=crop`;
export const photoSrcSet = (id: string, widths = [640, 1200, 2000]) => widths.map((w) => `${photoUrl(id, w)} ${w}w`).join(", ");

function shuffle<T>(list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

type Family = { name: string; ids: string[] };

/** One order per pool per page load: the families in a shuffled order, each family's photos shuffled. */
const orders: Partial<Record<Pool, Family[]>> = {};

function orderFor(pool: Pool): Family[] {
  const existing = orders[pool];
  if (existing) return existing;
  const families = shuffle(Object.entries(POOLS[pool]).map(([name, ids]) => ({ name, ids: shuffle([...ids] as string[]) })));
  // Never open with the family the previous load opened with.
  try {
    const key = `huefont-family-${pool}`;
    if (families.length > 1 && families[0].name === sessionStorage.getItem(key)) families.push(families.shift()!);
    sessionStorage.setItem(key, families[0].name);
  } catch {
    /* storage unavailable: a plain shuffle is fine */
  }
  orders[pool] = families;
  return families;
}

/** How many times "New photo" has been pressed on this page; the whole page moves to the next family. */
let shift = 0;
const shiftListeners = new Set<() => void>();
const shiftStore = {
  subscribe(l: () => void) {
    shiftListeners.add(l);
    return () => shiftListeners.delete(l);
  },
  get: () => shift * 1000 + broken.size,
  getServer: () => 0,
};

/** Pages use slots 0 to 8; photos after that in a family are spares. */
const SLOTS_IN_USE = 9;

/** Photos that failed to load in this browser; their slots move on to the next photo in the family. */
const broken = new Set<string>();

/** Call from an <img> onError: every slot showing this photo switches to another one of the same colour. */
export function markBroken(id: string) {
  if (broken.has(id)) return;
  broken.add(id);
  shiftListeners.forEach((l) => l());
}

/** Move every photo on the page to the next colour family. */
export function nextPhoto() {
  shift++;
  shiftListeners.forEach((l) => l());
}

/**
 * The photo for a numbered slot, chosen on the client after mount (so server and client render the
 * same thing first). `?bg=n` pins slot 0 to the n-th photo of the pool, for previews.
 */
export function usePhoto(pool: Pool, slot = 0): string | null {
  const [id, setId] = useState<string | null>(null);
  const step = useSyncExternalStore(shiftStore.subscribe, shiftStore.get, shiftStore.getServer);
  useEffect(() => {
    const families = orderFor(pool);
    const family = families[Math.floor(step / 1000) % families.length].ids;
    const raw = new URLSearchParams(window.location.search).get("bg");
    const forced = raw === null || raw === "" ? NaN : Number(raw);
    const all = Object.values(POOLS[pool]).flat() as string[];
    if (step === 0 && slot === 0 && Number.isInteger(forced) && forced >= 0 && forced < all.length) {
      setId(all[forced]);
    } else {
      // A photo that failed to load is replaced by a spare one (beyond the slots pages use), then by any
      // other that loads; if the whole family failed, show nothing.
      const n = family.length;
      const order = [slot % n, ...Array.from({ length: n }, (_, k) => (SLOTS_IN_USE + k) % n)];
      setId(order.map((i) => family[i]).find((p) => !broken.has(p)) ?? null);
    }
  }, [pool, slot, step]);
  return id;
}
