"use client";

import { useEffect, useRef, useState } from "react";
import { SideRays } from "./side-rays";

type Kind = "threads" | "grid" | "dots" | "rays";
const KINDS: Kind[] = ["threads", "grid", "dots", "rays"];
const RED = "255,51,38";

/** Follows <html data-theme>, which the theme toggle flips. */
function useTheme() {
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
 * An animated hero background, chosen at random on each page load. Every variant draws in the
 * theme's ink (white on dark, black on light) with at most a trace of the signal red.
 */
export function HeroBackdrop({ className = "" }: { className?: string }) {
  const [kind, setKind] = useState<Kind | null>(null);
  const theme = useTheme();

  // Picked after mount so the server render and the first client render agree.
  // ?bg=threads|grid|dots|rays pins one, for previewing.
  useEffect(() => {
    const forced = new URLSearchParams(window.location.search).get("bg") as Kind | null;
    setKind(forced && KINDS.includes(forced) ? forced : KINDS[Math.floor(Math.random() * KINDS.length)]);
  }, []);

  if (!kind) return null;
  return (
    <div aria-hidden data-backdrop={kind} className={`pointer-events-none absolute inset-0 -z-10 animate-[backdrop-in_1.2s_ease-out_both] ${className}`}>
      {kind === "rays" ? <SideRays intensity={0.8} /> : <CanvasBackdrop kind={kind} ink={theme === "light" ? "0,0,0" : "255,255,255"} />}
    </div>
  );
}

function CanvasBackdrop({ kind, ink }: { kind: Exclude<Kind, "rays">; ink: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      if (kind === "threads") drawThreads(ctx, w, h, t, mouse, ink);
      else if (kind === "grid") drawGrid(ctx, w, h, t, mouse, ink);
      else drawDots(ctx, w, h, t, mouse, ink);
    };

    const loop = (t: number) => {
      if (visible) draw(t);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (still) draw(0);
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    if (still) draw(0);
    else {
      window.addEventListener("pointermove", onMove, { passive: true });
      raf = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [kind, ink]);

  return (
    <canvas
      ref={ref}
      className="size-full [mask-image:radial-gradient(ellipse_80%_70%_at_50%_40%,#000_40%,transparent_100%)]"
    />
  );
}

type Mouse = { x: number; y: number };

/** Flowing lines that bend away from the pointer. One of them is red. */
function drawThreads(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, m: Mouse, ink: string) {
  const n = 22;
  const accent = Math.floor(n * 0.62);
  for (let k = 0; k < n; k++) {
    const f = k / (n - 1);
    const base = h * (0.3 + f * 0.4);
    ctx.beginPath();
    for (let x = -20; x <= w + 20; x += 10) {
      const wave = Math.sin(x * 0.0032 + t * 0.00045 + k * 0.32) * h * (0.05 + f * 0.07);
      const drift = Math.sin(x * 0.0011 - t * 0.0002 + f * 3) * h * 0.04;
      const dx = x - m.x;
      const dy = base - m.y;
      const pull = Math.exp(-(dx * dx + dy * dy) / (2 * 140 * 140)) * 46;
      const y = base + wave + drift - pull;
      if (x === -20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    const isAccent = k === accent;
    ctx.strokeStyle = isAccent ? `rgba(${RED},0.55)` : `rgba(${ink},${0.05 + f * 0.13})`;
    ctx.lineWidth = isAccent ? 1.4 : 1;
    ctx.stroke();
  }
}

/** A grid sliding slowly on the diagonal; cells near the pointer light up. */
function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, m: Mouse, ink: string) {
  const size = 56;
  const off = (t * 0.012) % size;
  ctx.lineWidth = 1;
  ctx.strokeStyle = `rgba(${ink},0.09)`;
  ctx.beginPath();
  for (let x = -size + off; x < w + size; x += size) {
    ctx.moveTo(Math.round(x) + 0.5, 0);
    ctx.lineTo(Math.round(x) + 0.5, h);
  }
  for (let y = -size + off; y < h + size; y += size) {
    ctx.moveTo(0, Math.round(y) + 0.5);
    ctx.lineTo(w, Math.round(y) + 0.5);
  }
  ctx.stroke();

  // Light the cells around the pointer, fading with distance.
  const cx = Math.floor((m.x - off) / size);
  const cy = Math.floor((m.y - off) / size);
  for (let i = -2; i <= 2; i++) {
    for (let j = -2; j <= 2; j++) {
      const d = Math.hypot(i, j);
      if (d > 2.3) continue;
      const a = 0.1 * (1 - d / 2.4);
      ctx.fillStyle = i === 0 && j === 0 ? `rgba(${RED},0.35)` : `rgba(${ink},${a})`;
      ctx.fillRect((cx + i) * size + off + 1, (cy + j) * size + off + 1, size - 1, size - 1);
    }
  }
}

/** A field of dots with rings rippling out from the pointer, or from the centre when idle. */
function drawDots(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, m: Mouse, ink: string) {
  const gap = 26;
  const ox = m.x > -1000 ? m.x : w / 2;
  const oy = m.y > -1000 ? m.y : h * 0.4;
  for (let y = gap / 2; y < h; y += gap) {
    for (let x = gap / 2; x < w; x += gap) {
      const d = Math.hypot(x - ox, y - oy);
      const wave = 0.5 + 0.5 * Math.sin(d * 0.03 - t * 0.0025);
      const fade = Math.max(0, 1 - d / Math.max(w, h));
      const r = 0.8 + wave * 1.5 * fade;
      ctx.fillStyle = `rgba(${ink},${0.08 + wave * 0.22 * fade})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
