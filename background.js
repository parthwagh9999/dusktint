// DuskTint — Safe Content Script Backfill Worker
async function backfillDuskTint() {
  try {
    const tabs = await chrome.tabs.query({ url: ["http://*/*", "https://*/*", "file://*/*"] });
    for (const tab of tabs) {
      if (!tab.id) continue;
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content/dusk_engine.js"]
      }).catch(() => {});
    }
  } catch {
    // Ignore restricted tab query errors
  }
}

chrome.runtime.onInstalled.addListener(() => {
  backfillDuskTint();
});

chrome.runtime.onStartup.addListener(() => {
  backfillDuskTint();
});
