const $ = (id) => document.getElementById(id);

const PRESETS = {
  midnight: { preset: "midnight", brightness: 96, contrast: 100, sepia: 10, dimImages: true },
  oled: { preset: "oled", brightness: 88, contrast: 112, sepia: 0, dimImages: true },
  paper: { preset: "paper", brightness: 98, contrast: 96, sepia: 32, dimImages: true }
};

const DEF = {
  enabled: false,
  brightness: 96,
  contrast: 100,
  sepia: 10,
  dimImages: true,
  preset: "midnight",
  disabledSites: []
};

let host = "";
let activeTabId = null;

function toast(m) {
  const t = $("toast");
  if (!t) return;
  t.textContent = m;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1600);
}

async function getCfg() {
  const { dtCfg } = await chrome.storage.local.get("dtCfg");
  return { ...DEF, ...(dtCfg || {}) };
}

let saveQueue = Promise.resolve();
let checkedInject = false;
function save(patch) {
  saveQueue = saveQueue.then(async () => {
    const next = { ...(await getCfg()), ...patch };
    await chrome.storage.local.set({ dtCfg: next });
    if (!checkedInject) {
      checkedInject = true;
      await ensureInjected();
    }
    render();
  });
  return saveQueue;
}

async function ensureInjected() {
  if (!activeTabId || !host) return;
  try {
    await chrome.tabs.sendMessage(activeTabId, { type: "DT_PING" });
  } catch {
    chrome.scripting.executeScript({
      target: { tabId: activeTabId },
      files: ["content/dusk_engine.js"]
    }).catch(() => {});
  }
}

async function render() {
  const c = await getCfg();
  $("masterToggle").checked = c.enabled;
  $("bRange").value = c.brightness;
  $("bVal").textContent = `${c.brightness}%`;
  $("cRange").value = c.contrast;
  $("cVal").textContent = `${c.contrast}%`;
  $("sRange").value = c.sepia;
  $("sVal").textContent = `${c.sepia}%`;
  $("dimImgToggle").checked = c.dimImages;

  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.preset === (c.preset || "midnight"));
  });

  if (host) {
    const off = c.disabledSites.includes(host);
    $("siteBtn").disabled = false;
    $("siteBtn").textContent = off ? `Re-enable on ${host}` : `Exclude ${host}`;
  }

  const sites = c.disabledSites || [];
  $("exCount").textContent = String(sites.length);
  $("clearExBtn").disabled = !sites.length;

  const list = $("exList");
  list.textContent = "";
  if (!sites.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.style.padding = "10px";
    empty.textContent = "No excluded sites.";
    list.appendChild(empty);
    return;
  }

  sites.forEach((s) => {
    const item = document.createElement("div");
    item.className = "list-item";
    const lbl = document.createElement("span");
    lbl.className = "truncate";
    lbl.textContent = s;
    const rm = document.createElement("button");
    rm.className = "btn btn-ghost";
    rm.textContent = "×";
    rm.style.padding = "2px 6px";
    rm.title = `Remove ${s}`;
    rm.addEventListener("click", async () => {
      const cur = await getCfg();
      save({ disabledSites: cur.disabledSites.filter((x) => x !== s) });
    });
    item.append(lbl, rm);
    list.appendChild(item);
  });
}

(async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    activeTabId = tab?.id || null;
    if (tab?.url) {
      const u = new URL(tab.url);
      if (u.protocol === "http:" || u.protocol === "https:") {
        host = u.hostname.replace(/^www\./, "");
      } else if (u.protocol === "file:") {
        host = "local-file";
      }
    }
  } catch {
    host = "";
  }
  if (!host) {
    $("siteBtn").disabled = true;
    $("siteBtn").textContent = "Internal Chrome page";
  } else {
    await ensureInjected();
  }
  render();
})();

$("masterToggle").addEventListener("change", (e) => save({ enabled: e.target.checked }));
$("bRange").addEventListener("input", (e) => save({ brightness: Number(e.target.value) }));
$("cRange").addEventListener("input", (e) => save({ contrast: Number(e.target.value) }));
$("sRange").addEventListener("input", (e) => save({ sepia: Number(e.target.value) }));
$("dimImgToggle").addEventListener("change", (e) => save({ dimImages: e.target.checked }));

document.querySelectorAll("[data-preset]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const p = PRESETS[btn.dataset.preset];
    if (p) save(p);
  });
});

$("resetSlidersBtn").addEventListener("click", () => {
  save({ brightness: DEF.brightness, contrast: DEF.contrast, sepia: DEF.sepia, dimImages: DEF.dimImages, preset: DEF.preset });
  toast("Sliders restored to defaults");
});

$("siteBtn").addEventListener("click", async () => {
  if (!host) return;
  const c = await getCfg();
  const next = c.disabledSites.includes(host) ? c.disabledSites.filter((x) => x !== host) : [...c.disabledSites, host];
  save({ disabledSites: next });
});

$("clearExBtn").addEventListener("click", () => {
  save({ disabledSites: [] });
  toast("Cleared excluded sites");
});
