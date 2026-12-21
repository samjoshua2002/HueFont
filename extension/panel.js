/* Results panel: shown in a frame on the page, or inside the popup after dropping an image. */
const params = new URLSearchParams(location.hash.slice(1));
const id = location.hash.slice(1).split("&")[0];
const inPopup = params.has("popup");
if (inPopup) document.body.classList.add("in-popup");

const main = document.getElementById("main");
let current = null;
let selected = 0;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function toast(text) {
  const t = document.getElementById("toast");
  t.textContent = text;
  t.classList.add("on");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove("on"), 1400);
}

async function copy(text, label) {
  await navigator.clipboard.writeText(text);
  toast(`Copied ${label}`);
}

document.getElementById("back").addEventListener("click", () => {
  location.href = inPopup ? "popup.html" : "popup.html?panel=1";
});
document.getElementById("close").addEventListener("click", () => {
  if (inPopup) location.href = "popup.html";
  else parent.postMessage("huefont:close", "*");
});
document.getElementById("again").addEventListener("click", () => {
  if (inPopup) location.href = "popup.html";
  else parent.postMessage("huefont:again", "*");
});
document.getElementById("open").addEventListener("click", (e) => {
  if (!current || current.kind === "site") return;
  e.preventDefault();
  chrome.runtime.sendMessage({ type: "open-in-huefont", id: current.id });
});
document.getElementById("copy-css").addEventListener("click", () => current && copy(paletteCss(current.palette), "CSS"));

async function load() {
  const key = `result:${id}`;
  let result = (await chrome.storage.session.get(key))[key];
  if (!result) {
    const { recent = [] } = await chrome.storage.local.get("recent");
    result = recent.find((r) => r.id === id);
  }
  if (!result || !result.palette?.length) {
    main.innerHTML = `<div class="empty muted">This result has expired. Pick the image again.</div>`;
    return;
  }
  current = result;
  if (result.kind === "colour") current.palette = [result.palette[0], ...shadesOf(result.palette[0].hex).slice(0, 5)];
  const { fill, ink } = accentFor(result.palette);
  document.documentElement.style.setProperty("--accent", fill);
  document.documentElement.style.setProperty("--accent-ink", ink);
  if (result.kind === "site") {
    document.getElementById("open").hidden = true;
    document.getElementById("zip").hidden = false;
  }
  render();
  document.getElementById("actions").hidden = false;
  if (result.kind !== "site") loadPhotos(result.palette.map((p) => p.hex));
}

