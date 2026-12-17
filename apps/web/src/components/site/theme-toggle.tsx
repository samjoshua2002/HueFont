"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export type Theme = "dark" | "light";
const KEY = "huefont-theme";

/** Runs before the page paints (see the root layout), so a saved light theme never flashes dark. */
export const themeScript = `try{var t=localStorage.getItem("${KEY}");document.documentElement.dataset.theme=t==="light"?"light":"dark"}catch(e){document.documentElement.dataset.theme="dark"}`;

/** Switches the site between its dark and light looks and remembers the choice on this device. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
  }, []);

  const next: Theme = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => {
        const apply = () => {
          document.documentElement.dataset.theme = next;
          setTheme(next);
        };
        try {
          localStorage.setItem(KEY, next);
        } catch {}
        // Cross-fade between themes where the browser supports it, unless motion is turned off.
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
        if (doc.startViewTransition && !reduce) doc.startViewTransition(apply);
        else apply();
      }}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-current/25 transition-colors hover:bg-current/10 ${className}`}
    >
      {theme === "dark" ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
    </button>
  );
}
