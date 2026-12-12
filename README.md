<p align="center">
  <img src="./docs/svg/hero-banner.svg" alt="Browser Time v1.2 — Live Productivity & Time Tracking Banner" width="100%" />
</p>

<h1 align="center">Browser Time — Productivity &amp; Time Tracking Extension (v1.2)</h1>

<p align="center">
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19.0-61dafb?logo=react&logoColor=black" alt="React 19" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.8-3178c6?logo=typescript&logoColor=white" alt="TypeScript 5.8" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" /></a>
  <a href="https://vite.dev/"><img src="https://img.shields.io/badge/Vite-6.2-646cff?logo=vite&logoColor=white" alt="Vite 6.2" /></a>
  <a href="https://developer.chrome.com/docs/extensions/"><img src="https://img.shields.io/badge/Extension-Chrome_&_Firefox_MV3-10b981?logo=googlechrome&logoColor=white" alt="Chrome and Firefox MV3" /></a>
  <img src="https://img.shields.io/badge/Version-1.2-4EECD3" alt="Version 1.2" />
  <img src="https://img.shields.io/badge/Privacy-100%25_Local_Storage-10b981" alt="100% Local Storage" />
</p>

**Browser Time** is a privacy-first productivity analytics dashboard and cross-browser **Manifest V3** extension for **Google Chrome**, **Chromium browsers** (Edge, Brave, Arc), and **Mozilla Firefox**. It tracks active tab usage locally in your browser, classifies domains into Productive, Neutral, Distracting, and Custom categories, visualizes revisit habits across months, and lets you scrub or play back any full day of browsing chronologically with **Browsing Replay**.

---

## 📑 Table of Contents