function render() {
  const r = current;
  const sel = r.palette[selected];
  const f = formatsOf(sel.hex);
  const heading =
    r.kind === "site"
      ? `<div class="row"><h2>${esc(r.site || "This site")}</h2>${r.url ? `<a class="small" style="font-weight:600" href="${HUEFONT_SITE}/inspect?url=${encodeURIComponent(r.url)}" target="_blank" rel="noopener">Full report ↗</a>` : ""}</div>`
      : r.thumb
        ? `<div class="thumb"><img src="${r.thumb}" alt="The picked image"></div>`
        : `<div class="big" style="background:${sel.hex};color:${contrast(hexToRgb(sel.hex), [0, 0, 0]) >= contrast(hexToRgb(sel.hex), [255, 255, 255]) ? "#000" : "#fff"}">${sel.hex}</div>`;
  const fonts =
    r.kind === "site" && r.fonts?.length
      ? `<section style="display:flex;flex-direction:column;gap:8px">
          <h2>Fonts</h2>
          ${r.fonts
            .map(
              (ft) => `<div class="code" style="gap:4px;padding:10px 12px">
                <span style="font-family:${esc(ft.family)},sans-serif;font-size:19px;color:#fff;white-space:normal">${esc(ft.family)}</span>
                <span class="small muted" style="white-space:normal">${ft.share}% of the text · weights ${esc(ft.weights.join(", "))}</span>
              </div>`,
            )
            .join("")}
        </section>`
      : "";
  main.innerHTML = `
    ${heading}
    ${fonts}
    <section style="display:flex;flex-direction:column;gap:8px">
      <div class="row"><h2>${r.kind === "colour" ? "Your colour and its shades" : r.kind === "site" ? "Colours" : "Main colours"}</h2><span class="muted small">Click to select</span></div>
      <div class="swatches">
        ${r.palette
          .map(
            (p, i) =>
              `<button class="swatch" type="button" data-i="${i}" aria-pressed="${i === selected}" aria-label="${p.hex}${p.share ? `, ${p.share}%` : ""}" title="${p.hex}" style="background:${p.hex}"></button>`,
          )
          .join("")}
      </div>
      <div class="codes">
        ${Object.entries(f)
          .map(([k, v]) => `<button class="code" type="button" data-copy="${esc(v)}" data-label="${k}" title="Copy ${k}"><span>${k}</span><span>${esc(v.replace(/^rgb\(|^hsl\(|\)$/g, ""))}</span></button>`)
          .join("")}
      </div>
    </section>
    ${
      r.kind === "site"
        ? `<section style="display:flex;flex-direction:column;gap:10px" id="assets-box"></section>`
        : `<section style="display:flex;flex-direction:column;gap:8px">
      <div class="row"><h2>Photos in these colours</h2><span class="muted small">from Unsplash</span></div>
      <div class="photos" id="photos">${'<div class="skeleton"></div>'.repeat(6)}</div>
    </section>`
    }`;
  if (r.kind === "site") renderAssets();
  main.querySelectorAll(".swatch").forEach((b) =>
    b.addEventListener("click", () => {
      selected = Number(b.dataset.i);
      const photos = document.getElementById("photos")?.innerHTML;
      render();
      if (photos) document.getElementById("photos").innerHTML = photos;
    }),
  );
  main.querySelectorAll(".code").forEach((b) => b.dataset.copy && b.addEventListener("click", () => copy(b.dataset.copy, b.dataset.label)));
}

/* ---------- the site's own assets ---------- */

const picked = new Set();
let filter = "all";
const KINDS = [["all", "All"], ["logo", "Logos"], ["svg", "SVG"], ["image", "Images"], ["icon", "Icons"]];

function visibleAssets() {
  return (current.assets || []).map((a, i) => ({ ...a, i })).filter((a) => filter === "all" || a.type === filter);
}

function renderAssets() {
  const box = document.getElementById("assets-box");
  const all = current.assets || [];
  if (!all.length) {
    box.innerHTML = `<h2>Assets</h2><p class="muted small" style="margin:0">No images or SVGs found on this page.</p>`;
    return updateZip();
  }
  const counts = Object.fromEntries(KINDS.map(([k]) => [k, k === "all" ? all.length : all.filter((a) => a.type === k).length]));
  const list = visibleAssets();
  const allPicked = list.length && list.every((a) => picked.has(a.i));
  box.innerHTML = `
    <div class="row"><h2>Assets <span class="muted" style="font-weight:500">${all.length}</span></h2>
      <button class="link" type="button" id="select-all">${allPicked ? "Clear selection" : "Select all"}</button></div>
    <div class="filters">${KINDS.filter(([k]) => counts[k])
      .map(([k, label]) => `<button type="button" data-f="${k}" aria-pressed="${filter === k}">${label} ${counts[k]}</button>`)
      .join("")}</div>
    <div class="assets">${list
      .map(
        (a) => `<div class="asset" role="button" tabindex="0" data-i="${a.i}" aria-pressed="${picked.has(a.i)}" aria-label="${esc(a.name)}, ${a.type}${a.w ? `, ${a.w} by ${a.h}` : ""}" title="${esc(a.name)}">
          <img src="${esc(a.src)}" alt="" loading="lazy" referrerpolicy="no-referrer">
          <span class="tick" aria-hidden="true">${picked.has(a.i) ? '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>' : ""}</span>
          <span class="tag">${a.type}${a.w ? ` · ${a.w}×${a.h}` : ""}</span>
          <button class="get" type="button" data-get="${a.i}" aria-label="Download ${esc(a.name)}"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 4v12M6 10l6 6 6-6M5 20h14"/></svg></button>
        </div>`,
      )
      .join("")}</div>`;
  box.querySelectorAll(".asset img").forEach((img) => {
    img.addEventListener("error", () => {
      if (!img.dataset.proxied && img.src && !img.src.startsWith("data:")) {
        img.dataset.proxied = "1";
        img.src = `${HUEFONT_API}/v1/asset?${new URLSearchParams({ url: img.src })}`;
        return;
      }
      img.closest(".asset")?.remove();
    });
  });
  box.querySelectorAll("[data-f]").forEach((b) => b.addEventListener("click", () => ((filter = b.dataset.f), renderAssets())));
  box.querySelector("#select-all").addEventListener("click", () => {
    list.forEach((a) => (allPicked ? picked.delete(a.i) : picked.add(a.i)));
    renderAssets();
  });
  box.querySelectorAll(".asset").forEach((el) => {
    const toggle = () => {
      const i = Number(el.dataset.i);
      picked.has(i) ? picked.delete(i) : picked.add(i);
      renderAssets();
      box.querySelector(`.asset[data-i="${i}"]`)?.focus();
    };
    el.addEventListener("click", (e) => !e.target.closest(".get") && toggle());
    el.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), toggle()));
  });
  box.querySelectorAll("[data-get]").forEach((b) => b.addEventListener("click", () => downloadOne(current.assets[Number(b.dataset.get)])));
  updateZip();
}

