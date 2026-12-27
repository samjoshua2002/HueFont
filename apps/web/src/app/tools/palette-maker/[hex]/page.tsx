import type { Metadata } from "next";
import { InlineScript } from "@/components/inline-script";
import { PaletteMaker } from "@/components/tools/palette-maker";
import { DEFAULT_HEX, paletteMakerPath, readHexSegment } from "@/lib/palette-url";

const START = JSON.stringify(paletteMakerPath(DEFAULT_HEX));

/**
 * Reloading starts again from the default colour, while a link to a colour still opens on it.
 * The page stays hidden until then, so the old colour doesn't flash up.
 */
const RESET_ON_RELOAD = `try{if(performance.getEntriesByType("navigation")[0].type==="reload"&&location.pathname!==${START}){document.documentElement.style.visibility="hidden";location.replace(${START})}}catch(e){}`;

type Props = { params: Promise<{ hex: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { hex } = readHexSegment((await params).hex);
  if (!hex) return { title: "Palette maker", robots: { index: false } };
  return {
    title: `Palette maker: shades of ${hex}`,
    description: `A 100 to 900 shade scale built from ${hex}, with WCAG contrast, live design previews, and exports for Tailwind, CSS, SCSS and Figma.`,
    alternates: { canonical: paletteMakerPath(hex) },
  };
}

export default function PaletteMakerPage() {
  return (
    <>
      <InlineScript code={RESET_ON_RELOAD} />
      <PaletteMaker />
    </>
  );
}
