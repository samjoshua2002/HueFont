/* Toolbar popup: what's on this page, a drop box, and recent picks. */
const $ = (id) => document.getElementById(id);
let tab = null;

function toast(text) {
  const t = $("toast");
  t.textContent = text;
  t.classList.add("on");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove("on"), 1600);
}

/** Runs the picker in the tab, then closes the popup so the page is clickable. */
async function toPage(message) {
  if (!tab) return;
  const res = await chrome.runtime.sendMessage({ type: "to-page", tabId: tab.id, message });
  if (res?.error) return toast("This page can't be read.");
  window.close();
}

async function init() {
  [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    $("host").textContent = new URL(tab.url).hostname.replace(/^www\./, "");
  } catch {}
  let found = null;
  try {
    [{ result: found }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: listImages });
  } catch {
    $("page-card").hidden = true;
    $("tiles").hidden = true;
    $("blocked").hidden = false;
  }
  if (found) showImages(found);
  showRecent();
}

/** Runs in the page: the pictures big enough to have a palette, biggest first. Tags each so it can be found again. */
function listImages() {
  const imgs = [...document.images]
    .filter((i) => {
      const r = i.getBoundingClientRect();
      return i.complete && i.naturalWidth >= 64 && r.width >= 60 && r.height >= 60 && getComputedStyle(i).visibility !== "hidden";
    })
    .map((i) => ({ i, area: i.getBoundingClientRect().width * i.getBoundingClientRect().height }))
    .sort((a, b) => b.area - a.area);
  return {
    total: imgs.length,
    items: imgs.slice(0, 12).map(({ i }, k) => {
      i.dataset.huefontI = String(k);
      return { k, src: i.currentSrc || i.src, alt: i.alt || "" };
    }),
  };
}

function showImages({ total, items }) {
  $("count").textContent = total === 0 ? "No images found on this page" : `${total} image${total === 1 ? "" : "s"} on this page`;
  const box = $("thumbs");
  box.hidden = total === 0;
  const shown = items.slice(0, total > 5 ? 4 : 5);
  box.innerHTML = "";
  for (const it of shown) {
    const b = document.createElement("button");
    b.type = "button";
    b.title = it.alt ? `Get colours: ${it.alt}` : "Get colours from this image";
    b.setAttribute("aria-label", b.title);
    const img = document.createElement("img");
    img.src = it.src;
    img.alt = "";
    img.referrerPolicy = "no-referrer";
    img.onerror = () => (img.style.display = "none");
    b.append(img);
    b.addEventListener("click", () => toPage({ type: "pick-index", i: it.k }));
    box.append(b);
  }
  if (total > 5) {
    const more = document.createElement("button");
    more.type = "button";
    more.textContent = `+${total - 4}`;
    more.setAttribute("aria-label", "Pick from all images on the page");
    more.addEventListener("click", () => toPage({ type: "start", mode: "image" }));
    box.append(more);
  }
}

async function showRecent() {
  const { recent = [] } = await chrome.storage.local.get("recent");
  $("recent-box").hidden = !recent.length;
  $("recent-box").style.display = recent.length ? "flex" : "none";
  const list = $("recent");
  list.innerHTML = "";
  for (const r of recent.slice(0, 3)) {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    const pic = document.createElement("span");
    pic.className = "pic";
    if (r.thumb) pic.style.backgroundImage = `url("${r.thumb}")`;
    else pic.style.background = r.palette[0]?.hex || "#222";
    const text = document.createElement("span");
    text.style.cssText = "flex:1;min-width:0";
    const label = document.createElement("span");
    label.className = "small";
    label.style.color = "#d4d4d4";
    label.textContent = `${r.site || "Dropped image"}${r.kind === "site" ? " · site scan" : r.kind === "colour" ? " · one colour" : ""}`;
    const strip = document.createElement("span");
    strip.className = "strip";
    strip.innerHTML = r.palette.map((p) => `<i style="background:${p.hex}"></i>`).join("");
    text.append(label, strip);
    b.append(pic, text);
    b.addEventListener("click", () => (location.href = `panel.html#${r.id}&popup`));
    li.append(b);
    list.append(li);
  }
}

/* ---------- a dropped, chosen or pasted image ---------- */

async function analyzeFile(file) {
  if (!file || !file.type.startsWith("image/")) return toast("That isn't an image.");
  if (file.size > 10 * 1024 * 1024) return toast("Images up to 10 MB.");
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    // SVGs can't go straight to a bitmap; draw them through an <img>.
    bitmap = await new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = rej;
      img.src = URL.createObjectURL(file);
    }).catch(() => null);
  }
  if (!bitmap) return toast("Couldn't open that image.");
  const w = bitmap.width || 512;
  const h = bitmap.height || 512;
  const sample = document.createElement("canvas");
  sample.width = sample.height = 64;
  const sctx = sample.getContext("2d", { willReadFrequently: true });
  sctx.drawImage(bitmap, 0, 0, 64, 64);
  const palette = extractPalette(sctx.getImageData(0, 0, 64, 64).data, 6);
  const k = Math.min(1, 720 / Math.max(w, h));
  const thumb = document.createElement("canvas");
  thumb.width = Math.round(w * k);
  thumb.height = Math.round(h * k);
  const tctx = thumb.getContext("2d");
  tctx.fillStyle = "#141414";
  tctx.fillRect(0, 0, thumb.width, thumb.height);
  tctx.drawImage(bitmap, 0, 0, thumb.width, thumb.height);
  const res = await chrome.runtime.sendMessage({
    type: "save-result",
    result: { kind: "image", palette, site: file.name, thumb: thumb.toDataURL("image/jpeg", 0.86) },
  });
  if (res?.id) location.href = `panel.html#${res.id}&popup`;
}

const drop = $("drop");
drop.addEventListener("dragover", (e) => {
  e.preventDefault();
  drop.classList.add("over");
});
drop.addEventListener("dragleave", () => drop.classList.remove("over"));
drop.addEventListener("drop", (e) => {
  e.preventDefault();
  drop.classList.remove("over");
  analyzeFile(e.dataTransfer.files[0]);
});
$("file").addEventListener("change", (e) => analyzeFile(e.target.files[0]));
document.addEventListener("paste", (e) => {
  const item = [...e.clipboardData.items].find((i) => i.type.startsWith("image/"));
  if (item) analyzeFile(item.getAsFile());
});

$("pick").addEventListener("click", () => toPage({ type: "start", mode: "image" }));
$("colour").addEventListener("click", () => toPage({ type: "start", mode: "colour" }));
$("scan").addEventListener("click", () => toPage({ type: "scan" }));
$("clear").addEventListener("click", async () => {
  await chrome.storage.local.set({ recent: [] });
  showRecent();
});

init();
