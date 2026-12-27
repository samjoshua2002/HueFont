import { redirect } from "next/navigation";
import { DEFAULT_HEX, paletteMakerPath } from "@/lib/palette-url";

export default function PaletteMakerIndexPage() {
  redirect(paletteMakerPath(DEFAULT_HEX));
}
