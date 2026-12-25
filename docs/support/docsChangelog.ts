import { DocPage } from '../types';

export const changelogDocs: DocPage[] = [
  {
    slug: '/project/changelog',
    section: 'Project',
    title: 'Release Changelog',
    description:
      'Summary of implemented versions observed across package.json, Manifest V3 manifests, and extension feature modules up to v1.3.',
    readTime: '3 min read',
    versionTag: 'v1.3',
    blocks: [
      {
        type: 'callout',
        variant: 'info',
        title: 'Repository Version History Note',
        text: 'Version milestones below reflect the implemented feature modules and manifest version identifiers present in this repository (no release dates or git commit history have been fabricated).',
      },
      {
        type: 'heading',
        id: 'v1-3',
        level: 2,
        text: 'Version 1.3 (Current)',
      },
      {
        type: 'list',
        items: [
          'Version Bump: Updated package.json (1.3.0), public/manifest.json (1.3), public/manifest.firefox.json (1.3), Settings JSON export metadata, README, and documentation portal metadata.',
          'Heatmap & Date Rollover Fixes: Normalized persisted dailyHistory forward to the current local date so heatmaps never stay stuck on stale months, backfilled empty days from visitHistory, added a Month Calendar view with month navigation and visible day numbers to ActivityHeatmap, added month controls to CalendarHeatmapView, highlighted today in MonthlyWebsiteHeatmap, and improved Light Mode heatmap contrast.',
        ],
      },
      {
        type: 'heading',
        id: 'v1-2',
        level: 2,
        text: 'Version 1.2',
      },
      {
        type: 'list',
        items: [
          'Version Bump: Updated package.json (1.2.0), public/manifest.json (1.2), public/manifest.firefox.json (1.2), and Settings JSON export metadata.',
          'Website Visit Calendar (#/calendar): Added Monday–Sunday monthly grid with Month/Year selectors, Month/Week/Day views, Today jump control, category color indicator bars, Daily Details side panel, Calendar Heatmap, Monthly Patterns, and side-by-side Day Comparison.',
          '24-Hour Browsing Replay: Added chronological full-day replay view inside Website Calendar with play/pause/scrubbing timeline, 0.5x–50x speed control, category/state filters, and active session inspection.',
          'Official Documentation Portal: Added standalone React + TypeScript + Tailwind documentation site configured for static GitHub Pages deployment.',
        ],
      },
      {
        type: 'heading',
        id: 'v1-1',
        level: 2,
        text: 'Version 1.1',
      },
      {
        type: 'list',
        items: [
          'Website Return Analysis (#/return-analysis): Added domain return-frequency module powered strictly by real recorded WebsiteVisit telemetry with 5-minute session merging, GitHub-style monthly heatmap, 00:00–24:00 session strips, day detail modal, and multi-website comparison.',
          'Weekly Trends Chart: Added 7-day Recharts Productivity Score line chart to the Command Dashboard.',
          'Dark & Light Theme Support: Implemented dual-theme CSS variables and appearance toggle.',
          'Firefox MV3 & AMO Packaging: Added scripts/build-extensions.js generating firefox-dist/ with browser_specific_settings.gecko.data_collection_permissions set to ["none"].',
        ],
      },
      {
        type: 'heading',
        id: 'v1-0',
        level: 2,
        text: 'Version 1.0 (Initial Release)',
      },
      {
        type: 'list',
        items: [
          'MV3 Background Tracking Worker: Implemented public/background.js with active-tab listeners, 30-second heartbeat alarm, OS idle detection, and window-close tracking protection.',
          'Core Dashboard & Pages: Delivered Command Dashboard, Today log, Productivity Index, Websites manager, Live Tabs monitor, 12-week Heatmap, History, Settings, Privacy Modal, and 360×520 Extension Popup Modal.',
        ],
      },
    ],
  },
];
