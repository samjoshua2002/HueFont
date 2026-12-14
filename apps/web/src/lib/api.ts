import type { ScanEvent, ScanMode } from "@huefont/core";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8787").replace(/\/$/, "");

/** Route an image or font through the API so the browser may display, measure and zip it. */
export function proxied(url: string, opts: { download?: boolean; name?: string } = {}): string {
  if (url.startsWith("data:")) return url;
  const params = new URLSearchParams({ url });
  if (opts.download) params.set("download", "1");
  if (opts.name) params.set("name", opts.name);
  return `${API_URL}/v1/asset?${params}`;
}

/** Open a live scan. Returns a function that cancels it. */
export function streamScan(url: string, mode: ScanMode, onEvent: (event: ScanEvent) => void): () => void {
  const source = new EventSource(`${API_URL}/v1/analyze/stream?${new URLSearchParams({ url, mode })}`);
  let finished = false;
  const types: ScanEvent["type"][] = ["stage", "preview", "annotations", "fonts", "colors", "assets", "done", "error"];
  for (const type of types) {
    source.addEventListener(type, (e) => {
      // The browser fires its own "error" event (no data) when the connection drops; onerror handles that.
      const data = (e as MessageEvent).data;
      if (typeof data !== "string") return;
      const event = JSON.parse(data) as ScanEvent;
      if (event.type === "done" || event.type === "error") {
        finished = true;
        source.close();
      }
      onEvent(event);
    });
  }
  source.onerror = () => {
    if (finished) return;
    finished = true;
    source.close();
    onEvent({
      type: "error",
      code: "fetch_failed",
      error: "Lost connection to the HueFont server. Check that the API is running, then try again.",
    });
  };
  return () => {
    finished = true;
    source.close();
  };
}

export async function downloadZip(payload: {
  name: string;
  assets: { url: string; name: string; folder?: string }[];
  files?: Record<string, string>;
}): Promise<void> {
  const res = await fetch(`${API_URL}/v1/zip`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? `Download failed (${res.status}).`);
  }
  const blob = await res.blob();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${payload.name}.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

export function hostOf(url: string): string {
  try {
    return new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
