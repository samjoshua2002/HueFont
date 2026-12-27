import type { Metadata } from "next";
import { ImageColours } from "@/components/tools/image-colours";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Free Image Color Picker — Find HEX, RGB, HSL & CMYK Codes from Any Image",
  description:
    "Free online image color picker, colour finder, and palette generator from any image, photo, or PNG. Sample pixels with an eyedropper to get HEX, RGB, HSL, CMYK, and HTML/CSS colour codes—100% private in your browser.",
  keywords: [
    "image color picker",
    "free image color picker",
    "color picker from image",
    "colour picker from image",
    "color finder from image",
    "colour finder from image",
    "color selector from image",
    "color detector from image",
    "color identifier from image",
    "color extractor from image",
    "extract colors from any image",
    "image color palette extractor",
    "colour palette generator from image",
    "hex code finder from image",
    "hex color picker from image",
    "rgb color picker from image",
    "cmyk color picker from image",
    "html color picker from image",
    "css color picker from image",
    "eyedropper tool image",
    "color picker from photo",
    "png color picker",
    "complementary color finder from image",
    "online color finder from image",
    "picture colour picker",
  ],
  openGraph: {
    title: "Free Image Color Picker — HEX, RGB, HSL & CMYK from Any Image",
    description:
      "Pick any colour from an image or photo with an eyedropper tool. Extract HEX, RGB, HSL, and CMYK codes, complementary palettes, and CSS tokens free in your browser.",
    url: `${SITE_URL}/tools/image-colours`,
  },
  alternates: { canonical: "/tools/image-colours" },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "HueFont Image Color Picker",
  applicationCategory: "DesignApplication",
  operatingSystem: "Any",
  url: `${SITE_URL}/tools/image-colours`,
  description:
    "Free browser-based image color picker and colour palette extractor to detect HEX, RGB, HSL, and CMYK colour codes from any PNG, JPG, WebP, or SVG.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function ImageColoursPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <ImageColours />
    </>
  );
}
