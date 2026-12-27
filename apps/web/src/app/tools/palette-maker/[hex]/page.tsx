import type { Metadata } from "next";
import { PaletteMaker } from "@/components/tools/palette-maker";
import { paletteMakerPath, readHexSegment } from "@/lib/palette-url";

type Props = { params: Promise<{ hex: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { hex } = readHexSegment((await params).hex);
  if (!hex) return { title: "Palette maker", robots: { index: false } };
  return {
    title: `Palette maker: shades of ${hex}`,
    description: `A 50 to 950 shade scale built from ${hex}, with WCAG contrast, matching neutral and status colours, and CSS, Tailwind and JSON exports.`,
    alternates: { canonical: paletteMakerPath(hex) },
  };
}

export default function PaletteMakerPage() {
  return <PaletteMaker />;
}
