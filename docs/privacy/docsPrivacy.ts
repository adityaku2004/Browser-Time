import { DocPage } from '../types';

export const privacyDocs: DocPage[] = [
  {
    slug: '/privacy/overview',
    section: 'Privacy',
    title: 'Privacy & Security Overview',
    description:
      'Verified technical breakdown of how FocusTrack accesses browser events, stores browsing telemetry locally, and avoids external data transmission.',
    readTime: '4 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'local-first-model',
        level: 2,
        text: 'Verified Local-First Data Model',
      },
      {
        type: 'paragraph',
        text: 'Inspection of public/background.js and src/services/timeTrackingService.ts confirms that all tracked domain usage, session timestamps, daily summaries, and category preferences are written exclusively to local browser storage under the key browsertime_telemetry_v1. Neither the background script nor the UI analytics engine makes any HTTP, fetch, XMLHttpRequest, or WebSocket calls to send user telemetry to external servers.',
      },
      {
        type: 'callout',
        variant: 'security',
        title: 'Firefox AMO Data Collection Declaration',
        text: 'In public/manifest.firefox.json, browser_specific_settings.gecko.data_collection_permissions explicitly declares { "required": ["none"] }, verified with zero errors by Mozilla addons-linter.',
      },
      {
        type: 'heading',
        id: 'what-is-accessed',
        level: 2,
        text: 'What Information Is Accessed & Stored',
      },
      {
        type: 'table',
        headers: ['Data Field', 'Stored Locally?', 'Details Verified in Source Code'],
        rows: [
          ['Hostname (domain)', 'Yes', 'Extracted via new URL(tab.url).hostname in background.js and timeTrackingService.ts'],
          ['Page Title', 'Yes', 'Stored from tab.title on WebsiteVisit and TimelineItem records for Timeline and Replay display'],
          ['Timestamps & Durations', 'Yes', 'startTime, endTime (Unix ms) and duration (seconds) stored per visit session (max 5,000 visitHistory entries)'],
          ['Full URLs / Query Strings', 'Only in active tab snapshot', 'In-memory TabActivity reads active tab URLs; visitHistory and websites store hostname + title only'],
          ['Excluded Domains', 'Yes', 'Blacklisted domains are skipped prior to recording timers or writing visitHistory'],
          ['User Accounts / Emails', 'No', 'No authentication, cookies, or identity APIs exist in the codebase'],
        ],
      },
      {
        type: 'heading',
        id: 'favicon-network-note',
        level: 2,
        text: 'Third-Party Favicon Requests Note',
      },
      {
        type: 'paragraph',
        text: 'For visual display in domain tables and timelines, src/utils/formatters.ts resolves website icons via https://www.google.com/s2/favicons?domain=<domain>&sz=64. This fetches the public icon image for the domain shown on screen; no browsing durations, session timestamps, or personal identifiers are appended.',
      },
      {
        type: 'heading',
        id: 'private-browsing-behavior',
        level: 2,
        text: 'Private / Incognito Browsing Behavior',
      },
      {
        type: 'paragraph',
        text: 'Both public/manifest.json and public/manifest.firefox.json use standard Manifest V3 defaults without forcing incognito spanning. By default, browsers restrict extensions from running inside Private or Incognito windows unless the user explicitly enables "Allow in Incognito / Private Windows" in browser extension settings.',
      },
    ],
  },
  {
    slug: '/privacy/permissions',
    section: 'Privacy',
    title: 'Browser Permissions Explained',
    description:
      'Audit of every permission declared in manifest.json and manifest.firefox.json and why each API is required.',
    readTime: '3 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'declared-permissions',
        level: 2,
        text: 'Declared Manifest Permissions',
      },
      {
        type: 'paragraph',
        text: 'FocusTrack requests only the four minimal permissions needed for accurate local time tracking. It does not request broad host permissions (<all_urls>), browser history (history), cookies, or webRequest interception.',
      },
      {
        type: 'table',
        headers: ['Permission', 'APIs Used', 'Why Required'],
        rows: [
          ['storage', 'chrome.storage.local / browser.storage.local', 'Persists tracked domain statistics, visitHistory, custom tags, and settings across browser restarts'],
          ['tabs', 'tabs.onActivated, tabs.onUpdated, tabs.onRemoved, tabs.query, tabs.create', 'Detects active domain switches, skips internal browser URLs, stops timers on tab close, and opens dashboard tabs'],
          ['alarms', 'alarms.create, alarms.clear, alarms.onAlarm', 'Runs a 30-second periodic heartbeat ("browsertime-heartbeat") in MV3 service workers so long active sessions flush safely'],
          ['idle', 'idle.onStateChanged', 'Stops tracking immediately when the operating system enters idle or locked state'],
        ],
      },
      {
        type: 'heading',
        id: 'manifest-snippet',
        level: 2,
        text: 'Verified Firefox & Chrome Manifest Permissions',
      },
      {
        type: 'code',
        language: 'json',
        filename: 'public/manifest.firefox.json',
        code: '{\n  "browser_specific_settings": {\n    "gecko": {\n      "id": "browsertime@productivity.extension",\n      "strict_min_version": "109.0",\n      "data_collection_permissions": {\n        "required": ["none"]\n      }\n    }\n  },\n  "permissions": ["storage", "tabs", "alarms", "idle"]\n}',
      },
    ],
  },
  {
    slug: '/privacy/data-storage',
    section: 'Privacy',
    title: 'Data Storage & Retention',
    description:
      'How telemetry payloads are structured, bounded, and synchronized between background.js and the React analytics UI.',
    readTime: '3 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'storage-keys',
        level: 2,
        text: 'Storage Keys & Payload Shape',
      },
      {
        type: 'paragraph',
        text: 'Both public/background.js and src/services/timeTrackingService.ts read and write JSON data under the storage key browsertime_telemetry_v1. In standalone web mode, state persists to window.localStorage; in extension mode, it synchronizes to chrome.storage.local (or browser.storage.local in Firefox).',
      },
      {
        type: 'code',
        language: 'typescript',
        filename: 'Telemetry Storage Payload',
        code: '{\n  websites: WebsiteActivity[],\n  dailyHistory: DailyActivity[],         // 84-day (12-week) rolling grid\n  hourlyActivity: HourlyActivity[],      // 24 hourly buckets (0..23)\n  tabs: TabActivity[],\n  timeline: TimelineItem[],              // Capped at 100 latest entries\n  visitHistory: WebsiteVisit[],          // Capped at 5,000 visit records\n  customCategoryTags: Record<string, string>,\n  settings: TrackingSettings\n}',
      },
      {
        type: 'heading',
        id: 'retention-limits',
        level: 2,
        text: 'Automatic Retention Caps',
      },
      {
        type: 'list',
        items: [
          'visitHistory is automatically bounded to the most recent 5,000 session entries to prevent unbounded storage growth.',
          'timeline audit entries are capped at the latest 100 transitions.',
          'dailyHistory initializes and maintains a 12-week (84-day) rolling daily activity sequence.',
        ],
      },
    ],
  },
  {
    slug: '/privacy/data-management',
    section: 'Privacy',
    title: 'Data Management, Backup & Deletion',
    description:
      'How to export JSON backups, exclude private domains, and permanently delete tracked statistics.',
    readTime: '3 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'exporting-backups',
        level: 2,
        text: 'Exporting JSON Backups',
      },
      {
        type: 'paragraph',
        text: 'In Settings → Data Management, click Export JSON to download a local snapshot named browser-time-backup-YYYY-MM-DD.json containing exportDate, version ("1.2"), settings, websites, and daily history.',
      },
      {
        type: 'callout',
        variant: 'warning',
        title: 'Import Backup Note',
        text: 'Settings → Data Management includes an Import Backup file selector (.json) in the UI that triggers confirmation feedback, though full JSON hydration into storage is currently handled via manual restore or resetting statistics. Verify exported backups separately before clearing data.',
      },
      {
        type: 'heading',
        id: 'deleting-data',
        level: 2,
        text: 'Deleting All Tracked Statistics',
      },
      {
        type: 'paragraph',
        text: 'Click "Clear Browsing Stats" in Settings → Data Management and confirm the dialog. This invokes timeTrackingService.clearBrowsingStats(), which immediately wipes websites, timeline, visitHistory, tabs, hourlyActivity, and today’s counters, persists the empty payload to storage, and preserves your domain classification rules and theme preferences.',
      },
      {
        type: 'heading',
        id: 'domain-blacklisting',
        level: 2,
        text: 'Excluding Sensitive Domains',
      },
      {
        type: 'paragraph',
        text: 'To prevent tracking on banking, healthcare, or internal company domains, add the hostname in Settings → Privacy Architecture & Domain Blacklist or click "Exclude Site" in the Extension Popup. Both background.js and timeTrackingService.ts skip excluded domains before starting timers or recording visits.',
      },
    ],
  },
];
