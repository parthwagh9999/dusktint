# DuskTint — Adaptive Universal Dark Mode Studio

> Applies contrast-aware dark mode to blinding white websites with zero-flash injection, native-dark detection, and bright-image dimming.

**Manifest V3 (`v1.1.0`)** · Local-First · Zero Login · Zero Tracking

![DuskTint Preview](docs/preview.png)

## What It Can Do (Screenshots)

| 1. Brightness & Sepia Panel | 2. Custom Tint Sliders |
| :---: | :---: |
| ![1. Brightness & Sepia Panel](docs/01-overview.png)<br>_Configure smart dark inversion, sepia warmth, and image dimming._ | ![2. Custom Tint Sliders](docs/02-action.png)<br>_Fine-tuned brightness, contrast, and eye-safe sepia calibration._ |

| 3. Live Webpage Dark Transformation | 4. Per-Site Exclusion Toggle |
| :---: | :---: |
| ![3. Live Webpage Dark Transformation](docs/03-controls.png)<br>_Applies glare-free inverted styling while preserving image visibility._ | ![4. Per-Site Exclusion Toggle](docs/04-result.png)<br>_Exclude specific domains from dark rendering cleanly._ |

## Overview
Eye-friendly universal dark mode with zero-flash injection, presets, warm sepia filter, and bright-image dimming. Built using `Toolbar Action Popup, Content Script Page Integration, Background Service Worker` with `chrome.storage.local` persistence and zero external dependencies.

## Features
- Zero-flash `document_start` CSS injection (including `file://` local HTML support)
- Auto-detects already-dark & OLED-black websites and skips them cleanly
- Presets (`Midnight`, `OLED Black`, `Warm Paper`) plus Brightness, Contrast, Warm Sepia, and Image Comfort Dimmer
- Counter-inverts standalone images, `<picture>`, videos, and canvas without double-inversion
- Per-site toggle & Excluded Sites manager with one-click Restore Defaults

## Reset & Data Controls
Dedicated recovery and reset actions are built into the UI so you can clear state cleanly at any point:

- `Restore Default Sliders`
- `Clear Excluded`

## Permissions & Privacy
**Permissions declared in `manifest.json`:** `storage, activeTab, scripting, tabs`

- **`storage`**: Persists user preferences, rules, and local data inside `chrome.storage` without external servers.
- **`activeTab`**: Grants temporary access to the currently active tab solely upon explicit toolbar or shortcut invocation.
- **`scripting`**: Injects local styles or reader/helper scripts into pages when requested.
- **`tabs`**: Reads/manages open browser tabs, URLs, or titles only when performing user-initiated tab actions.

- **Host access (`<all_urls>`)**: Used solely for local DOM integration without sending page data off-device.

All data stays inside your browser profile. See [PRIVACY.md](PRIVACY.md).

## Install Locally (Developer Mode)
1. Clone or download this repository:
   ```bash
   git clone https://github.com/parthwagh9999/dusktint.git
   ```
2. Open Chrome and go to `chrome://extensions`.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the cloned `dusktint` folder.

## Project Structure
```text
dusktint/
.gitignore
LICENSE.md
PRIVACY.md
README.md
background.js
manifest.json
content/
  dusk_engine.js
docs/
  preview.png
  01-overview.png
  02-action.png
  03-controls.png
  04-result.png
icons/
  icon128.png
  icon16.png
  icon48.png
popup/
  popup.css
  popup.html
  popup.js
```

## License
Source-Available for **Personal, Non-Commercial Use Only**. See [LICENSE.md](LICENSE.md).
