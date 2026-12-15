"use client";

/** Smooth-scroll to an in-page anchor (or top for `/`) when already on `/`, respecting reduced motion. */
export function handleHashLinkClick(e: React.MouseEvent<HTMLAnchorElement>, href: string): void {
  if (typeof window === "undefined" || window.location.pathname !== "/") return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hashIndex = href.indexOf("#");

  if (hashIndex < 0) {
    if (href === "/" && window.scrollY > 0) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      window.history.replaceState(null, "", "/");
    }
    return;
  }

  const id = href.slice(hashIndex + 1);
  const target = document.getElementById(id);
  if (!target) return;
  e.preventDefault();
  target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  window.history.replaceState(null, "", `/#${id}`);
}
