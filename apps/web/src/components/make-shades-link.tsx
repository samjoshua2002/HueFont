import { Rows3 } from "lucide-react";
import { paletteMakerPath } from "@/lib/palette-url";

/**
 * Opens the Palette Maker on a colour. It uses a new tab because a finished scan and an
 * uploaded image live only in this one, and would be lost by leaving it.
 */
export function MakeShadesLink({ hex, className = "" }: { hex: string; className?: string }) {
  return (
    <a
      href={paletteMakerPath(hex)}
      target="_blank"
      rel="noopener"
      aria-label={`Make shades of ${hex} (opens in a new tab)`}
      className={`inline-flex items-center gap-1.5 ${className}`}
    >
      <Rows3 size={14} strokeWidth={1.75} aria-hidden />
      Make shades
    </a>
  );
}
