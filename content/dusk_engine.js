// DuskTint — Zero-Flash Adaptive Dark Mode Engine
(() => {
  if (window.__duskTintLoaded) return;
  window.__duskTintLoaded = true;

  const HOST = location.protocol === "file:" ? "local-file" : location.hostname.replace(/^www\./, "");
  const SID = "dusktint-style";
  const DEF = {
    enabled: false,
    brightness: 96,
    contrast: 100,
    sepia: 10,
    dimImages: true,
    preset: "midnight",
    disabledSites: []
  };

  function parseBgLuminance(el) {
    if (!el) return null;
    const bg = getComputedStyle(el).backgroundColor;
    if (!bg || bg === "transparent") return null;
    const m = bg.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (!m) return null;
    const alpha = m[4] !== undefined ? parseFloat(m[4]) : 1;
    if (alpha < 0.15) return null;
    return 0.299 * +m[1] + 0.587 * +m[2] + 0.114 * +m[3];
  }

  function isNativelyDark() {
    const candidates = [
      document.documentElement,
      document.body,
      document.querySelector("ytd-app, #app, #root, #__next, main")
    ];
    for (const el of candidates) {
      const lum = parseBgLuminance(el);
      if (lum !== null) {
        return lum >= 0 && lum < 85;
      }
    }
    const cs = document.documentElement ? getComputedStyle(document.documentElement).colorScheme : "";
    return cs.trim() === "dark";
  }

  function apply(cfg) {
    const c = { ...DEF, ...(cfg || {}) };
    let st = document.getElementById(SID);
    const blocked = (c.disabledSites || []).includes(HOST);
    if (!c.enabled || blocked || isNativelyDark()) {
      st?.remove();
      return;
    }
    if (!st) {
      st = document.createElement("style");
      st.id = SID;
      (document.head || document.documentElement).appendChild(st);
    }
    const imgBright = c.dimImages ? 0.82 : 1.0;
    const inv = c.preset === "oled" ? 1.0 : 0.92;
    const bgCol = c.preset === "oled" ? "#000000" : "#111318";
    st.textContent = `
      html {
        color-scheme: dark !important;
        filter: invert(${inv}) hue-rotate(180deg) brightness(${c.brightness}%) contrast(${c.contrast}%) sepia(${c.sepia}%) !important;
        background-color: ${bgCol} !important;
      }
      img:not(picture img), picture, video, canvas,
      [style*="background-image"][style*="url("]:empty,
      iframe[src*="youtube"], iframe[src*="vimeo"] {
        filter: invert(1) hue-rotate(180deg) brightness(${imgBright}) !important;
        transition: filter 0.2s ease !important;
      }
      img:not(picture img):hover, picture:hover, video:hover {
        filter: invert(1) hue-rotate(180deg) brightness(1) !important;
      }
    `;
  }

  let lastCfg = DEF;
  chrome.storage.local.get("dtCfg", ({ dtCfg }) => {
    lastCfg = dtCfg || DEF;
    apply(lastCfg);
  });
  chrome.storage.onChanged.addListener((ch) => {
    if (ch.dtCfg?.newValue) {
      lastCfg = ch.dtCfg.newValue;
      apply(lastCfg);
    }
  });
  chrome.runtime.onMessage.addListener((msg, _s, sendResponse) => {
    if (msg?.type === "DT_PING") sendResponse({ ok: true });
  });
  document.addEventListener("DOMContentLoaded", () => apply(lastCfg));
  window.addEventListener("load", () => apply(lastCfg));
})();
