import type { Metadata } from "next";
import { ImageColours } from "@/components/tools/image-colours";

export const metadata: Metadata = {
  title: "Image colour picker: get HEX, RGB, HSL and CMYK from any image",
  description:
    "Upload or paste an image and pick any colour with an eyedropper. Get its codes, matching palettes and Unsplash photos in the same colours. Free, no sign-up.",
  alternates: { canonical: "/tools/image-colours" },
};

export default function ImageColoursPage() {
  return <ImageColours />;
}
