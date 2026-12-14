import dns from "node:dns";
import net from "node:net";
import ipaddr from "ipaddr.js";
import { Agent, fetch } from "undici";
import type { ApiError } from "@huefont/core";
import { env } from "../env";

export class ScanError extends Error {
  constructor(
    public code: ApiError["code"],
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

export const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 HueFont/0.1";

const ALLOWED_PORTS = new Set(["", "80", "443", "8080", "8443"]);

/** True only for public unicast addresses (blocks loopback, private, link-local, metadata, etc.). */
export function isPublicIp(ip: string): boolean {
  try {
    const range = ipaddr.process(ip).range();
    return range === "unicast" || (env.allowPrivateNetwork && range === "private");
  } catch {
    return false;
  }
}

/** Parse user input into a safe, absolute http(s) URL or throw. */
export function normalizeUrl(input: string): URL {
  let raw = (input ?? "").trim();
  if (!raw) throw new ScanError("invalid_url", "Enter a website address, like example.com.");
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) raw = "https://" + raw;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new ScanError("invalid_url", `“${input}” isn't a valid website address.`);
  }
  assertPublicUrl(url);
  url.hash = "";
  return url;
}

export function assertPublicUrl(url: URL): void {
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new ScanError("invalid_url", "Only http and https addresses can be scanned.");
  }
  if (url.username || url.password) throw new ScanError("invalid_url", "Addresses with a username or password can't be scanned.");
  if (!ALLOWED_PORTS.has(url.port)) throw new ScanError("blocked_host", `Port ${url.port} isn't allowed.`);
  const host = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!host.includes(".") && !net.isIP(host)) throw new ScanError("invalid_url", `“${host}” isn't a public domain.`);
  if (host === "localhost" || /\.(localhost|local|internal|lan|home|corp)$/.test(host)) {
    throw new ScanError("blocked_host", "Local and internal addresses can't be scanned.");
  }
  if (net.isIP(host) && !isPublicIp(host)) throw new ScanError("blocked_host", "Private network addresses can't be scanned.");
}

const hostCache = new Map<string, { ok: boolean; at: number }>();

/** DNS check used by the headless browser's request filter. */
export async function hostIsPublic(hostname: string): Promise<boolean> {
  const host = hostname.replace(/^\[|\]$/g, "");
  if (net.isIP(host)) return isPublicIp(host);
  const hit = hostCache.get(host);
  if (hit && Date.now() - hit.at < 60_000) return hit.ok;
  let ok = false;
  try {
    const addrs = await dns.promises.lookup(host, { all: true });
    ok = addrs.length > 0 && addrs.every((a) => isPublicIp(a.address));
  } catch {
    ok = false;
  }
  if (hostCache.size > 5000) hostCache.clear();
  hostCache.set(host, { ok, at: Date.now() });
  return ok;
}

/** Resolve DNS at connect time and refuse private addresses (prevents DNS rebinding). */
const safeLookup = ((hostname: string, options: dns.LookupOptions, callback: (...args: unknown[]) => void) => {
  dns.lookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) return callback(err);
    const list = addresses as unknown as dns.LookupAddress[];
    if (list.length === 0 || list.some((a) => !isPublicIp(a.address))) {
      const e = Object.assign(new Error(`Blocked private address for ${hostname}`), { code: "EBLOCKED" });
      return callback(e);
    }
    if (options.all) return callback(null, list);
    callback(null, list[0].address, list[0].family);
  });
}) as unknown as typeof dns.lookup;

const agent = new Agent({
  connect: { lookup: safeLookup, timeout: 10_000 },
  headersTimeout: 15_000,
  bodyTimeout: 20_000,
});

export interface FetchedResource {
  url: string;
  status: number;
  contentType: string;
  body: Buffer;
}

export async function safeFetch(
  input: string | URL,
  opts: { maxBytes?: number; timeoutMs?: number; accept?: string; signal?: AbortSignal } = {},
): Promise<FetchedResource> {
  const maxBytes = opts.maxBytes ?? 5 * 1024 * 1024;
  let url = typeof input === "string" ? new URL(input) : input;
  const signal = AbortSignal.any([AbortSignal.timeout(opts.timeoutMs ?? 15_000), ...(opts.signal ? [opts.signal] : [])]);

  for (let hop = 0; hop <= 5; hop++) {
    assertPublicUrl(url);
    let res;
    try {
      res = await fetch(url, {
        dispatcher: agent,
        redirect: "manual",
        signal,
        headers: {
          "user-agent": USER_AGENT,
          accept: opts.accept ?? "*/*",
          "accept-language": "en-US,en;q=0.9",
        },
      });
    } catch (err) {
      throw toScanError(err, url);
    }

    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      await res.body?.cancel().catch(() => {});
      url = new URL(res.headers.get("location")!, url);
      continue;
    }
    if (!res.ok) {
      await res.body?.cancel().catch(() => {});
      throw new ScanError("fetch_failed", `${url.hostname} responded with ${res.status}.`, 502);
    }

    const declared = Number(res.headers.get("content-length") ?? 0);
    if (declared > maxBytes) {
      await res.body?.cancel().catch(() => {});
      throw new ScanError("too_large", `The file at ${url.href} is too large.`, 413);
    }

    const chunks: Buffer[] = [];
    let size = 0;
    if (res.body) {
      for await (const chunk of res.body) {
        size += chunk.byteLength;
        if (size > maxBytes) throw new ScanError("too_large", `The file at ${url.href} is too large.`, 413);
        chunks.push(Buffer.from(chunk));
      }
    }
    return {
      url: url.href,
      status: res.status,
      contentType: (res.headers.get("content-type") ?? "").toLowerCase(),
      body: Buffer.concat(chunks),
    };
  }
  throw new ScanError("fetch_failed", "Too many redirects.", 502);
}

function toScanError(err: unknown, url: URL): ScanError {
  if (err instanceof ScanError) return err;
  const e = err as { name?: string; code?: string; cause?: { code?: string; message?: string } };
  const code = e.cause?.code ?? e.code;
  if (e.name === "TimeoutError" || e.name === "AbortError") return new ScanError("timeout", `${url.hostname} took too long to respond.`, 504);
  if (code === "EBLOCKED") return new ScanError("blocked_host", `${url.hostname} resolves to a private network address, so it can't be scanned from here. On some campus or office networks public sites resolve privately; the hosted HueFont server will see the public address.`);
  if (code === "ENOTFOUND" || code === "EAI_AGAIN") return new ScanError("fetch_failed", `Couldn't find ${url.hostname}. Check the spelling.`, 502);
  return new ScanError("fetch_failed", `Couldn't connect to ${url.hostname}.`, 502);
}