function updateZip() {
  const n = picked.size;
  const label = document.querySelector("#zip span");
  label.textContent = n ? `Download ${n} as ZIP` : "Download all as ZIP";
  document.getElementById("zip").disabled = !(current.assets || []).length;
}

function saveBlob(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

async function downloadOne(asset) {
  try {
    toast("Downloading…");
    if (asset.src.startsWith("data:")) {
      const blob = await (await fetch(asset.src)).blob();
      return saveBlob(blob, asset.name.includes(".") ? asset.name : `${asset.name}.svg`);
    }
    // The HueFont API fetches it, so files from any site download without extra permissions.
    const res = await fetch(`${HUEFONT_API}/v1/asset?${new URLSearchParams({ url: asset.src, download: "1", name: asset.name })}`);
    if (!res.ok) throw new Error((await res.json().catch(() => null))?.error || "Couldn't download that file.");
    saveBlob(await res.blob(), asset.name);
    toast("Downloaded");
  } catch (e) {
    toast(e.message || "Couldn't download that file.");
  }
}

document.getElementById("zip").addEventListener("click", async (e) => {
  const btn = e.currentTarget;
  const chosen = picked.size ? [...picked].map((i) => current.assets[i]) : current.assets || [];
  if (!chosen.length) return;
  btn.disabled = true;
  const label = btn.querySelector("span");
  const before = label.textContent;
  label.textContent = "Making ZIP…";
  try {
    const folders = { logo: "logos", svg: "svg", icon: "icons", image: "images" };
    const res = await fetch(`${HUEFONT_API}/v1/zip`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: `${current.site || "site"}-assets`,
        assets: chosen.slice(0, 200).map((a) => ({ url: a.src, name: a.name.replace(/\.[a-z0-9]+$/i, "") || "asset", folder: folders[a.type] })),
        files: {
          "colours.css": paletteCss(current.palette),
          "fonts.txt": (current.fonts || []).map((f) => `${f.family} (weights ${f.weights.join(", ")})`).join("\n"),
        },
      }),
    });
    if (!res.ok) throw new Error((await res.json().catch(() => null))?.error || `Download failed (${res.status}).`);
    saveBlob(await res.blob(), `${current.site || "site"}-assets.zip`);
    toast("ZIP downloaded");
  } catch (err) {
    toast(err.message || "Couldn't make the ZIP.");
  } finally {
    btn.disabled = false;
    label.textContent = before;
  }
});

async function loadPhotos(hexes) {
  const box = () => document.getElementById("photos");
  try {
    // Search by the colourful ones: near-black, white and grey backgrounds would pull in black-and-white photos.
    const vivid = hexes.filter((h) => {
      const [, s, l] = rgbToHsl(hexToRgb(h));
      return s > 0.22 && l > 0.12 && l < 0.92;
    });
    const colors = (vivid.length >= 1 ? vivid : hexes).slice(0, 6).map((h) => h.slice(1)).join(",");
    const res = await fetch(`${HUEFONT_API}/v1/photos?${new URLSearchParams({ colors, theme: "hero" })}`);
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || "Couldn't load photos.");
    const photos = (body.photos || []).slice(0, 9);
    if (!photos.length) return (box().innerHTML = `<p class="muted small" style="grid-column:1/-1;margin:0">No close matches this time.</p>`);
    const utm = "utm_source=huefont&utm_medium=referral";
    box().innerHTML = photos
      .map(
        (p) => `<a class="photo" href="${esc(p.page)}?${utm}" target="_blank" rel="noopener" title="Photo by ${esc(p.author)} on Unsplash">
          <img src="${esc(p.thumb)}" alt="${esc(p.alt)}" loading="lazy"><span>${esc(p.author)}</span></a>`,
      )
      .join("");
  } catch (e) {
    box().innerHTML = `<p class="muted small" style="grid-column:1/-1;margin:0">${esc(e.message || "Couldn't load photos.")}</p>`;
  }
}

load();
