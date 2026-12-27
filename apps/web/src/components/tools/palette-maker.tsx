"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AA_CONTRAST, hexContrast, normalizeHex, shadeScales, textOn, type Shade, type ShadeScaleName } from "@huefont/core";
import { CopyButton } from "@/components/copy-button";
import { ExportPanel } from "@/components/export-panel";
import { CtaFooter } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";
import { paletteCss, paletteTailwind, shadeColors, shadesJson } from "@/lib/exports";
import { DEFAULT_HEX, paletteMakerPath, readHexSegment } from "@/lib/palette-url";
import { PalettePreview } from "./palette-preview";

/** Dragging in the colour picker fires constantly, and browsers limit how often the address may change. */
const URL_DELAY_MS = 250;

const SUPPORTING: [ShadeScaleName, string, string][] = [
  ["neutral", "Neutral", "Greys with a trace of your colour, for text, borders and backgrounds."],
  ["success", "Success", "For confirmations and completed states."],
  ["warning", "Warning", "For things that need attention soon."],
  ["error", "Error", "For failures and destructive actions."],
];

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

  const scales = useMemo(() => shadeScales(hex), [hex]);
  const exports = useMemo(() => {
    const colors = shadeColors(scales);
    return [
      { key: "css", label: "CSS variables", code: paletteCss(colors) },
      { key: "tailwind", label: "Tailwind v4 theme", code: paletteTailwind(colors) },
      { key: "json", label: "JSON", code: shadesJson(scales) },
    ];
  }, [scales]);
  const inputStep = scales.brand.find((s) => s.isInput)!.step;

  return (
    <>
      <Nav solid />
      <main className="mx-auto flex max-w-[1400px] flex-col gap-14 px-5 pb-20 pt-24 sm:px-8 sm:pt-28 lg:px-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end">
          <div>
            <h1 className="display text-[clamp(2.35rem,5.4vw,72px)]">Palette maker</h1>
            <p className="mt-5 max-w-[52ch] text-base text-graphite sm:text-lg">
              Start from one colour and get a full set of shades from 50 to 950, with contrast checked and code ready to paste.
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
                className="size-14 shrink-0 cursor-pointer appearance-none overflow-hidden rounded-xl border border-black bg-transparent p-0 [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-0"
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
          <h2 id="shades-heading" className="display text-[1.9rem]">
            Shades
          </h2>
          <p className="mb-5 mt-2 max-w-[75ch] text-sm text-graphite">
            {hex} sits unchanged at step {inputStep}. Click a shade to copy it. The figures are its contrast{" "}
            <Against ink="#FFFFFF" /> against white and <Against ink="#111111" /> against #111111. Normal-size text needs {AA_CONTRAST}:1 to pass AA.
          </p>
          <ShadeRow name="brand" shades={scales.brand} tall />
        </section>

        <section aria-labelledby="supporting-heading">
          <h2 id="supporting-heading" className="display mb-5 text-[1.9rem]">
            Supporting colours
          </h2>
          <div className="flex flex-col gap-8">
            {SUPPORTING.map(([name, title, use]) => (
              <div key={name}>
                <h3 className="font-semibold">{title}</h3>
                <p className="mb-3 text-sm text-graphite">{use}</p>
                <ShadeRow name={name} shades={scales[name]} />
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="preview-heading">
          <h2 id="preview-heading" className="display mb-5 text-[1.9rem]">
            Preview
          </h2>
          <PalettePreview scales={scales} />
        </section>

        <section aria-labelledby="export-heading">
          <h2 id="export-heading" className="display mb-5 text-[1.9rem]">
            Export
          </h2>
          <ExportPanel options={exports} />
        </section>
      </main>
      <CtaFooter showCta={false} />
    </>
  );
}

/** Eleven shades: a list on small screens, a strip of columns on wide ones. */
function ShadeRow({ name, shades, tall = false }: { name: ShadeScaleName; shades: Shade[]; tall?: boolean }) {
  return (
    <ul className="grid grid-cols-1 overflow-hidden rounded-2xl border border-black sm:max-xl:grid-cols-2 xl:grid-cols-11">
      {shades.map(({ step, hex, isInput }) => (
        <li key={step} className="flex min-w-0 xl:flex-col">
          <CopyButton
            value={hex}
            label={`Copy ${name} ${step}, ${hex}${isInput ? ", your colour" : ""}`}
            className={`min-h-14 min-w-0 flex-1 justify-between gap-2 px-3 py-2 text-left focus-visible:-outline-offset-4 focus-visible:outline-current xl:w-full xl:flex-none xl:items-end xl:px-2.5 ${tall ? "xl:h-32" : "xl:h-20"}`}
            style={{ background: hex, color: textOn(hex) }}
          >
            <span className="min-w-0">
              {isInput && <span className="block text-xs">Your colour</span>}
              <span className="block text-sm font-semibold">{step}</span>
              <span className="block font-mono text-xs">{hex}</span>
            </span>
          </CopyButton>
          <dl className="flex w-[9.5rem] shrink-0 flex-col justify-center gap-0.5 border-b border-rule px-3 py-2 text-xs xl:w-full xl:border-b-0 xl:px-2.5">
            <Contrast hex={hex} against="#FFFFFF" label="White" />
            <Contrast hex={hex} against="#111111" label="#111111" />
          </dl>
        </li>
      ))}
    </ul>
  );
}

function Contrast({ hex, against, label }: { hex: string; against: string; label: string }) {
  const ratio = hexContrast(hex, against);
  const pass = ratio >= AA_CONTRAST;
  return (
    <div className="flex items-center gap-1.5">
      <dt className="flex items-center gap-1.5 max-xl:w-[4.5rem]">
        <Against ink={against} />
        <span className="xl:sr-only">{label}</span>
      </dt>
      {/* Rounded down, so a shade that just misses never shows as 4.50. */}
      <dd className="numeric flex flex-1 justify-between gap-1">
        <span>{(Math.floor(ratio * 100) / 100).toFixed(2)}</span>
        <span className={pass ? "font-semibold" : "text-graphite"}>
          <span className="sr-only">AA </span>
          {pass ? "Pass" : "Fail"}
        </span>
      </dd>
    </div>
  );
}

const Against = ({ ink }: { ink: string }) => (
  <span aria-hidden className="inline-block size-2.5 shrink-0 rounded-[3px] border border-black" style={{ background: ink }} />
);
