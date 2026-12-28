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
      className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-current/10 ${className}`}
    >
      {/* Chosen by the page's theme rather than by state, so the right one shows before the script has loaded. */}
      <Sun size={20} fill="currentColor" aria-hidden className="[[data-theme=light]_&]:hidden" />
      <Moon size={20} fill="currentColor" aria-hidden className="hidden [[data-theme=light]_&]:block" />
    </button>
  );
}
