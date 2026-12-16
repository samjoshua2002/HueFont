const num = (v: string | undefined, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

export const env = {
  port: num(process.env.PORT, 8787),
  host: process.env.HOST ?? "0.0.0.0",
  allowedOrigins: (process.env.ALLOWED_ORIGINS ?? "http://localhost:3000")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  maxConcurrentScans: num(process.env.MAX_CONCURRENT_SCANS, 3),
  scanTimeoutMs: num(process.env.SCAN_TIMEOUT_MS, 45_000),
  isProduction: process.env.NODE_ENV === "production",
  /** Unsplash Access Key for photo suggestions; the feature is off when empty. Never sent to browsers. */
  unsplashAccessKey: process.env.UNSPLASH_ACCESS_KEY ?? "",
  /** Local development only: lets 10.x / 192.168.x addresses through (e.g. campus or office split DNS). */
  allowPrivateNetwork: process.env.ALLOW_PRIVATE_NETWORK === "1" && process.env.NODE_ENV !== "production",
};

const originPatterns = env.allowedOrigins.map((o) =>
  o === "*" ? /.*/ : new RegExp("^" + o.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[a-z0-9-]+") + "$", "i"),
);

export function isAllowedOrigin(origin: string | undefined): boolean {
  if (!origin) return true;
  return originPatterns.some((p) => p.test(origin));
}
