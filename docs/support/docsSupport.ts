import { DocPage } from '../types';

export const supportDocs: DocPage[] = [
  {
    slug: '/support/faq',
    section: 'Support',
    title: 'Frequently Asked Questions',
    description:
      'Answers to common questions about FocusTrack tab tracking, offline support, storage, browser compatibility, data reset, and bug reporting.',
    readTime: '4 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'general-faq',
        level: 2,
        text: 'Common Questions',
      },
      {
        type: 'faq',
        items: [
          {
            question: '1. How does FocusTrack track website usage?',
            answer:
              'When running as an extension, public/background.js listens to active tab switches (tabs.onActivated), URL updates (tabs.onUpdated), window focus changes (windows.onFocusChanged), window/tab closures, and idle state transitions. It extracts the hostname via new URL(tab.url).hostname and commits elapsed seconds locally via chrome.storage.local / browser.storage.local.',
          },
          {
            question: '2. Does it track background tabs?',
            answer:
              'No active timer is incremented for background tabs unless you switch to them. Open tabs appear in the Tabs page with status "Background", while timeSpent and WebsiteVisit records only accumulate for the currently active, focused tab.',
          },
          {
            question: '3. Does it work without an internet connection?',
            answer:
              'Yes. All tracking timers, analytics calculations, heatmaps, Website Calendar, and Browsing Replay execute 100% locally in your browser without a backend server. The only optional network request is fetching domain favicons from Google S2 when online.',
          },
          {
            question: '4. Where is browsing data stored?',
            answer:
              'All telemetry is saved locally inside your browser under the key browsertime_telemetry_v1 using chrome.storage.local / browser.storage.local (in extension mode) and window.localStorage.',
          },
          {
            question: '5. Does it collect browsing history?',
            answer:
              'It does not request the browser "history" permission and does not read pre-installation browser history. It only logs timestamped WebsiteVisit sessions (domain, page title, start/end timestamps, duration, and category) while the extension is installed and active.',
          },
          {
            question: '6. How can I reset tracking statistics?',
            answer:
              'Open Settings → Data Management and click "Clear Browsing Stats". Confirming clears all accumulated website durations, timeline items, visit history, and today’s summary counters.',
          },
          {
            question: '7. Does it support Firefox?',
            answer:
              'Yes. FocusTrack ships a dedicated Firefox Manifest V3 build in firefox-dist/ using public/manifest.firefox.json, supporting Firefox 109.0+ with background scripts and Mozilla data_collection_permissions set to ["none"].',
          },
          {
            question: '8. Does it support Chrome?',
            answer:
              'Yes. Running npm run build produces chrome-dist/ configured with Manifest V3 service_worker ("background.js") compatible with Google Chrome, Microsoft Edge, Brave, Opera, and Arc.',
          },
          {
            question: '9. How can I report a bug?',
            answer:
              'Open an issue in the repository GitHub Issues tracker with your browser name/version, extension distribution (chrome-dist or firefox-dist), console logs from background worker DevTools, and steps to reproduce.',
          },
          {
            question: '10. How can I contribute?',
            answer:
              'Fork the repository, install dependencies with npm install or bun install --frozen-lockfile, run npm run lint and npm run build to validate both TypeScript and extension bundles, and submit a Pull Request.',
          },
        ],
      },
    ],
  },
  {
    slug: '/support/troubleshooting',
    section: 'Support',
    title: 'Troubleshooting',
    description:
      'Diagnose and resolve tracking pauses, stale statistics, popup behavior, window-close issues, and Firefox or Chrome extension reload problems.',
    readTime: '5 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'website-time-not-tracked',
        level: 2,
        text: 'Website Time Is Not Being Tracked',
      },
      {
        type: 'list',
        items: [
          'Check excluded domains: Verify in Settings → Privacy that the hostname was not accidentally excluded.',
          'Check internal URLs: Pages starting with chrome://, about:, edge://, chrome-extension://, or moz-extension:// are intentionally ignored.',
          'Check manual pause state: Look at the Extension Popup status badge; if marked "Paused", click Resume or enable tracking in Settings → Tracking Controls.',
        ],
      },
      {
        type: 'heading',
        id: 'statistics-not-updating',
        level: 2,
        text: 'Statistics Are Not Updating',
      },
      {
        type: 'paragraph',
        text: 'background.js commits elapsed time when switching tabs, losing focus, closing windows, or every 30 seconds via the browsertime-heartbeat alarm. In Return Analysis, remember that visits shorter than 1 second or switched back to the same domain within 5 minutes are merged into the active session rather than counted as separate returns.',
      },
      {
        type: 'heading',
        id: 'dashboard-incorrect-values',
        level: 2,
        text: 'Dashboard Shows Unexpected or Sample Values',
      },
      {
        type: 'paragraph',
        text: 'When running in standalone web preview mode (outside Chrome/Firefox extension context), tabs.query is unavailable, so Website Return Analysis shows no recorded sessions until visits occur, while Website Calendar displays a labeled "Sample History Preview" fallback when visitHistory is empty. Once real visits are recorded, live data replaces the preview automatically.',
      },
      {
        type: 'heading',
        id: 'extension-popup-not-opening',
        level: 2,
        text: 'Extension Toolbar Icon Opens a New Tab Instead of a Popup',
      },
      {
        type: 'paragraph',
        text: 'This is expected behavior in v1.2: manifest.json intentionally leaves action.default_popup unset so clicking the toolbar icon invokes action.onClicked in background.js and opens the full-screen analytics dashboard in a new browser tab. You can still inspect the compact 360px × 520px layout anytime by clicking "Extension Popup" in the dashboard sidebar.',
      },
      {
        type: 'heading',
        id: 'tracking-stops-unexpectedly',
        level: 2,
        text: 'Tracking Stops Unexpectedly',
      },
      {
        type: 'list',
        items: [
          'Window focus lost: Switching to an external desktop app triggers windows.onFocusChanged (WINDOW_ID_NONE), immediately halting browser timers until you refocus a browser window.',
          'OS Idle or Screen Lock: Stepping away triggers idle.onStateChanged ("idle" or "locked") and pauses tracking.',
          'Browser window closed: Closing a window stops that session immediately so closed windows never accrue background hours.',
        ],
      },
      {
        type: 'heading',
        id: 'firefox-permissions-and-updates',
        level: 2,
        text: 'Firefox Temporary Add-on & Update Issues',
      },
      {
        type: 'list',
        items: [
          'Temporary add-on disappears on restart: Firefox automatically unloads temporary add-ons loaded via about:debugging when closed. Reload firefox-dist/manifest.json on restart or install a signed .xpi.',
          'Missing manifest error: Always load firefox-dist/manifest.json (not dist/ or the repository root) in Firefox, and chrome-dist/ in Chrome.',
          'Stale cache after code changes: Run npm run clean && npm run build, then click Reload on chrome://extensions or about:debugging.',
        ],
      },
    ],
  },
  {
    slug: '/support/report-an-issue',
    section: 'Support',
    title: 'Report an Issue & Contact',
    description:
      'How to report bugs, submit feature requests, inspect extension logs, and reach project maintainers.',
    readTime: '2 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'bug-reporting',
        level: 2,
        text: 'How to Report a Bug',
      },
      {
        type: 'paragraph',
        text: 'When filing an issue on GitHub Issues, include the exact browser build, extension version (check manifest.json), and diagnostic context so maintainers can reproduce the issue quickly.',
      },
      {
        type: 'list',
        ordered: true,
        items: [
          'Confirm whether the issue occurs in Chrome (chrome-dist/), Firefox (firefox-dist/), or local web preview (npm run dev).',
          'In Chrome, open chrome://extensions and click "service worker" under Browser Time to check background.js console logs. In Firefox, click "Inspect" under about:debugging.',
          'Include steps to reproduce, expected behavior, and any relevant screenshots.',
        ],
      },
      {
        type: 'heading',
        id: 'feature-requests',
        level: 2,
        text: 'Requesting Features & Contributing',
      },
      {
        type: 'paragraph',
        text: 'Feature proposals and pull requests are welcome through GitHub. Review the Architecture and Contributing guides in the Developers section before proposing manifest permission additions—FocusTrack strictly prioritizes zero external data collection.',
      },
      {
        type: 'code',
        language: 'bash',
        filename: 'Run Local Validation Before Reporting or Opening a PR',
        code: 'npm run lint\nnpm run clean && npm run build\nnpx addons-linter firefox-dist/',
      },
    ],
  },
];
