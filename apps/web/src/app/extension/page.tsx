import type { Metadata } from "next";
import { Download } from "lucide-react";
import { HeroBackdrop } from "@/components/fx/hero-backdrop";
import { CtaFooter } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";

export const metadata: Metadata = {
  title: "Image Color Picker Chrome Extension — Pick Colours from Any Site",
  description:
    "Free Chrome and Edge color picker from image extension. Pick any photo on a webpage to extract its palette, sample pixels with an eyedropper, and scan website fonts and colours without leaving the tab.",
  keywords: [
    "image color picker extension",
    "color picker from image extension",
    "chrome color picker from image",
    "chrome pick color from image",
    "eyedropper browser extension",
    "website font and color finder",
  ],
  alternates: { canonical: "/extension" },
};

const FEATURES = [
  {
    title: "Pick any image",
    body: "Click the HueFont button, or right-click a picture and choose Get colours from this image. You get its six main colours with HEX, RGB and HSL codes, ready to copy.",
  },
  {
    title: "Scan the site you're on",
    body: "A team of small agents works across the page, measuring headings, buttons and images, then shows the site's fonts and colours. Nothing leaves your browser.",
  },
  {
    title: "Photos that match",
    body: "Every result comes with free Unsplash photos in the same colours, so you can find an image that fits the palette straight away.",
  },
  {
    title: "One colour, exactly",
    body: "Switch to One colour and a magnifier follows your pointer, so you can pick a single pixel from anything on screen.",
  },
];

const STEPS = [
  "Download the extension and unzip it.",
  "Open chrome://extensions (or edge://extensions) and turn on Developer mode.",
  "Choose Load unpacked and pick the unzipped huefont-extension folder. Pin HueFont to your toolbar.",
];

export default function ExtensionPage() {
  return (
    <>
      <Nav />

      <header className="surface-dark relative isolate overflow-hidden bg-black text-white">
        <HeroBackdrop />
        <div className="relative mx-auto max-w-[1400px] px-5 pb-20 pt-32 sm:px-8 lg:px-12 lg:pt-44">
          <p className="text-sm text-white/55">Browser extension</p>
          <h1 className="display mt-3 max-w-[14ch] text-[clamp(2.8rem,7vw,92px)]">HueFont for your browser.</h1>
          <p className="mt-6 max-w-[52ch] text-base leading-relaxed text-white/70 sm:text-lg">
            Get the colours of any image on any website, and the fonts and colours of the site itself, without
            leaving the page.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="/huefont-extension.zip"
              download
              className="btn-accent inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-base font-semibold"
            >
              <Download size={18} aria-hidden />
              Download for Chrome and Edge
            </a>
            <span className="text-sm text-white/55">Also works in Brave, Opera and Arc. Free, no account.</span>
          </div>
        </div>
      </header>

      <main className="border-t border-black/10 bg-white px-5 py-20 text-black sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto grid max-w-[1400px] gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
          <section aria-labelledby="what-heading">
            <h2 id="what-heading" className="display text-[clamp(1.9rem,3.4vw,2.6rem)]">
              What it does
            </h2>
            <div className="mt-8 grid gap-x-10 gap-y-9 sm:grid-cols-2">
              {FEATURES.map((f) => (
                <div key={f.title}>
                  <h3 className="text-lg font-semibold">{f.title}</h3>
                  <p className="mt-2 max-w-[46ch] leading-relaxed text-graphite">{f.body}</p>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="install-heading" className="rounded-3xl border border-rule bg-sheet p-7 sm:p-10">
            <h2 id="install-heading" className="display text-[clamp(1.6rem,2.6vw,2rem)]">
              Install in three steps
            </h2>
            <p className="mt-3 text-graphite">Until HueFont is in the browser stores, add it like this.</p>
            <ol className="mt-8 flex flex-col gap-6">
              {STEPS.map((s, i) => (
                <li key={s} className="flex gap-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-black text-sm font-semibold text-white">
                    {i + 1}
                  </span>
                  <span className="pt-1 leading-relaxed">{s}</span>
                </li>
              ))}
            </ol>
            <p className="mt-8 text-sm text-graphite">
              The extension reads images from a screenshot of the tab you're on, only when you ask it to. Your pictures
              are never uploaded; only the colour codes are sent to find matching photos.
            </p>
          </section>
        </div>
      </main>

      <CtaFooter showCta={false} />
    </>
  );
}
