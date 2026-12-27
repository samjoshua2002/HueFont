import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { themeScript } from "@/components/site/theme-toggle";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "HueFont — Website Brand Kit Extractor & Free Image Color Picker",
    template: "%s — HueFont",
  },
  description:
    "Free website brand extractor and online image color picker. Inspect fonts, brand guidelines, logos, and colour palettes from any URL, or extract HEX, RGB, HSL, and CMYK colour codes from any image.",
  keywords: [
    "website brand extractor",
    "brand kit extractor",
    "website brand kit extractor",
    "brand guidelines extractor",
    "image color picker",
    "color picker from image",
    "colour picker from image",
    "color finder from image",
    "color detector from image",
    "color identifier from image",
    "color extractor from image",
    "color palette generator from image",
    "hex code finder from image",
    "hex color picker from image",
    "rgb color picker from image",
    "cmyk color picker from image",
    "hsb color picker from image",
    "html color picker from image",
    "eyedropper tool image",
    "chrome color picker from image",
    "free image color picker",
    "extract colors from any image",
  ],
  openGraph: {
    type: "website",
    siteName: "HueFont",
    url: SITE_URL,
    title: "HueFont — Website Brand Kit Extractor & Free Image Color Picker",
    description:
      "Free website brand extractor and online image color picker. Extract fonts, brand kits, logos, and HEX/RGB/HSL/CMYK/HSB colour codes in your browser.",
  },
  twitter: {
    card: "summary_large_image",
    title: "HueFont — Website Brand Kit Extractor & Free Image Color Picker",
    description:
      "Extract fonts, brand guidelines, logos, and colour palettes from any website or image free in your browser.",
  },
};

export const viewport: Viewport = {
  themeColor: "#e6e6e6",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={plusJakartaSans.variable} data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-NFDKZ8LT" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
          }}
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
