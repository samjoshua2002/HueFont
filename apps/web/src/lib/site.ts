const DEFAULT_SITE_URL = "https://www.huefont.in";

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  return DEFAULT_SITE_URL;
}

/** Canonical origin for metadataBase, sitemap.xml, and robots.txt (no trailing slash). */
export const SITE_URL = resolveSiteUrl();
