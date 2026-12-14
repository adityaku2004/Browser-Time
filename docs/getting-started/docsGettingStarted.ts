import { DocPage } from '../types';

export const gettingStartedDocs: DocPage[] = [
  {
    slug: '/getting-started/introduction',
    section: 'Getting Started',
    title: 'Introduction to FocusTrack',
    description:
      'Overview of FocusTrack (packaged as Browser Time v1.2): automatic tab tracking, local-first privacy, productivity analytics, and chronological browsing replay.',
    readTime: '3 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'what-is-focustrack',
        level: 2,
        text: 'What Is FocusTrack?',
      },
      {
        type: 'paragraph',
        text: 'FocusTrack is a local-first browser time-tracking and productivity analytics extension packaged in this repository as Browser Time (extension ID browsertime@productivity.extension, version 1.2). It monitors active browser tabs across Chrome, Chromium-based browsers, and Mozilla Firefox to help you measure focused work, categorize domains, and inspect daily browsing behavior.',
      },
      {
        type: 'callout',
        variant: 'info',
        title: 'Repository Identity Note',
        text: 'In manifest.json and manifest.firefox.json, the compiled extension carries the display name "Browser Time - Productivity & Time Tracking" and Gecko ID "browsertime@productivity.extension". All instructions in this documentation portal apply directly to this codebase.',
      },
      {
        type: 'heading',
        id: 'core-capabilities',
        level: 2,
        text: 'Implemented Capabilities',
      },
      {
        type: 'list',
        items: [
          'Automatic Active-Tab Tracking: Records active domain duration via tabs.onActivated, tabs.onUpdated, and a 30-second alarms heartbeat in background.js.',
          'Immediate Idle & Window-Close Protection: Halts timers immediately on windows.onRemoved, windows.onFocusChanged (WINDOW_ID_NONE), tabs.onRemoved, and idle.onStateChanged.',
          'Productivity Classification: Categorizes websites into Productive, Neutral, or Distracting buckets plus custom user tags.',
          'Multi-Week & Monthly Analytics: Provides a 12-week Activity Heatmap, 7-day Weekly Trends chart, Website Return Analysis, Website Visit Calendar, and 24-hour Browsing Replay.',
          'Local Sandbox Storage: Saves all telemetry exclusively in chrome.storage.local / browser.storage.local and window.localStorage without requiring user accounts or external servers.',
        ],
      },
      {
        type: 'heading',
        id: 'supported-browsers',
        level: 2,
        text: 'Supported Browsers',
      },
      {
        type: 'table',
        headers: ['Browser', 'Manifest Version', 'Minimum Version', 'Build Output Directory'],
        rows: [
          ['Google Chrome', 'Manifest V3 (service_worker)', '109+', 'chrome-dist/'],
          ['Edge, Brave, Arc, Opera', 'Manifest V3 (service_worker)', 'Chromium 109+', 'chrome-dist/'],
          ['Mozilla Firefox', 'Manifest V3 (background.scripts)', '109.0+', 'firefox-dist/'],
        ],
      },
      {
        type: 'screenshot',
        src: 'dashboard.png',
        alt: 'FocusTrack main Command Dashboard showing KPI cards, timeline, and Weekly Trends chart',
        caption: 'Command Dashboard displaying active work hours, focus percentages, Weekly Trends, and 12-week heatmap.',
        expectedPath: 'docs-site/public/images/dashboard.png',
      },
    ],
  },
  {
    slug: '/getting-started/installation',
    section: 'Getting Started',
    title: 'Installation',
    description:
      'Step-by-step instructions to compile and install FocusTrack as an unpacked Manifest V3 extension in Google Chrome, Chromium browsers, and Mozilla Firefox.',
    readTime: '4 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'prerequisites',
        level: 2,
        text: 'Prerequisites',
      },
      {
        type: 'list',
        items: [
          'Node.js v18.0.0 or higher (v20.x or v22.x LTS recommended)',
          'npm or Bun package manager',
          'Google Chrome / Chromium (v109+) or Mozilla Firefox (v109+)',
        ],
      },
      {
        type: 'heading',
        id: 'compile-bundles',
        level: 2,
        text: '1. Build the Extension Bundles',
      },
      {
        type: 'paragraph',
        text: 'Clone the repository, install dependencies using the lockfile, and execute the unified multi-browser build pipeline. Running npm run build runs Vite with base "./" and invokes scripts/build-extensions.js to output both chrome-dist/ and firefox-dist/.',
      },
      {
        type: 'code',
        language: 'bash',
        filename: 'Terminal',
        code: 'npm install\nnpm run clean\nnpm run build',
      },
      {
        type: 'heading',
        id: 'install-chrome',
        level: 2,
        text: '2. Install in Google Chrome, Edge, Brave, or Arc',
      },
      {
        type: 'steps',
        items: [
          {
            title: 'Open Extensions Management',
            detail: 'Navigate to chrome://extensions (or edge://extensions / brave://extensions) in your browser address bar.',
          },
          {
            title: 'Enable Developer Mode',
            detail: 'Toggle the "Developer mode" switch in the upper-right corner to ON.',
          },
          {
            title: 'Load the chrome-dist Directory',
            detail: 'Click "Load unpacked" and select the generated chrome-dist/ folder (do not select dist/ or the repository root).',
          },
          {
            title: 'Pin and Launch',
            detail: 'Verify version 1.2 is listed, pin the extension icon to your toolbar, and click it to open index.html#/dashboard in a full new tab.',
          },
        ],
      },
      {
        type: 'heading',
        id: 'install-firefox',
        level: 2,
        text: '3. Install in Mozilla Firefox',
      },
      {
        type: 'steps',
        items: [
          {
            title: 'Open Firefox Debugging',
            detail: 'Enter about:debugging#/runtime/this-firefox into the Firefox address bar.',
          },
          {
            title: 'Load Temporary Add-on',
            detail: 'Click "Load Temporary Add-on..." and select firefox-dist/manifest.json.',
          },
          {
            title: 'Or Run via web-ext CLI',
            detail: 'Launch a sandboxed Firefox test profile directly from your terminal:',
            code: 'npx web-ext run --source-dir firefox-dist/',
          },
        ],
      },
      {
        type: 'callout',
        variant: 'info',
        title: 'Firefox .xpi Packaging & AMO Validation',
        text: 'To package a distributable archive for Mozilla Add-ons (AMO), run npx addons-linter firefox-dist/ (0 errors) and package with npx web-ext build --source-dir firefox-dist/.',
      },
    ],
  },
  {
    slug: '/getting-started/quick-start',
    section: 'Getting Started',
    title: 'Quick Start & First-Time Setup',
    description:
      'Learn how to open the analytics dashboard, verify active tab tracking, classify your first domains, and configure idle timeouts.',
    readTime: '4 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'first-launch',
        level: 2,
        text: 'First-Time Launch',
      },
      {
        type: 'paragraph',
        text: 'When installed for the first time, background.js listens to runtime.onInstalled (details.reason === "install") and automatically opens the full analytics dashboard tab at index.html#/dashboard. Clicking the toolbar icon or right-clicking it to choose "Open Browser Time Dashboard" also opens the full tab view.',
      },
      {
        type: 'heading',
        id: 'walkthrough',
        level: 2,
        text: '5-Minute Setup Checklist',
      },
      {
        type: 'steps',
        items: [
          {
            title: 'Confirm Active Tracking',
            detail: 'Open a standard webpage (e.g., github.com or docs.google.com). Internal browser pages such as chrome://, about:, chrome-extension://, and moz-extension:// are ignored by design.',
          },
          {
            title: 'Review Automatic Domain Categories',
            detail: 'Built-in rules automatically classify engineering and planning tools (GitHub, Stack Overflow, Notion, Google Docs, Figma, Linear, Jira, npm, ChatGPT, Claude) as Productive, and entertainment/social feeds (YouTube, Netflix, Facebook, Instagram, X, Reddit, TikTok, Twitch) as Distracting.',
          },
          {
            title: 'Customize Categories & Excluded Domains',
            detail: 'Open Websites (#/websites) or Settings (#/settings) to reclassify any domain or exclude sensitive URLs such as banking or internal corporate dashboards.',
          },
          {
            title: 'Configure Idle Timeout & Theme',
            detail: 'In Settings → Tracking Controls and Appearance, set your idle threshold (1 to 30 minutes, default 5 minutes) and toggle between Dark and Light mode.',
          },
        ],
      },
      {
        type: 'heading',
        id: 'understanding-metrics',
        level: 2,
        text: 'Understanding Core Statistics',
      },
      {
        type: 'table',
        headers: ['Metric', 'How It Is Calculated', 'Where Displayed'],
        rows: [
          ['Total Active Time', 'Sum of non-excluded tracked seconds across productive, neutral, and distracting sites', 'Dashboard, Today, Popup, Calendar'],
          ['Productivity Score', 'Ratio of productive seconds to total tracked seconds (0–100 scale)', 'Dashboard Gauge, Productivity, History, Weekly Trends'],
          ['Context Switches', 'Count of recorded timeline transitions / domain switches', 'Dashboard, Productivity, Calendar Comparison, Replay'],
          ['Return Visits', 'Separate domain sessions separated by more than 5 minutes (sessions within 5 min merge)', 'Return Analysis'],
        ],
      },
      {
        type: 'screenshot',
        src: 'extension-popup.png',
        alt: 'Compact 360x520 extension popup showing active domain timer and pause controls',
        caption: 'Extension Popup Preview (360px × 520px) accessible from the sidebar to monitor current session time, pause tracking, or exclude the current domain.',
        expectedPath: 'docs-site/public/images/extension-popup.png',
      },
    ],
  },
];