- [Live Architecture & How It Works](#-live-architecture--how-it-works)
- [Live Calendar & Browsing Replay Preview](#-live-calendar--browsing-replay-preview)
- [Core Features (v1.2)](#-core-features-v12)
- [Privacy, Accuracy & Firefox AMO Compliance](#-privacy-accuracy--firefox-amo-compliance)
- [Prerequisites](#-prerequisites)
- [Quick Start (Local Web Dev)](#-quick-start-local-web-dev)
- [Compiling the Extension (Chrome & Firefox)](#-compiling-the-extension-chrome--firefox)
- [Testing in Google Chrome & Chromium](#-testing-in-google-chrome--chromium)
- [Testing in Mozilla Firefox](#-testing-in-mozilla-firefox)
- [Creating & Validating a Firefox `.xpi` Package](#-creating--validating-a-firefox-xpi-package)
- [Project Directory Structure](#-project-directory-structure)
- [Available npm Scripts](#-available-npm-scripts)
- [Troubleshooting & FAQ](#-troubleshooting--faq)

---

## ⚙️ Live Architecture & How It Works

<p align="center">
  <img src="./docs/svg/how-it-works-architecture.svg" alt="Browser Time Live Architecture & Data Pipeline SVG" width="100%" />
</p>

1. **Background Event Capture (`public/background.js`)**:
   - Listens to `tabs.onActivated`, `tabs.onUpdated`, `tabs.onRemoved`, `windows.onFocusChanged`, `windows.onRemoved`, `idle.onStateChanged`, and periodic `alarms` (`browsertime-heartbeat`).
   - Clicking the browser toolbar icon opens the full analytics dashboard directly in a new tab (`index.html#/dashboard`).
   - Closing a browser window, switching to an unfocused window, closing the active tab, or triggering OS idle/lock **immediately commits elapsed time and halts the timer** so closed or idle windows never accrue phantom usage.
2. **Local Persistence (`browsertime_telemetry_v1`)**:
   - All tracked domain totals, timestamped `WebsiteVisit` sessions, custom domain tags, and user preferences persist exclusively inside `chrome.storage.local` / `browser.storage.local` and `localStorage`.
3. **Overlap-Safe Analytics Engines (`src/services/`)**:
   - `timeTrackingService.ts`: Pub/Sub React bridge, domain classifier, score calculation, and window-lifecycle handlers.
   - `websiteReturnService.ts`: Normalizes visits, merges short `< 5 min` tab-switch returns into coherent sessions, and splits midnight-crossing visits accurately by local date (`YYYY-MM-DD`).
   - `calendarReplayService.ts`: Produces overlap-free daily summaries, monthly patterns, multi-day hourly comparisons, and 24-hour chronological replay events.

---

## 🎬 Live Calendar & Browsing Replay Preview

<p align="center">
  <img src="./docs/svg/live-replay-calendar-demo.svg" alt="Website Calendar and 24-Hour Browsing Replay Animated SVG" width="100%" />
</p>

Select any day in the **Website Calendar** and click **Replay This Day** to launch the interactive **Browsing Replay** timeline (`12:00 AM`–`11:59 PM`) with variable playback speeds (`0.5x`–`50x`), draggable scrubbing, live cumulative counters, explicit `Idle` / `Unfocused` / `Paused` bands, and end-of-day replay statistics.

---

## 🚀 Core Features (v1.2)

### 1. Command Dashboard & Weekly Trends (`#/dashboard`)
- **Live KPI Cards & Productivity Gauge**: Real-time Active Time, Productive Focus %, Distraction %, and circular Productivity Score (`0–100`) with factor breakdown.
- **Weekly Trends**: Interactive Recharts line chart visualizing productivity score progression over the last 7 days.
- **12-Week Browsing Heatmap**: GitHub-style intensity grid with hover tooltips and clickable day summaries.
- **24-Hour Hourly Breakdown & Top Websites**: Stacked area activity curves and ranked domain breakdown.

### 2. Website Return Analysis (`#/return-analysis`)
- **Real Tracked Website Overview**: Search, filter by category/custom tags, and sort tracked sites by total time, visit count, average duration, or recency.
- **Monthly Heatmap & Usage Timeline**: Per-website GitHub-style monthly calendar alongside horizontal 24-hour (`00:00–24:00`) per-day visit bars showing exact session start/end timestamps.
- **Return Frequency & Cross-Site Comparison**: Month-over-month deltas, return gap intervals, and multi-website comparison charts.

### 3. Website Visit Calendar (`#/calendar`)
- **Month / Week / Day Views**: Monday–Sunday 7-column calendar displaying total time, website count, visit count, activity intensity levels, and category color bars (**Green** Productive, **Blue** Neutral, **Red** Distracting, **Orange** Custom Categories).
- **Calendar Heatmap Mode**: Switch metrics across Total Time, Productive Time, Distraction Time, Visits, or Websites Visited.
- **Daily Details Panel**: Complete 9-metric daily summary, sortable website list with inline daily site analytics, and chronological session timeline with previous/next website context.
- **Compare Different Days & Monthly Patterns**: Overlaid Recharts hourly line comparisons between any two dates, monthly peak/focus records, and per-website monthly highlights.

### 4. Browsing Replay (inside `#/calendar` → `Replay This Day`)
- **24-Hour Interactive Playhead**: Color-coded blocks for website sessions, `Idle`, `Browser Unfocused`, and `Tracking Paused` intervals, leaving untracked periods cleanly marked as `Unrecorded` rather than mislabeling them as idle.
- **Media Transport & Keyboard Shortcuts**: Play, Pause, Stop, Previous Session, Next Session, Replay from Beginning, Speed selector (`0.5x`–`50x`), configurable compression rate (`30s/sec`–`10m/sec`), and keyboard controls (`Space`, `←`, `→`).
- **Live Telemetry & Filterable Event List**: Real-time active domain, page title, session timer, cumulative totals, event category filters, and an End-of-Replay summary card.

### 5. Theme Support, Tabs, History & Settings
- **Dark & Light Modes**: Instant Sun/Moon theme switcher synchronized across sidebar, header, charts, heatmaps, and persisted settings (`html.theme-light`).
- **Today (`#/today`), Websites (`#/websites`), Tabs (`#/tabs`), Productivity (`#/productivity`), History (`#/history`), & Settings (`#/settings`)**: Complete domain classification rules, excluded domain management, JSON export/import backup (`v1.2`), and Extension Popup `360px × 520px` live preview modal.

---

## 🛡️ Privacy, Accuracy & Firefox AMO Compliance

- **Zero External Transmission**: All browsing telemetry stays strictly inside the user's browser storage (`data_collection_permissions: { "required": ["none"] }`).
- **Firefox AMO Security Rules**: Zero `innerHTML`, `outerHTML`, or `dangerouslySetInnerHTML` assignments in application source code, and zero dynamic variable `import(...)` expressions (only static `React.lazy` chunks).
- **Clean Real-vs-Sample Data Separation**: Website Return Analysis operates strictly on real recorded `WebsiteVisit` history; Website Calendar & Browsing Replay use real recorded sessions whenever available and fall back read-only to deterministic sample data only before real tracking data exists.

---

## 💻 Prerequisites

1. **Node.js**: `v18.0.0` or higher (`v20.x` or `v22.x` LTS recommended)
2. **npm** (bundled with Node.js) or **bun** / **pnpm**
3. **Google Chrome** / Chromium browser (`v109+` for Manifest V3)
4. **Mozilla Firefox** (`v109+` for Manifest V3 support, or Firefox Developer Edition)

---

## ⚡ Quick Start (Local Web Dev)

```bash
# 1. Install dependencies
npm install

# 2. Start the Vite development server on http://localhost:3000
npm run dev
```

> **Tip**: Click **"Extension Popup"** in the left sidebar at any time to preview the compact `360px × 520px` toolbar popup experience inside the web app.

---

## 📦 Compiling the Extension (Chrome & Firefox)

```bash
npm run clean
npm run build
```

This runs Vite (`base: './'`) and `scripts/build-extensions.js`, generating:
- **`dist/`** — Standalone compiled web bundle
- **`chrome-dist/`** — Chrome/Edge/Brave/Arc Manifest V3 extension (`service_worker: "background.js"`)
- **`firefox-dist/`** — Firefox Manifest V3 extension (`scripts: ["background.js"]`, `gecko.id`, `data_collection_permissions`)

```
├── chrome-dist/                 # Load unpacked into chrome://extensions
│   ├── assets/                  # Bundled JS and CSS chunks
│   ├── icons/                   # Extension icons (16px, 48px, 128px PNGs + SVG)
│   ├── background.js            # Background service worker
│   ├── index.html               # Analytics dashboard & popup entrypoint
│   └── manifest.json            # Chrome MV3 manifest (v1.2)
│
└── firefox-dist/                # Load unpacked into about:debugging
    ├── assets/                  # Bundled JS and CSS chunks
    ├── icons/                   # Extension icons
    ├── background.js            # Background script
    ├── index.html               # Analytics dashboard & popup entrypoint
    └── manifest.json            # Firefox MV3 manifest (v1.2 + Gecko settings)
```

---

## 🌐 Testing in Google Chrome & Chromium

1. Open `chrome://extensions` (or `edge://extensions` / `brave://extensions`).
2. Toggle **Developer mode** to **ON**.
3. Click **Load unpacked** and select the **`chrome-dist/`** folder.
4. Verify **Browser Time — Productivity & Time Tracking** appears at version **`1.2`**.
5. Click the extension toolbar icon to open the full analytics dashboard in a new tab (`chrome-extension://<ID>/index.html#/dashboard`), or right-click the icon and select **"Open Browser Time Dashboard"**.

---

## 🦊 Testing in Mozilla Firefox

### Method A: Temporary Add-on via `about:debugging`
1. Run `npm run build` to generate `firefox-dist/`.
2. Open `about:debugging#/runtime/this-firefox` in Firefox.
3. Click **Load Temporary Add-on...** and select **`firefox-dist/manifest.json`**.
4. Click the **Browser Time** toolbar icon to launch `moz-extension://<UUID>/index.html#/dashboard`.

### Method B: Using `web-ext`
```bash
npm run build
npx web-ext run --source-dir firefox-dist/
```

---

## 📦 Creating & Validating a Firefox `.xpi` Package

```bash
# 1. Clean & compile fresh extension bundles
npm run clean && npm run build

# 2. Validate against Mozilla Add-ons (AMO) linter rules
npx addons-linter firefox-dist/
```

### Package into `.xpi`
```bash
# Option 1: Using web-ext
npx web-ext build --source-dir firefox-dist/ --artifacts-dir web-ext-artifacts/ --overwrite-dest
cp web-ext-artifacts/browser_time-1.2.zip web-ext-artifacts/browser-time-1.2.xpi

# Option 2: Standard zip from inside firefox-dist/
cd firefox-dist && zip -r ../browser-time-1.2.xpi . && cd ..
```

Upload the resulting archive to [addons.mozilla.org/developers](https://addons.mozilla.org/developers/) or sign via `npx web-ext sign`.

---

## 📁 Project Directory Structure

```
├── docs/
│   └── svg/                              # Live animated SVG diagrams for README
│       ├── hero-banner.svg
│       ├── how-it-works-architecture.svg
│       └── live-replay-calendar-demo.svg
├── public/
│   ├── background.js                     # Chrome/Firefox MV3 background tracker
│   ├── icons/                            # Extension icon assets (16, 48, 128px PNG + SVG)
│   ├── manifest.json                     # Chrome MV3 manifest template (v1.2)
│   └── manifest.firefox.json             # Firefox MV3 manifest template (v1.2)
├── scripts/
│   ├── build-extensions.js               # Generates chrome-dist/ and firefox-dist/
│   └── generate-icons.js                 # Generates PNG icon sizes
├── src/
│   ├── components/
│   │   ├── calendar/                     # MonthlyCalendarGrid, CalendarHeatmapView,
│   │   │                                 # DailyDetailsPanel, DayComparisonPanel,
│   │   │                                 # MonthlyPatternsAndSiteTracker
│   │   ├── charts/                       # ActivityHeatmap, HourlyActivityChart,
│   │   │                                 # ProductivityDonut, WeeklyComparisonChart
│   │   ├── common/                       # Badge, StatCard, ProgressBar, Modals
│   │   ├── dashboard/                    # ScoreBreakdown, TopWebsites, WeeklyTrendsChart
│   │   ├── layout/                       # AppLayout, Sidebar, Header
│   │   ├── replay/                       # BrowsingReplayView (24h timeline + controls)
│   │   ├── returnAnalysis/               # Return Analysis heatmap, timeline & comparisons
│   │   ├── tabs/                         # Open tabs monitor
│   │   ├── today/                        # Today's chronological timeline
│   │   └── websites/                     # Searchable domain categorization table
│   ├── data/
│   │   └── mockData.ts                   # Clean empty initializers & settings defaults
│   ├── hooks/
│   │   ├── useTimeTracking.ts            # Live pub/sub telemetry hook
│   │   └── useBrowsingReplay.ts          # 24h playback engine & live playhead telemetry
│   ├── pages/                            # Route pages (Dashboard, Today, Websites, Tabs,
│   │                                     # Productivity, History, ReturnAnalysis,
│   │                                     # WebsiteCalendar, Settings)
│   ├── router/
│   │   └── HashRouter.tsx                # Extension-safe hash router
│   ├── services/
│   │   ├── timeTrackingService.ts        # Core state, classification & browser hooks
│   │   ├── websiteReturnService.ts       # Session merging & monthly return analytics
│   │   └── calendarReplayService.ts      # Calendar aggregation & replay event engine
│   ├── types/
│   │   └── index.ts                      # TypeScript interfaces & types
│   ├── utils/
│   │   └── formatters.ts                 # Duration/timer formatters & category helpers
│   ├── App.tsx                           # Lazy-loaded routes & theme class sync
│   ├── index.css                         # Tailwind CSS v4 + html.theme-light tokens
│   └── main.tsx                          # React mount point
├── index.html                            # HTML entrypoint
├── package.json                          # Dependencies & scripts (v1.2.0)
├── tsconfig.json                         # TypeScript config
└── vite.config.ts                        # Vite bundler config (base: './')
```

---

## 🛠️ Available npm Scripts

| Script | Command | Purpose |
|---|---|---|
| `npm run dev` | `vite --port=3000 --host=0.0.0.0` | Starts local dev server on port `3000` |
| `npm run build` | `vite build && node scripts/build-extensions.js` | Compiles production app + `chrome-dist/` & `firefox-dist/` |
| `npm run build:chrome` | `vite build && node scripts/build-extensions.js` | Alias to build Chrome & Firefox distributions |
| `npm run build:firefox` | `vite build && node scripts/build-extensions.js` | Alias to build Chrome & Firefox distributions |
| `npm run preview` | `vite preview` | Previews compiled `dist/` web output locally |
| `npm run lint` | `tsc --noEmit` | Runs strict TypeScript type checks |
| `npm run clean` | `rm -rf dist chrome-dist firefox-dist server.js` | Cleans build output folders |

---

## ❓ Troubleshooting & FAQ

- **`Manifest file is missing or unreadable`**: Run `npm run build` first, then select `chrome-dist/` in Chrome (`Load unpacked`) or `firefox-dist/manifest.json` in Firefox (`about:debugging`).
- **Assets fail to load inside the extension**: `vite.config.ts` uses `base: './'` so all JS/CSS assets resolve cleanly inside `chrome-extension://` and `moz-extension://` origins.
- **Temporary add-on disappears when Firefox restarts**: Standard Firefox security behavior for unpacked add-ons; reload via `about:debugging#/runtime/this-firefox` or package a signed `.xpi`.

---

## 📄 License

MIT License. Built for **Browser Time**.
