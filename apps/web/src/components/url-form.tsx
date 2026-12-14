"use client";

import { ArrowUpRight, Globe } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";

const EXAMPLES = ["stripe.com", "linear.app", "apple.com", "notion.so"];

/** Address bar + scan type. `tone="dark"` sits on black sections. */
export function UrlForm({ tone = "light", autoFocus = false }: { tone?: "light" | "dark"; autoFocus?: boolean }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [mode, setMode] = useState<"full" | "quick">("full");
  const [error, setError] = useState<string | null>(null);
  const inputId = useId();
  const errorId = useId();
  const dark = tone === "dark";

  const submit = (value = url) => {
    const v = value.trim();
    if (!v) return setError("Enter a website address, like stripe.com.");
    if (!/^(https?:\/\/)?[^\s/]+\.[^\s]{2,}/i.test(v)) return setError(`“${v}” doesn't look like a website address. Try something like stripe.com.`);
    setError(null);
    router.push(`/inspect?${new URLSearchParams({ url: v, mode })}`);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      noValidate
      className="w-full"
    >
      <div
        className={`flex flex-col gap-2 rounded-[1.4rem] p-2 sm:flex-row sm:items-center ${
          dark ? "bg-white text-black shadow-[0_0_0_1px_rgba(255,255,255,0.2),0_30px_80px_-20px_rgba(255,255,255,0.25)]" : "border border-black bg-white"
        }`}
      >
        <label htmlFor={inputId} className="flex min-w-0 flex-1 items-center gap-3 px-3">
          <Globe size={20} strokeWidth={1.6} aria-hidden className="shrink-0 text-graphite" />
          <span className="sr-only">Website address</span>
          <input
            id={inputId}
            type="text"
            inputMode="url"
            autoComplete="url"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus={autoFocus}
            placeholder="Paste a website, like stripe.com"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError(null);
            }}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : undefined}
            suppressHydrationWarning
            className="semi-condensed h-12 w-full min-w-0 bg-transparent text-xl font-medium outline-none placeholder:font-normal placeholder:text-ash focus-visible:outline-none"
          />
        </label>


        <button
          type="submit"
          className="group semi-condensed inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-[1rem] bg-black px-5 text-lg font-semibold text-white sm:px-7"
        >
          Inspect
          <ArrowUpRight size={18} aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
      </div>

      {error && (
        <p id={errorId} role="alert" className={`mt-3 text-sm ${dark ? "text-white" : "text-black"}`}>
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
          <fieldset className={`flex w-fit items-center gap-0.5 rounded-full p-1 ${dark ? "bg-white/10" : "bg-booth"}`}>
            <legend className="sr-only">Scan type</legend>
            {(
              [
                ["full", "Full render", "Opens the site in a real browser. Most accurate, about 10 seconds."],
                ["quick", "Quick read", "Reads the HTML and CSS only. About 1 second, misses JavaScript-loaded styles."],
              ] as const
            ).map(([value, label, hint]) => (
              <label
                key={value}
                title={hint}
                className={`cursor-pointer rounded-full px-3.5 py-2 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-black ${
                  mode === value ? (dark ? "bg-white text-black" : "bg-black text-white") : dark ? "text-white/60 hover:text-white" : "text-graphite hover:text-black"
                }`}
              >
                <input type="radio" name="mode" value={value} checked={mode === value} onChange={() => setMode(value)} className="sr-only" />
                {label}
              </label>
            ))}
          </fieldset>
      <p className={`text-sm ${dark ? "text-white/60" : "text-graphite"}`}>
        Try{" "}
        {EXAMPLES.map((ex, i) => (
          <span key={ex}>
            <button
              type="button"
              onClick={() => {
                setUrl(ex);
                submit(ex);
              }}
              className={`underline underline-offset-4 ${dark ? "decoration-white/30 hover:text-white hover:decoration-white" : "decoration-rule hover:text-black hover:decoration-black"}`}
            >
              {ex}
            </button>
            {i < EXAMPLES.length - 2 ? ", " : i === EXAMPLES.length - 2 ? " or " : ""}
          </span>
        ))}
      </p>
      </div>
    </form>
  );
}
