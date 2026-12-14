import { LRUCache } from "lru-cache";
import type { ScanMode, ScanReport } from "@huefont/core";
import { env } from "../env";
import { ScanError } from "../net/safe-fetch";
import type { Emit } from "./emit";
import { fullScan, scanQueue } from "./full";
import { quickScan } from "./quick";

const cache = new LRUCache<string, ScanReport>({ max: 120, ttl: 60 * 60 * 1000 });

/** Run a scan with caching, a shared browser queue and an overall time limit. */
export async function runScan(url: URL, mode: ScanMode, emit: Emit, signal?: AbortSignal): Promise<ScanReport> {
  const key = `${mode}:${url.href}`;
  const cached = cache.get(key);
  if (cached) {
    if (cached.screenshot) emit({ type: "preview", image: cached.screenshot, width: 720, height: 0 });
    if (cached.annotations.length) emit({ type: "annotations", items: cached.annotations, pageWidth: 1440, elementCount: cached.elementCount ?? 0 });
    emit({ type: "fonts", fonts: cached.fonts });
    emit({ type: "colors", colors: cached.colors });
    return cached;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), env.scanTimeoutMs);
  const combined = signal ? AbortSignal.any([signal, controller.signal]) : controller.signal;

  try {
    const job =
      mode === "quick"
        ? quickScan(url, emit, combined)
        : (scanQueue.size > 0 && emit({ type: "stage", stage: "connecting", message: `Waiting in line (${scanQueue.size} ahead)` }),
          scanQueue.add(() => fullScan(url, emit, combined)) as Promise<ScanReport>);

    const report = await Promise.race([
      job,
      new Promise<never>((_, reject) =>
        combined.addEventListener("abort", () =>
          reject(controller.signal.aborted ? new ScanError("timeout", "The scan took too long. Try a quick scan instead.", 504) : new ScanError("internal", "Scan cancelled.", 499)),
        ),
      ),
    ]);
    cache.set(key, report);
    return report;
  } finally {
    clearTimeout(timer);
  }
}
