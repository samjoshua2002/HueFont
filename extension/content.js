/* HueFont picker, put into a page only when you ask for it (popup, right-click or shortcut).
   Everything it draws lives in a shadow root so the page's styles can't reach it. */
(() => {
  if (window.__huefont) return;
  const Z = "2147483647";
  const state = { mode: null, target: null, shot: null, panel: null };

  const host = document.createElement("huefont-picker");
  host.style.cssText = `all: initial; position: fixed; inset: 0; z-index: ${Z}; pointer-events: none;`;
  const root = host.attachShadow({ mode: "closed" });
  root.innerHTML = `
    <style>
      * { box-sizing: border-box; font-family: "Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
      .box { position: fixed; display: none; border: 3px solid var(--accent, #fff); border-radius: 8px; box-shadow: 0 0 0 9999px rgba(0,0,0,.28); transition: all .12s cubic-bezier(.2,.8,.2,1); }
      .chip { position: absolute; left: 8px; top: 8px; padding: 7px 13px; border-radius: 999px; background: #0b0b0b; color: #fff; font-size: 13px; font-weight: 600; white-space: nowrap; }
      .bar { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); display: flex; align-items: center; gap: 14px; padding: 8px 8px 8px 16px; border-radius: 999px; background: rgba(11,11,11,.9); backdrop-filter: blur(16px); color: #fff; box-shadow: 0 16px 40px rgba(0,0,0,.35); pointer-events: auto; font-size: 14px; }
      .bar[hidden], .swarm[hidden] { display: none !important; }
      .mark { width: 22px; height: 22px; border-radius: 6px; background: #fff; display: flex; align-items: flex-end; justify-content: center; gap: 2px; padding-bottom: 5px; }
      .mark i { width: 2px; background: #0b0b0b; display: block; }
      .msg { font-weight: 600; }
      .seg { display: flex; padding: 3px; border-radius: 999px; background: #1f1f1f; }
      .seg button, .stop { all: unset; cursor: pointer; padding: 7px 13px; border-radius: 999px; font-size: 13px; color: #bdbdbd; }
      .seg button[aria-pressed="true"] { background: #fff; color: #0b0b0b; font-weight: 700; }
      .stop { border: 1px solid #333; color: #d4d4d4; display: flex; gap: 8px; align-items: center; }
      .stop kbd { font: inherit; font-size: 12px; padding: 1px 6px; border-radius: 5px; background: #262626; }
      button:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
      .loupe { position: fixed; display: none; width: 132px; height: 132px; border-radius: 50%; overflow: hidden; border: 3px solid #fff; box-shadow: 0 10px 30px rgba(0,0,0,.4); }
      .loupe canvas { width: 100%; height: 100%; image-rendering: pixelated; }
      .loupe span { position: absolute; left: 50%; bottom: 10px; transform: translateX(-50%); padding: 3px 8px; border-radius: 999px; background: #0b0b0b; color: #fff; font-size: 12px; font-weight: 700; }
      .loupe::after { content: ""; position: absolute; left: 50%; top: 50%; width: 12px; height: 12px; margin: -6px 0 0 -6px; border: 2px solid #fff; box-shadow: 0 0 0 1px #000; }
      .toast { position: fixed; left: 50%; bottom: 90px; transform: translateX(-50%); padding: 10px 16px; border-radius: 12px; background: #0b0b0b; color: #fff; font-size: 14px; display: none; }
      .swarm { position: fixed; left: 50%; bottom: 22px; transform: translateX(-50%); display: none; align-items: center; gap: 12px; padding: 7px 7px 7px 10px; border-radius: 16px; background: rgba(14,14,14,.94); border: 1px solid #2a2a2a; backdrop-filter: blur(16px); color: #fff; box-shadow: 0 16px 40px rgba(0,0,0,.4); pointer-events: auto; font-size: 13.5px; white-space: nowrap; }
      .faces { display: flex; }
      .faces i { width: 20px; height: 20px; border-radius: 50%; margin-left: -5px; border: 2px solid #0e0e0e; font: 700 10px/16px ui-sans-serif, system-ui, sans-serif; font-style: normal; text-align: center; color: #0b0b0b; }
      .faces i:first-child { margin-left: 0; }
      .swarm .sep { width: 1px; height: 18px; background: #333; }
      .swarm .muted { color: #a3a3a3; }
      .track { width: 84px; height: 3px; border-radius: 3px; background: #2a2a2a; overflow: hidden; }
      .track b { display: block; height: 100%; width: 0; background: #3b82f6; transition: width .3s; }
      .swarm button { all: unset; cursor: pointer; padding: 7px 11px; border-radius: 9px; background: #1f1f1f; color: #e5e5e5; font-size: 13px; font-weight: 600; }
      .swarm button.x { padding: 7px 9px; background: transparent; color: #a3a3a3; }
      .sel { position: fixed; display: none; border: 1.5px solid #3b82f6; transition: all .38s cubic-bezier(.2,.8,.2,1); }
      .sel i { position: absolute; width: 7px; height: 7px; background: #fff; border: 1.5px solid #3b82f6; }
      .sel i:nth-child(1) { left: -4px; top: -4px; } .sel i:nth-child(2) { right: -4px; top: -4px; }
      .sel i:nth-child(3) { left: -4px; bottom: -4px; } .sel i:nth-child(4) { right: -4px; bottom: -4px; }
      .sel b { position: absolute; left: 50%; top: calc(100% + 7px); transform: translateX(-50%); padding: 2px 6px; border-radius: 4px; background: #3b82f6; color: #fff; font: 700 11px/1.4 ui-sans-serif, system-ui, sans-serif; white-space: nowrap; }
      .sel em { position: absolute; left: -1.5px; bottom: calc(100% + 5px); padding: 2px 7px; border-radius: 4px; color: #0b0b0b; font: 700 11px/1.4 ui-sans-serif, system-ui, sans-serif; font-style: normal; white-space: nowrap; }
      .ag { position: fixed; left: 0; top: 0; display: none; transition: transform .38s cubic-bezier(.2,.8,.2,1); filter: drop-shadow(0 3px 6px rgba(0,0,0,.4)); }
      @media (prefers-reduced-motion: reduce) { .sel, .ag, .track b { transition: none; } }
      iframe { position: fixed; top: 12px; right: 12px; bottom: 12px; width: min(420px, calc(100vw - 24px)); height: calc(100vh - 24px); border: 0; border-radius: 22px; box-shadow: 0 24px 60px rgba(0,0,0,.45); pointer-events: auto; background: #0b0b0b; color-scheme: dark; }
    </style>
    <div class="box"><span class="chip">Get colours</span></div>
    <div class="loupe"><canvas width="11" height="11"></canvas><span></span></div>
    <div class="toast" role="status"></div>
    <div class="agents"></div>
    <div class="swarm" role="status" aria-live="polite">
      <span class="faces" aria-hidden="true"></span>
      <span><b class="count"></b> <span class="muted">agents</span></span>
      <span class="sep"></span>
      <span><b class="done">0</b> <span class="muted">/ <span class="total">0</span> layers</span></span>
      <span class="track"><b></b></span>
      <button type="button" class="speed" aria-label="Scan speed">1×</button>
      <button type="button" class="x halt" aria-label="Stop scanning"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    </div>
    <div class="bar" role="toolbar" aria-label="HueFont picker" hidden>
      <span class="mark" aria-hidden="true"><i style="height:11px"></i><i style="height:8px"></i><i style="height:5px"></i></span>
      <span class="msg"></span>
      <span class="seg">
        <button type="button" data-mode="image">Image</button>
        <button type="button" data-mode="colour">One colour</button>
      </span>
      <button type="button" class="stop">Stop <kbd>Esc</kbd></button>
    </div>`;
  const $ = (s) => root.querySelector(s);
  const box = $(".box");
  const bar = $(".bar");
  const loupe = $(".loupe");
  const loupeCtx = $(".loupe canvas").getContext("2d");
  const toast = $(".toast");

  root.querySelectorAll(".seg button").forEach((b) => b.addEventListener("click", () => start(b.dataset.mode)));
  $(".stop").addEventListener("click", stop);

  function mount() {
    if (!host.isConnected) document.documentElement.append(host);
  }

  function say(text) {
    toast.textContent = text;
    toast.style.display = "block";
    clearTimeout(say.t);
    say.t = setTimeout(() => (toast.style.display = "none"), 3200);
  }

  /* ---------- picking ---------- */

  async function start(mode) {
    mount();
    closePanel();
    const was = state.mode;
    state.mode = mode;
    bar.hidden = false;
    root.querySelectorAll(".seg button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
    $(".msg").textContent = mode === "image" ? "Click an image to get its colours" : "Click to pick a colour";
    box.style.display = "none";
    loupe.style.display = "none";
    if (!was) {
      addEventListener("mousemove", onMove, true);
      addEventListener("click", onClick, true);
      addEventListener("mousedown", block, true);
      addEventListener("mouseup", block, true);
      addEventListener("keydown", onKey, true);
      addEventListener("scroll", onScroll, true);
    }
    document.documentElement.style.cursor = "crosshair";
    if (mode === "colour") await takeShot();
  }

  function stop() {
    state.mode = null;
    state.target = null;
    state.shot = null;
    bar.hidden = true;
    box.style.display = "none";
    loupe.style.display = "none";
    document.documentElement.style.cursor = "";
    removeEventListener("mousemove", onMove, true);
    removeEventListener("click", onClick, true);
    removeEventListener("mousedown", block, true);
    removeEventListener("mouseup", block, true);
    removeEventListener("keydown", onKey, true);
    removeEventListener("scroll", onScroll, true);
  }

  function block(e) {
    if (isOurs(e)) return;
    e.preventDefault();
    e.stopPropagation();
  }

  function isOurs(e) {
    return e.composedPath().includes(host);
  }

  function onKey(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      stop();
    }
  }

  function onScroll() {
    if (state.mode === "colour") {
      state.shot = null;
      clearTimeout(onScroll.t);
      onScroll.t = setTimeout(takeShot, 250);
    } else {
      box.style.display = "none";
    }
  }

  function onMove(e) {
    if (isOurs(e)) {
      box.style.display = "none";
      loupe.style.display = "none";
      return;
    }
    if (state.mode === "image") {
      const el = pickable(e.clientX, e.clientY);
      state.target = el;
      if (!el) return (box.style.display = "none");
      const r = visibleRect(el);
      Object.assign(box.style, { display: "block", left: `${r.x - 3}px`, top: `${r.y - 3}px`, width: `${r.width + 6}px`, height: `${r.height + 6}px` });
    } else if (state.mode === "colour") {
      drawLoupe(e.clientX, e.clientY);
    }
  }

  function onClick(e) {
    if (isOurs(e)) return;
    e.preventDefault();
    e.stopPropagation();
    if (state.mode === "image" && state.target) analyze(state.target);
    else if (state.mode === "colour") pickColour(e.clientX, e.clientY);
  }

  /** The picture under the pointer: an <img>, <video>, <canvas>, <svg>, or anything with a background image. */
  function pickable(x, y) {
    for (const el of document.elementsFromPoint(x, y)) {
      if (el === host) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 24 || r.height < 24) continue;
      if (r.width >= innerWidth * 0.98 && r.height >= innerHeight * 0.98 && el.tagName !== "IMG" && el.tagName !== "VIDEO") continue;
      const tag = el.tagName;
      if (tag === "IMG" || tag === "VIDEO" || tag === "CANVAS" || tag === "PICTURE" || tag === "svg") return el;
      const bg = getComputedStyle(el).backgroundImage;
      if (bg && bg !== "none" && bg.includes("url(")) return el;
    }
    // Background photos often ignore the pointer (pointer-events: none), so hit-testing skips them: check bounds instead.
    const media = [...document.querySelectorAll("img, video, canvas")].reverse();
    return (
      media.find((el) => {
        const r = el.getBoundingClientRect();
        return r.width >= 24 && r.height >= 24 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && getComputedStyle(el).visibility !== "hidden";
      }) || null
    );
  }

  function visibleRect(el) {
    const r = el.getBoundingClientRect();
    const x = Math.max(0, r.left);
    const y = Math.max(0, r.top);
    return { x, y, width: Math.min(innerWidth, r.right) - x, height: Math.min(innerHeight, r.bottom) - y };
  }

  const frames = (n) => new Promise((res) => (function f(k) { k ? requestAnimationFrame(() => f(k - 1)) : res(); })(n));

  async function analyze(el) {
    stop();
    mount();
    const r = el.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) {
      el.scrollIntoView({ block: "center", behavior: "instant" });
      await frames(2);
    }
    const rect = { ...visibleRect(el), viewportWidth: innerWidth };
    host.style.display = "none"; // keep our own UI out of the screenshot
    await frames(2);
    let res;
    try {
      res = await chrome.runtime.sendMessage({ type: "analyze-rect", rect, dpr: devicePixelRatio });
    } finally {
      host.style.display = "";
    }
    if (!res || res.error) return say(res?.error || "Couldn't read that image.");
    openPanel(res.id);
  }

  /* ---------- one colour ---------- */

  async function takeShot() {
    host.style.display = "none";
    await frames(2);
    const res = await chrome.runtime.sendMessage({ type: "screenshot" }).catch((e) => ({ error: e.message }));
    host.style.display = "";
    if (!res || res.error) return say(res?.error || "Couldn't read this page.");
    // Decode from bytes, not a URL, so the page's content security rules don't apply.
    const bytes = Uint8Array.from(atob(res.dataUrl.split(",")[1]), (c) => c.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
    const c = document.createElement("canvas");
    c.width = bitmap.width;
    c.height = bitmap.height;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(bitmap, 0, 0);
    state.shot = { ctx, scale: bitmap.width / innerWidth };
  }

  function pixelAt(x, y) {
    const { ctx, scale } = state.shot;
    const d = ctx.getImageData(Math.round(x * scale), Math.round(y * scale), 1, 1).data;
    return rgbHex(d[0], d[1], d[2]);
  }

  function rgbHex(r, g, b) {
    return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
  }

  function drawLoupe(x, y) {
    if (!state.shot) return;
    const { ctx, scale } = state.shot;
    const img = ctx.getImageData(Math.round(x * scale) - 5, Math.round(y * scale) - 5, 11, 11);
    loupeCtx.putImageData(img, 0, 0);
    loupe.querySelector("span").textContent = pixelAt(x, y);
    const left = x + 150 > innerWidth ? x - 150 : x + 18;
    const top = y + 150 > innerHeight ? y - 150 : y + 18;
    Object.assign(loupe.style, { display: "block", left: `${left}px`, top: `${top}px` });
  }

  async function pickColour(x, y) {
    if (!state.shot) return;
    const hex = pixelAt(x, y);
    stop();
    const res = await chrome.runtime.sendMessage({ type: "save-colour", hex });
    if (!res || res.error) return say(res?.error || "Couldn't save that colour.");
    openPanel(res.id);
  }

  /* ---------- scan this site, like a team of agents ---------- */

  const swarm = $(".swarm");
  const agentsBox = $(".agents");
  const AGENTS = [
    { name: "Fonts", letter: "F", colour: "#a78bfa", job: "font" },
    { name: "Colours", letter: "C", colour: "#f472b6", job: "colour" },
    { name: "Images", letter: "I", colour: "#34d399", job: "image" },
    { name: "Buttons", letter: "B", colour: "#fbbf24", job: "colour" },
    { name: "Layout", letter: "L", colour: "#60a5fa", job: "layout" },
  ];
  let scanning = false;
  let speed = 1;
  $(".halt").addEventListener("click", () => (scanning = false));
  $(".speed").addEventListener("click", (e) => {
    speed = speed === 1 ? 2 : speed === 2 ? 4 : 1;
    e.currentTarget.textContent = `${speed}×`;
  });

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function parseColour(c) {
    const m = c && c.match(/rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?/);
    if (!m || (m[4] !== undefined && Number(m[4]) < 0.5)) return null;
    return [Number(m[1]), Number(m[2]), Number(m[3])];
  }

  /** The family as people know it: next/font and other bundlers rename fonts to things like "__satoshi_68c00e". */
  function cleanFamily(raw) {
    let f = raw.replace(/["']/g, "").trim();
    f = f.replace(/^_+/, "").replace(/_(?:[0-9a-f]{4,}|Fallback_[0-9a-f]+)$/i, "").replace(/[_-]+/g, " ").trim();
    if (f === f.toLowerCase()) f = f.replace(/\b\w/g, (c) => c.toUpperCase());
    return f || raw;
  }
  const familyOf = (style) => {
    const list = style.fontFamily.split(",").map((x) => x.trim());
    const real = list.find((x) => !/fallback/i.test(x)) || list[0];
    return cleanFamily(real);
  };

  /** Pictures the site uses: images, inline SVGs, CSS backgrounds, icons and the share image. */
  function collectAssets() {
    const out = [];
    const seen = new Set();
    const nameOf = (url, fallback) => {
      try {
        const u = new URL(url, location.href);
        const inner = u.searchParams.get("url");
        const path = inner ? new URL(inner, u).pathname : u.pathname;
        const last = decodeURIComponent(path.split("/").filter(Boolean).pop() || "");
        return (last && last.length < 80 ? last : fallback).replace(/[^\w.\- ]+/g, "-");
      } catch {
        return fallback;
      }
    };
    const add = (a) => {
      if (!a.src || seen.has(a.src) || out.length >= 160) return;
      if (a.src.startsWith("data:") && a.src.length > 300_000) return;
      if (/\.(woff2?|ttf|otf|eot)(\?|#|$)/i.test(a.src)) return;
      seen.add(a.src);
      out.push(a);
    };
    const abs = (u) => {
      if (!u || /^javascript:|^about:|^blob:/i.test(u.trim())) return null;
      try {
        return new URL(u.trim(), location.href).href;
      } catch {
        return null;
      }
    };
    const bestSrcset = (srcset) => {
      if (!srcset) return null;
      return srcset
        .split(",")
        .map((c) => c.trim().split(/\s+/))
        .map(([u, d]) => ({ u, n: parseFloat(d || "1") || 1 }))
        .sort((a, b) => b.n - a.n)[0]?.u || null;
    };
    const isLogo = (el) => /logo|brand/i.test(`${el.className?.baseVal ?? el.className ?? ""} ${el.id} ${el.getAttribute?.("alt") ?? ""} ${el.getAttribute?.("aria-label") ?? ""}`) || !!el.closest?.("header a[href='/'], nav a[href='/'], a[class*=logo]");

    for (const img of document.images) {
      const r = img.getBoundingClientRect();
      // Skip tracking pixels once decoded; keep lazy-loaded <img> that haven't fetched yet if they occupy space or have a real URL.
      if (img.complete && img.naturalWidth > 0 && img.naturalWidth < 8 && img.naturalHeight < 8) continue;
      if (!img.complete && r.width < 8 && r.height < 8 && !img.getAttribute("src") && !img.getAttribute("data-src")) continue;
      const rawSrc =
        img.currentSrc ||
        img.getAttribute("src") ||
        img.getAttribute("data-src") ||
        img.getAttribute("data-lazy-src") ||
        bestSrcset(img.getAttribute("srcset")) ||
        bestSrcset(img.getAttribute("data-srcset"));
      const src = abs(rawSrc);
      if (!src || src.startsWith("data:image/gif;base64,R0lGOD")) continue;
      const w = img.naturalWidth || Math.round(r.width) || 0;
      const h = img.naturalHeight || Math.round(r.height) || 0;
      const svg = /\.svg(\?|#|$)/i.test(src) || src.startsWith("data:image/svg");
      add({ src, type: isLogo(img) ? "logo" : svg ? "svg" : "image", w, h, name: nameOf(src, img.alt || "image") });
    }
    for (const source of document.querySelectorAll("picture source[srcset]")) {
      const src = abs(bestSrcset(source.getAttribute("srcset")));
      if (src) add({ src, type: "image", w: 0, h: 0, name: nameOf(src, "image") });
    }
    for (const el of document.body.getElementsByTagName("*")) {
      const r = el.getBoundingClientRect();
      for (const pseudo of [null, "::before", "::after"]) {
        const bg = getComputedStyle(el, pseudo).backgroundImage;
        if (!bg || bg === "none" || !bg.includes("url(")) continue;
        for (const m of bg.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
          const src = abs(m[1]);
          if (src) add({ src, type: "image", w: Math.round(r.width), h: Math.round(r.height), name: nameOf(src, "background") });
        }
      }
    }
    for (const video of document.querySelectorAll("video[poster]")) {
      const src = abs(video.getAttribute("poster"));
      if (src) add({ src, type: "image", w: Math.round(video.getBoundingClientRect().width), h: Math.round(video.getBoundingClientRect().height), name: nameOf(src, "poster") });
    }
    for (const link of document.querySelectorAll("link[rel~='icon'], link[rel='apple-touch-icon']")) {
      const src = abs(link.href);
      if (src) add({ src, type: "icon", w: 0, h: 0, name: nameOf(src, "favicon") });
    }
    const og = document.querySelector("meta[property='og:image'], meta[name='twitter:image']")?.content;
    if (og && abs(og)) add({ src: abs(og), type: "image", w: 0, h: 0, name: nameOf(abs(og), "share-image") });
    let n = 0;
    for (const svg of document.querySelectorAll("svg")) {
      if (out.length >= 160) break;
      if (svg.parentElement?.closest("svg")) continue;
      const r = svg.getBoundingClientRect();
      if (r.width < 12 || r.height < 12) continue;
      const clone = svg.cloneNode(true);
      clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      if (!clone.getAttribute("width")) clone.setAttribute("width", String(Math.round(r.width)));
      if (!clone.getAttribute("height")) clone.setAttribute("height", String(Math.round(r.height)));
      // currentColor comes from the page; bake it in so the file looks the same on its own.
      const colour = getComputedStyle(svg).color;
      let text = new XMLSerializer().serializeToString(clone).replace(/currentColor/g, colour);
      if (text.length > 120_000 || /<use[^>]+href="#/.test(text)) continue;
      n++;
      add({ src: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(text), type: isLogo(svg) ? "logo" : "svg", w: Math.round(r.width), h: Math.round(r.height), name: `${isLogo(svg) ? "logo" : "icon"}-${n}.svg` });
    }
    const order = { logo: 0, icon: 1, image: 2, svg: 3 };
    return out.sort((x, y) => order[x.type] - order[y.type]);
  }
  const hex = (rgb) => rgbHex(...rgb.map((v) => Math.round(v)));

  /** Fonts by how much text uses them, colours by how much of the page they cover, and the layers worth visiting. */
  function read() {
    const fonts = new Map();
    const colours = [];
    const layers = [];
    let chars = 0;
    const els = document.body ? document.body.getElementsByTagName("*") : [];
    for (let i = 0; i < els.length && i < 6000; i++) {
      const el = els[i];
      if (el === host || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|HUEFONT-PICKER|BR)$/.test(el.tagName)) continue;
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      let text = 0;
      for (const n of el.childNodes) if (n.nodeType === 3) text += n.textContent.trim().length;
      const bg = parseColour(style.backgroundColor);
      const tag = el.tagName;
      const isImage = r.width >= 40 && r.height >= 40 && (tag === "IMG" || tag === "VIDEO" || tag === "svg" || tag === "CANVAS" || (style.backgroundImage !== "none" && style.backgroundImage.includes("url(")));
      const isButton = tag === "BUTTON" || el.getAttribute("role") === "button" || (tag === "A" && bg);
      if (text) {
        chars += text;
        const fam = familyOf(style);
        const ft = fonts.get(fam) || { family: fam, chars: 0, weights: new Set() };
        ft.chars += text;
        ft.weights.add(Number(style.fontWeight) || 400);
        fonts.set(fam, ft);
        const fg = parseColour(style.color);
        if (fg) colours.push({ rgb: fg, w: text * 40 });
      }
      if (bg) colours.push({ rgb: bg, w: Math.min(r.width * r.height, innerWidth * innerHeight) / 25 });
      if (r.width < 16 || r.height < 10 || r.height > innerHeight * 1.2) continue;
      const job = isButton ? "button" : isImage ? "image" : text > 2 ? "font" : bg ? "colour" : /^(SECTION|HEADER|NAV|FOOTER|MAIN|ARTICLE|ASIDE)$/.test(tag) ? "layout" : null;
      if (job) layers.push({ el, job, y: r.top + scrollY });
    }
    const page = parseColour(getComputedStyle(document.body || document.documentElement).backgroundColor) || [255, 255, 255];
    colours.push({ rgb: page, w: (innerWidth * innerHeight) / 12 });

    const merged = [];
    for (const c of colours.sort((a, b) => b.w - a.w)) {
      const near = merged.find((m) => Math.hypot(m.rgb[0] - c.rgb[0], m.rgb[1] - c.rgb[1], m.rgb[2] - c.rgb[2]) < 26);
      if (near) near.w += c.w;
      else merged.push({ ...c });
    }
    const total = merged.reduce((t, m) => t + m.w, 0) || 1;
    const palette = merged
      .sort((a, b) => b.w - a.w)
      .slice(0, 6)
      .map((m) => ({ hex: hex(m.rgb), share: Math.max(1, Math.round((m.w / total) * 100)) }));
    const fontList = [...fonts.values()]
      .sort((a, b) => b.chars - a.chars)
      .slice(0, 4)
      .map((f) => ({ family: f.family, weights: [...f.weights].sort((a, b) => a - b), share: Math.max(1, Math.round((f.chars / (chars || 1)) * 100)) }));
    return { palette, fonts: fontList, layers, assets: collectAssets() };
  }

  function labelFor(layer) {
    const st = getComputedStyle(layer.el);
    if (layer.job === "font") return `${familyOf(st)} ${Math.round(parseFloat(st.fontSize))}px`;
    if (layer.job === "image") return "Image";
    const bg = parseColour(st.backgroundColor);
    const fg = parseColour(st.color);
    if (layer.job === "button") return bg ? `Button ${hex(bg)}` : "Button";
    return bg ? hex(bg) : fg ? hex(fg) : layer.el.tagName.toLowerCase();
  }

  /** One agent: a cursor and its own selection box, moving to a layer and measuring it. */
  function makeAgent(a) {
    const sel = document.createElement("div");
    sel.className = "sel";
    sel.innerHTML = `<i></i><i></i><i></i><i></i><em style="background:${a.colour}"></em><b></b>`;
    const cur = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    cur.setAttribute("class", "ag");
    cur.setAttribute("width", "22");
    cur.setAttribute("height", "22");
    cur.setAttribute("viewBox", "0 0 24 24");
    cur.innerHTML = `<path d="M4 3l7.5 18 2.6-7.4L21.5 11z" fill="${a.colour}" stroke="#0b0b0b" stroke-width="1.4" stroke-linejoin="round"/>`;
    agentsBox.append(sel, cur);
    return {
      ...a,
      show(layer) {
        const r = layer.el.getBoundingClientRect();
        const top = Math.max(2, r.top);
        const h = Math.max(8, Math.min(innerHeight - 4, r.bottom) - top);
        sel.querySelector("em").textContent = `${a.letter} · ${labelFor(layer)}`;
        sel.querySelector("b").textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`;
        Object.assign(sel.style, { display: "block", left: `${r.left}px`, top: `${top}px`, width: `${r.width}px`, height: `${h}px` });
        cur.style.display = "block";
        cur.style.transform = `translate(${Math.min(innerWidth - 26, r.left + r.width * (0.3 + Math.random() * 0.5))}px, ${top + Math.min(h - 6, h * (0.3 + Math.random() * 0.5))}px)`;
      },
      hide() {
        sel.style.display = "none";
        cur.style.display = "none";
      },
      remove() {
        sel.remove();
        cur.remove();
      },
    };
  }

  async function scan() {
    if (scanning) return;
    stop();
    closePanel();
    mount();
    scanning = true;
    const startY = scrollY;
    const site = location.hostname.replace(/^www\./, "");
    const data = read();

    // Visit at most three screens, about a dozen layers each, so the tour stays short.
    const screens = [];
    for (let s = 0; s < 3; s++) {
      const y0 = startY + s * innerHeight * 0.85;
      const inView = data.layers.filter((l) => l.y >= y0 && l.y < y0 + innerHeight * 0.85);
      if (!inView.length) break;
      const step = Math.max(1, Math.floor(inView.length / 12));
      screens.push({ y: y0, layers: inView.filter((_, i) => i % step === 0).slice(0, 12) });
    }
    const total = screens.reduce((t, s) => t + s.layers.length, 0);
    let done = 0;

    const team = AGENTS.map(makeAgent);
    swarm.querySelector(".faces").innerHTML = AGENTS.map((a) => `<i style="background:${a.colour}">${a.letter}</i>`).join("");
    swarm.querySelector(".count").textContent = String(AGENTS.length);
    swarm.querySelector(".total").textContent = String(data.layers.length);
    swarm.style.display = "flex";
    const progress = () => {
      swarm.querySelector(".done").textContent = String(Math.round((done / (total || 1)) * data.layers.length));
      swarm.querySelector(".track b").style.width = `${(done / (total || 1)) * 100}%`;
    };
    progress();

    for (const screen of screens) {
      if (!scanning) break;
      if (Math.abs(scrollY - screen.y) > 20) {
        team.forEach((t) => t.hide());
        scrollTo({ top: screen.y, behavior: calm ? "instant" : "smooth" });
        await sleep(calm ? 60 : 600 / speed);
      }
      // Hand each layer to the agent whose job fits it best, then let them all work at once.
      const queues = team.map(() => []);
      screen.layers.forEach((l, i) => {
        const fit = team.findIndex((t, k) => t.job === l.job && queues[k].length <= Math.ceil(screen.layers.length / team.length));
        queues[fit >= 0 ? fit : i % team.length].push(l);
      });
      await Promise.all(
        team.map(async (agent, k) => {
          await sleep(k * 90);
          for (const layer of queues[k]) {
            if (!scanning) return;
            agent.show(layer);
            await sleep((calm ? 140 : 520 + Math.random() * 260) / speed);
            done++;
            progress();
          }
        }),
      );
    }

    team.forEach((t) => t.remove());
    if (!scanning) {
      swarm.style.display = "none";
      scrollTo({ top: startY, behavior: "instant" });
      return;
    }
    done = total;
    progress();
    scanning = false;
    // Re-collect assets after scrolling so newly loaded lazy images and their dimensions are included.
    const latestAssets = collectAssets();
    const mergedAssets = [...data.assets];
    for (const a of latestAssets) {
      const idx = mergedAssets.findIndex((x) => x.src === a.src);
      if (idx < 0) mergedAssets.push(a);
      else if (a.w > 0 && mergedAssets[idx].w === 0) mergedAssets[idx] = { ...mergedAssets[idx], w: a.w, h: a.h };
    }
    scrollTo({ top: startY, behavior: calm ? "instant" : "smooth" });
    const { layers, assets: _initialAssets, ...found } = data;
    const res = await chrome.runtime.sendMessage({ type: "save-result", result: { kind: "site", ...found, assets: mergedAssets, site, url: location.href, thumb: null } });
    await sleep(350);
    swarm.style.display = "none";
    if (!res || res.error) return say(res?.error || "Couldn't save the scan.");
    openPanel(res.id);
  }


  /* ---------- results panel ---------- */

  function openPanel(id) {
    mount();
    closePanel();
    const frame = document.createElement("iframe");
    frame.title = "HueFont results";
    frame.src = chrome.runtime.getURL(`panel.html#${id}`);
    root.append(frame);
    state.panel = frame;
  }

  function closePanel() {
    state.panel?.remove();
    state.panel = null;
  }

  addEventListener("message", (e) => {
    if (!state.panel || e.source !== state.panel.contentWindow) return;
    if (e.data === "huefont:close") closePanel();
    if (e.data === "huefont:again") start("image");
  });

  /* ---------- messages from the extension ---------- */

  chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
    if (msg.type === "start") start(msg.mode || "image");
    if (msg.type === "scan") scan();
    if (msg.type === "pick-src") {
      const el = [...document.images].find((i) => i.currentSrc === msg.src || i.src === msg.src);
      el ? analyze(el) : start("image");
    }
    if (msg.type === "pick-index") {
      const el = document.querySelector(`[data-huefont-i="${Number(msg.i)}"]`);
      el ? analyze(el) : start("image");
    }
    reply({ ok: true });
  });

  window.__huefont = true;
})();
