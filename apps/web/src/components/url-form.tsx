"use client";

import { ArrowUpRight, Globe } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";

const EXAMPLES = ["stripe.com", "linear.app", "apple.com", "notion.so"];

/** Address bar. `tone="dark"` sits on black sections. */
export function UrlForm({ tone = "light", autoFocus = false }: { tone?: "light" | "dark"; autoFocus?: boolean }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputId = useId();
  const errorId = useId();
  const dark = tone === "dark";

  const submit = (value = url) => {
    const v = value.trim();
    if (!v) return setError("Enter a website address, like stripe.com.");
    if (!/^(https?:\/\/)?[^\s/]+\.[^\s]{2,}/i.test(v)) return setError(`“${v}” doesn't look like a website address. Try something like stripe.com.`);
    setError(null);
    router.push(`/inspect?${new URLSearchParams({ url: v })}`);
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
        className={`flex items-center gap-2 rounded-[1.4rem] p-2 ${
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

            <p className={`mt-4 text-sm ${dark ? "text-white/60" : "text-graphite"}`}>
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
    </form>
  );
}
