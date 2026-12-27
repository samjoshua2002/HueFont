"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AA_CONTRAST, hexContrast, normalizeHex, shadeScale, textOn, type Shade } from "@huefont/core";
import { CopyButton } from "@/components/copy-button";
import { ExportPanel } from "@/components/export-panel";
import { Nav } from "@/components/site/nav";
import { SiteFooter } from "@/components/site/site-footer";
import { paletteCss, paletteTailwind, shadeColors, shadesJson, shadesSvg } from "@/lib/exports";
import { DEFAULT_HEX, paletteMakerPath, readHexSegment } from "@/lib/palette-url";
import { PalettePreview } from "./palette-preview";

/** Dragging in the colour picker fires constantly, and browsers limit how often the address may change. */
const URL_DELAY_MS = 250;

/** Turn one colour into a full set of shades, check their contrast, try them out and export them. */
export function PaletteMaker() {
  // The address is read from the pathname, not the route params: params keep the first colour
  // after the address has been changed in place.
  const pathname = usePathname();
  const [initial] = useState(() => readHexSegment(pathname.split("/").pop() ?? ""));
  const [hex, setHex] = useState(initial.hex ?? DEFAULT_HEX);
  const [text, setText] = useState(initial.text);
  const [invalid, setInvalid] = useState(initial.hex ? null : initial.text);
  const urlTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const urlHex = useRef(initial.hex);

  useEffect(() => () => clearTimeout(urlTimer.current), []);

  // Follow the address when something else changes it, such as the back button or a link.
  useEffect(() => {
    if (window.location.pathname !== pathname) return;
    const next = readHexSegment(pathname.split("/").pop() ?? "").hex;
    if (!next || next === urlHex.current) return;
    clearTimeout(urlTimer.current);
    urlHex.current = next;
    setHex(next);
    setText(next);
    setInvalid(null);
  }, [pathname]);

  const apply = (next: string) => {
    setHex(next);
    setInvalid(null);
    clearTimeout(urlTimer.current);
    urlTimer.current = setTimeout(() => {
      if (urlHex.current === next) return;
      urlHex.current = next;
      window.history.replaceState(null, "", paletteMakerPath(next));
      document.title = document.title.replace(/^Palette maker(: shades of #\w+)?/, `Palette maker: shades of ${next}`);
    }, URL_DELAY_MS);
  };

  /** Six digits apply as they are typed. Three wait for Enter or blur, as they may be half of six. */
  const onType = (value: string) => {
    setText(value);
    setInvalid(null);
    const next = normalizeHex(value);
    if (next && value.trim().replace("#", "").length === 6) apply(next);
  };

  const commit = () => {
    const next = normalizeHex(text);
    if (!next) return setInvalid(text.trim());
    setText(next);
    apply(next);
  };

  const shades = useMemo(() => shadeScale(hex), [hex]);
  const exports = useMemo(() => {
    const colors = shadeColors(shades);
    return [
      { key: "css", label: "CSS variables", code: paletteCss(colors) },
      { key: "tailwind", label: "Tailwind v4 theme", code: paletteTailwind(colors) },
      { key: "json", label: "JSON", code: shadesJson(shades) },
    ];
  }, [shades]);

  return (
    <>
      <Nav solid />
      <main className="mx-auto flex max-w-[1400px] flex-col gap-14 px-5 pb-20 pt-24 sm:px-8 sm:pt-28 lg:px-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end">
          <div>
            <h1 className="display text-[clamp(2.35rem,5.4vw,72px)]">Palette maker</h1>
            <p className="mt-5 max-w-[52ch] text-base text-graphite sm:text-lg">
              Start from one colour and get a full set of shades from 100 to 900, with contrast checked and code ready to paste.
            </p>
          </div>

          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              commit();
            }}
          >
            <label htmlFor="palette-hex" className="text-sm font-semibold">
              Your colour
            </label>
            <div className="mt-2 flex gap-2.5">
              <input
                type="color"
                aria-label="Choose a colour"
                value={hex.toLowerCase()}
                onChange={(e) => {
                  const next = e.target.value.toUpperCase();
                  setText(next);
                  apply(next);
                }}
                className={`size-14 shrink-0 cursor-pointer appearance-none overflow-hidden rounded-xl bg-transparent p-0 [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-0 ${
                  // A near-white colour would vanish into the page without an edge.
                  hexContrast(hex, "#FFFFFF") < 1.1 ? "border border-rule" : "border-0"
                }`}
              />
              <input
                id="palette-hex"
                type="text"
                value={text}
                onChange={(e) => onType(e.target.value)}
                onBlur={commit}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                aria-invalid={invalid !== null}
                aria-describedby="palette-hex-help"
                className="h-14 min-w-0 flex-1 rounded-xl border border-black bg-white px-4 font-mono text-xl aria-invalid:border-2"
              />
            </div>
            <p id="palette-hex-help" role="status" className={`mt-2 break-words text-sm ${invalid !== null ? "font-semibold" : "text-graphite"}`}>
              {invalid !== null
                ? `${invalid ? `“${invalid.slice(0, 40)}” isn't a hex colour.` : "Enter a hex colour."} Use 3 or 6 digits, like ${DEFAULT_HEX}. Showing ${hex} for now.`
                : "A hex code with 3 or 6 digits."}
            </p>
          </form>
        </div>

        <section aria-labelledby="shades-heading">
          <Shades shades={shades} />
        </section>

        <section aria-labelledby="preview-heading">
          <h2 id="preview-heading" className="display text-[1.9rem]">
            Preview
          </h2>
          <p className="mb-3 mt-2 text-graphite">Point at or tap any colour to see its name, token and code.</p>
          <PalettePreview shades={shades} />
        </section>

        <section aria-labelledby="export-heading">
          <h2 id="export-heading" className="display mb-5 text-[1.9rem]">
            Export
          </h2>
          <ExportPanel options={exports} />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

/** Every shade as a tile that copies its code. Contrast figures stay out of the way until asked for. */
function Shades({ shades }: { shades: Shade[] }) {
  const [contrast, setContrast] = useState(false);
  const input = shades.find((s) => s.isInput)!;

  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h2 id="shades-heading" className="display text-[1.9rem]">
            {input.name}
            <span className="sr-only"> shades</span>
          </h2>
          <p className="mt-2 text-graphite">
            Your colour is {input.step}. Click any shade to copy its code, or copy all {shades.length} and paste them into Figma.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <CopyButton
            value={shadesSvg(shades)}
            label={`Copy all for Figma, ${shades.length} shades`}
            className="h-11 rounded-full bg-black px-5 font-semibold text-white hover:bg-neutral-800"
          >
            Copy all for Figma
          </CopyButton>
          <button
            type="button"
            aria-expanded={contrast}
            onClick={() => setContrast((c) => !c)}
            className="h-11 rounded-full border border-rule px-5 font-semibold hover:border-black"
          >
            {contrast ? "Hide contrast" : "Show contrast"}
          </button>
        </div>
      </div>

      <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 sm:gap-2 lg:grid-cols-9">
        {shades.map(({ step, hex, name, isInput }) => (
          <li key={step} className="min-w-0 max-sm:flex max-sm:items-center max-sm:gap-2.5">
            <CopyButton
              value={hex}
              label={`Copy ${name}, brand ${step}, ${hex}${isInput ? ", your colour" : ""}`}
              className="relative h-12 w-full min-w-0 rounded-xl px-3 text-left ring-1 ring-inset ring-black/5 sm:h-24 lg:h-32 sm:rounded-2xl sm:px-2.5 sm:py-3 lg:max-xl:px-2 [&>svg]:absolute [&>svg]:right-2.5 [&>svg]:top-[17px] [&>svg]:opacity-0 max-sm:[&>svg]:right-[5.6rem] hover:[&>svg]:opacity-100 focus-visible:[&>svg]:opacity-100 aria-[label=Copied]:[&>svg]:opacity-100"
              style={{ background: hex, color: textOn(hex) }}
            >
              <span className="flex h-full w-full items-center justify-between sm:flex-col sm:items-start">
                <span className="flex items-center gap-1.5 font-semibold">
                  {step}
                  {isInput && <span className="size-1.5 rounded-full bg-current" />}
                </span>
                <span className="tracking-tight">{hex}</span>
              </span>
            </CopyButton>
            {contrast && (
              <dl className="flex shrink-0 flex-col gap-1 max-sm:w-[5.5rem] sm:mt-2.5">
                <Contrast hex={hex} ink="#FFFFFF" label="White" />
                <Contrast hex={hex} ink="#000000" label="Black" />
              </dl>
            )}
          </li>
        ))}
      </ul>
      {contrast && (
        <p className="mt-4 text-graphite">
          White and black text on each shade, with its contrast. <b className="font-semibold text-black">Bold</b> passes AA, which needs {AA_CONTRAST}:1.
        </p>
      )}
    </>
  );
}

function Contrast({ hex, ink, label }: { hex: string; ink: string; label: string }) {
  const ratio = hexContrast(hex, ink);
  const pass = ratio >= AA_CONTRAST;
  return (
    <div className={`flex items-center gap-2 leading-none ${pass ? "font-semibold" : "text-graphite"}`}>
      <dt className="rounded-md px-1.5 py-1 font-semibold ring-1 ring-inset ring-black/5" style={{ background: hex, color: ink }}>
        <span aria-hidden>Aa</span>
        <span className="sr-only">{label} text</span>
      </dt>
      {/* Rounded down, so a shade that just misses never shows as 4.50. */}
      <dd className="numeric">
        {(Math.floor(ratio * 100) / 100).toFixed(2)}
        <span className="sr-only">{pass ? " passes AA" : " fails AA"}</span>
      </dd>
    </div>
  );
}
