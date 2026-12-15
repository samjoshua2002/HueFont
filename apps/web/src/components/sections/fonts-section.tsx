"use client";

import type { FontReport } from "@huefont/core";
import { specimenFamily } from "@/lib/use-font-faces";
import { SectionHeading } from "./section-heading";

const SOURCE_LABEL: Record<FontReport["source"], string> = {
  google: "Google Fonts, free to use",
  adobe: "Adobe Fonts, needs a licence",
  "self-hosted": "Hosted by the site, check the licence",
  system: "Installed on the visitor's device",
  unknown: "Source not found",
};

const ROLE_LABEL: Record<string, string> = {
  h1: "Heading 1", h2: "Heading 2", h3: "Heading 3", h4: "Heading 4", h5: "Heading 5", h6: "Heading 6",
  body: "Body text", a: "Links", nav: "Navigation", button: "Buttons", input: "Form fields",
  label: "Labels", small: "Small print", blockquote: "Quotes", code: "Code",
};

export function FontsSection({ fonts, families }: { fonts: FontReport[]; families: Record<string, string> }) {
  return (
    <section id="fonts" aria-labelledby="fonts-heading" className="scroll-mt-6">
      <SectionHeading id="fonts-heading" title="Fonts" count={fonts.length} />
      {fonts.length === 0 ? (
        <p className="text-graphite">No web fonts found. The site uses the visitor's default system fonts.</p>
      ) : (
        <ul className="divide-y divide-ink border-y border-ink">
          {fonts.map((font) => {
            const family = specimenFamily(families, font.name);
            const loaded = !!families[font.name];
            return (
              <li key={font.name} className="grid grid-cols-1 gap-6 py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,17rem)]">
                <div className="min-w-0">
                  <p className="truncate text-[clamp(2.6rem,6vw,4.8rem)] leading-[1.05]" style={{ fontFamily: family }}>
                    {font.name}
                  </p>
                  <p className="mt-3 text-[1.35rem] leading-snug break-words" style={{ fontFamily: family }}>
                    Aa Bb Cc Gg Qq Rr 0123456789 &amp; ?!
                  </p>
                  {font.weights.length > 1 && (
                    <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-lg" aria-label="Weights used">
                      {font.weights.map((w) => (
                        <li key={w} style={{ fontFamily: family, fontWeight: w }}>
                          {w}
                        </li>
                      ))}
                    </ul>
                  )}
                  {!loaded && font.source !== "system" && (
                    <p className="mt-3 text-xs text-graphite">Preview shown in a stand-in font: the font file couldn't be loaded here.</p>
                  )}
                </div>

                <dl className="grid content-start gap-3 text-sm">
                  <div>
                    <dt className="text-graphite">Where to get it</dt>
                    <dd>
                      {font.specimenUrl ? (
                        <a href={font.specimenUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                          {SOURCE_LABEL[font.source]}
                        </a>
                      ) : (
                        SOURCE_LABEL[font.source]
                      )}
                    </dd>
                  </div>
                  {font.usedBy.length > 0 && (
                    <div>
                      <dt className="text-graphite">Used for</dt>
                      <dd>{font.usedBy.map((r) => ROLE_LABEL[r] ?? r).join(", ")}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-graphite">Share of text</dt>
                    <dd className="flex items-center gap-3">
                      <span className="numeric w-10">{Math.round(font.share * 100)}%</span>
                      <span className="h-1.5 flex-1 bg-well" aria-hidden>
                        <span className="block h-full bg-ink" style={{ width: `${Math.max(2, font.share * 100)}%` }} />
                      </span>
                    </dd>
                  </div>
                  {font.family !== font.name && (
                    <div>
                      <dt className="text-graphite">Name in the site's CSS</dt>
                      <dd className="break-all">{font.family}</dd>
                    </div>
                  )}
                </dl>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export { ROLE_LABEL };
