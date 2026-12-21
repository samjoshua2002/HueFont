/* HueFont service worker: menus, the shortcut, and the screen capture that reads an image's colours.
   It reads pixels from a screenshot of the visible tab, so it needs no access to the images' own servers
   and works for pictures, CSS backgrounds, video frames and canvases alike. */
importScripts("palette.js");

const RECENT_MAX = 6;

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: "image", title: "Get colours from this image", contexts: ["image"] });
    chrome.contextMenus.create({ id: "pick", title: "Pick an image with HueFont", contexts: ["page", "link", "video"] });
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab?.id) return;
  if (info.menuItemId === "image") await sendToPage(tab.id, { type: "pick-src", src: info.srcUrl });
  else await sendToPage(tab.id, { type: "start", mode: "image" });
});

chrome.commands.onCommand.addListener(async (command, tab) => {
  if (command === "pick-image" && tab?.id) await sendToPage(tab.id, { type: "start", mode: "image" });
});

/** Puts the picker into the page (once) and passes it a message. Throws on pages extensions can't touch. */
async function sendToPage(tabId, message) {
  await chrome.scripting.executeScript({ target: { tabId }, files: ["content.js"] });
  return chrome.tabs.sendMessage(tabId, message);
}

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  handle(msg, sender)
    .then(reply)
    .catch((err) => reply({ error: err?.message || String(err) }));
  return true; // reply comes later
});

async function handle(msg, sender) {
  switch (msg.type) {
    case "to-page":
      return sendToPage(msg.tabId, msg.message);
    case "screenshot":
      return { dataUrl: await capture(sender.tab) };
    case "analyze-rect":
      return analyzeRect(sender.tab, msg.rect, msg.dpr);
    case "save-colour":
      return save({ kind: "colour", palette: [{ hex: msg.hex, share: 100 }], site: hostOf(sender.tab?.url), thumb: null });
    case "save-result":
      return save(msg.result);
    case "open-in-huefont":
      return openInHueFont(msg.id);
    default:
      return { error: "Unknown request." };
  }
}

/** Opens the image tool and hands it the picked image, so the work carries on there. */
async function openInHueFont(id) {
  const key = `result:${id}`;
  let result = (await chrome.storage.session.get(key))[key];
  if (!result) result = ((await chrome.storage.local.get("recent")).recent || []).find((r) => r.id === id);
  if (!result) return { error: "That pick has expired." };
  const image = result.thumb || (await paletteImage(result.palette));
  const tab = await chrome.tabs.create({ url: `${HUEFONT_SITE}/tools/image-colours` });
  await new Promise((resolve) => {
    const done = (tabId, info) => {
      if (tabId === tab.id && info.status === "complete") {
        chrome.tabs.onUpdated.removeListener(done);
        resolve();
      }
    };
    chrome.tabs.onUpdated.addListener(done);
    setTimeout(resolve, 15000);
  });
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    args: [image, result.site || "Picked image"],
    func: (img, name) => {
      // Wait for the page to say it is listening, then post once.
      let tries = 0;
      const timer = setInterval(() => {
        const state = document.documentElement.dataset.huefontImport;
        if (state === "ready") window.postMessage({ source: "huefont-extension", image: img, name }, location.origin);
        if (state === "done" || ++tries > 60) clearInterval(timer);
      }, 250);
    },
  });
  return { ok: true };
}

/** A single picked colour has no picture, so hand over its shades as one. */
async function paletteImage(palette) {
  const colours = palette.length > 1 ? palette : [palette[0], ...shadesOf(palette[0].hex).slice(0, 5)];
  const c = new OffscreenCanvas(1200, 800);
  const ctx = c.getContext("2d");
  colours.forEach((p, i) => {
    ctx.fillStyle = p.hex;
    ctx.fillRect((i * 1200) / colours.length, 0, 1200 / colours.length + 1, 800);
  });
  const bitmap = await createImageBitmap(c);
  return toDataUrl(bitmap, 0, 0, 1200, 800, 1200);
}

function capture(tab) {
  return chrome.tabs.captureVisibleTab(tab.windowId, { format: "png" });
}

async function analyzeRect(tab, rect, dpr) {
  const dataUrl = await capture(tab);
  const bitmap = await createImageBitmap(await (await fetch(dataUrl)).blob());
  // The screenshot may be scaled differently from CSS pixels × devicePixelRatio (zoom), so scale by its real width.
  const scale = bitmap.width / rect.viewportWidth || dpr;
  const sx = Math.max(0, Math.round(rect.x * scale));
  const sy = Math.max(0, Math.round(rect.y * scale));
  const sw = Math.min(bitmap.width - sx, Math.round(rect.width * scale));
  const sh = Math.min(bitmap.height - sy, Math.round(rect.height * scale));
  if (sw < 4 || sh < 4) throw new Error("That image is too small or off screen.");

  const sample = new OffscreenCanvas(64, 64);
  const sctx = sample.getContext("2d", { willReadFrequently: true });
  sctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, 64, 64);
  const palette = extractPalette(sctx.getImageData(0, 0, 64, 64).data, 6);

  const thumb = await toDataUrl(bitmap, sx, sy, sw, sh, 720);
  return save({ kind: "image", palette, site: hostOf(tab.url), thumb });
}

/** A JPEG of part of a bitmap, at most `max` px on its long side. */
async function toDataUrl(bitmap, sx, sy, sw, sh, max) {
  const k = Math.min(1, max / Math.max(sw, sh));
  const canvas = new OffscreenCanvas(Math.round(sw * k), Math.round(sh * k));
  canvas.getContext("2d").drawImage(bitmap, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  const blob = await canvas.convertToBlob({ type: "image/jpeg", quality: 0.86 });
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return `data:image/jpeg;base64,${btoa(bin)}`;
}

/** Keeps the full result for this session (the panel reads it) and a small copy in Recent picks. */
async function save(result) {
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const full = { ...result, id, at: Date.now() };
  await chrome.storage.session.set({ [`result:${id}`]: full });
  const { recent = [] } = await chrome.storage.local.get("recent");
  const small = { ...full, thumb: full.thumb ? await shrink(full.thumb) : null };
  // Recent picks live in local storage, so keep big asset lists (inline SVGs) out of it.
  if (small.assets && JSON.stringify(small.assets).length > 400_000) small.assets = small.assets.filter((a) => !a.src.startsWith("data:")).slice(0, 60);
  await chrome.storage.local.set({ recent: [small, ...recent].slice(0, RECENT_MAX) });
  return { id };
}

async function shrink(dataUrl) {
  const bitmap = await createImageBitmap(await (await fetch(dataUrl)).blob());
  return toDataUrl(bitmap, 0, 0, bitmap.width, bitmap.height, 160);
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}
