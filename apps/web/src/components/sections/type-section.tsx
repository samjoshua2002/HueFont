"use client";

import type { TypeStyle } from "@huefont/core";
import { CopyButton } from "@/components/copy-button";
import { typeCss, typographyCss } from "@/lib/exports";
import { specimenFamily } from "@/lib/use-font-faces";
import { ROLE_LABEL } from "./fonts-section";
import { SectionHeading } from "./section-heading";

const SAMPLE: Record<string, string> = {
  body: "The quick brown fox jumps over the lazy dog.",
  a: "Read the full story",
  nav: "Pricing",
  button: "Get started",
  input: "you@example.com",
  label: "Email address",
  small: "Terms apply. Cancel anytime.",
  code: "const palette = scan(url);",
};

export function TypeSection({ styles, families }: { styles: TypeStyle[]; families: Record<string, string> }) {
  return (
    <section id="type" aria-labelledby="type-heading" className="scroll-mt-6">
      <SectionHeading id="type-heading" title="Type scale" count={styles.length}>
        {styles.length > 0 && (
          <CopyButton value={typographyCss(styles)} label="Copy all type styles as CSS" className="rounded-full border border-ink px-4 py-2 text-sm hover:bg-ink hover:text-sheet">
            Copy as CSS
          </CopyButton>
        )}
      </SectionHeading>

      {styles.length === 0 ? (
        <p className="text-graphite">No type styles found on this page.</p>
      ) : (
        <ul className="border-t border-ink">
          {styles.map((t, i) => {
            const px = t.sizePx ?? 16;
            const shown = Math.min(px, 72);
            const sample = (t.sample && t.sample.length > 3 ? t.sample : SAMPLE[t.role]) ?? (t.role.startsWith("h") ? "Design is how it works" : SAMPLE.body);
            return (
              <li key={`${t.role}-${i}`} className="grid grid-cols-1 gap-x-8 gap-y-3 border-b border-rule py-6 md:grid-cols-[9rem_minmax(0,1fr)_15rem]">
                <p className="text-sm">
                  {ROLE_LABEL[t.role] ?? t.role}
                  {t.count > 1 && <span className="numeric block text-graphite">{t.count} elements</span>}
                </p>
                <p
                  className="min-w-0 overflow-hidden text-ellipsis"
                  style={{
                    fontFamily: specimenFamily(families, t.family),
                    fontSize: `${shown}px`,
                    fontWeight: t.weight as React.CSSProperties["fontWeight"],
                    lineHeight: px > 40 ? 1.05 : t.lineHeight === "normal" ? 1.4 : undefined,
                    letterSpacing: t.letterSpacing !== "normal" ? t.letterSpacing : undefined,
                    textTransform: t.textTransform as React.CSSProperties["textTransform"],
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                  }}
                >
                  {sample}
                </p>
                <div className="flex items-start justify-between gap-3 text-sm">
                  <dl className="numeric grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
                    <dt className="text-graphite">Font</dt>
                    <dd className="truncate">{t.family || "System"}</dd>
                    <dt className="text-graphite">Size</dt>
                    <dd className="break-all">
                      {t.size}
                      {shown < px && <span className="text-graphite"> (shown smaller)</span>}
                    </dd>
                    <dt className="text-graphite">Weight</dt>
                    <dd>{t.weight}</dd>
                    <dt className="text-graphite">Line</dt>
                    <dd>{t.lineHeight}</dd>
                    {t.letterSpacing !== "normal" && (
                      <>
                        <dt className="text-graphite">Tracking</dt>
                        <dd>{t.letterSpacing}</dd>
                      </>
                    )}
                  </dl>
                  <CopyButton value={typeCss(t)} label={`Copy ${ROLE_LABEL[t.role] ?? t.role} style as CSS`} className="p-1 text-graphite hover:text-ink" />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
