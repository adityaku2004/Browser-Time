import { DocPage } from '../types';

export const featuresDocs: DocPage[] = [
  {
    slug: '/features/tracking-system',
    section: 'Features',
    title: 'Tracking System Architecture',
    description:
      'Technical deep dive into the event-driven MV3 background worker, active-tab guards, idle state detection, and live storage synchronization.',
    readTime: '4 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'event-driven-engine',
        level: 2,
        text: 'Dual-Layer Event Tracking Engine',
      },
      {
        type: 'paragraph',
        text: 'FocusTrack splits tracking across two synchronized layers: public/background.js (the Manifest V3 service worker in Chrome or background script in Firefox) and src/services/timeTrackingService.ts (the reactive TypeScript analytics store powering the dashboard and popup UI).',
      },
      {
        type: 'list',
        items: [
          'URL Sanitization: Only valid http:// and https:// tabs parsed via new URL(tab.url).hostname are tracked; chrome://, about:, edge://, moz-extension://, and excluded blacklist domains are dropped before timers begin.',
          'Exact Window & Tab Lifecycle Guards: Closing a tab (tabs.onRemoved), closing a window (windows.onRemoved), losing OS window focus (windows.onFocusChanged === -1), or system idle/lock (idle.onStateChanged) halts active counting immediately.',
          'Periodic MV3 Flush: A 30-second browsertime-heartbeat alarm commits elapsed session duration without requiring open UI tabs.',
          'Storage Change Sync: The React app subscribes to browser.storage.onChanged so the Dashboard and Extension Popup update live whenever background.js commits telemetry.',
        ],
      },
      {
        type: 'code',
        language: 'javascript',
        filename: 'public/background.js (Core Commit Logic)',
        code: 'async function commitElapsedTime() {\n  if (!currentActiveDomain || !activeSessionStartMs) return;\n  const now = Date.now();\n  const elapsedSeconds = Math.floor((now - activeSessionStartMs) / 1000);\n  if (elapsedSeconds <= 0) return;\n\n  activeSessionStartMs = now;\n  // Updates websites[], dailySummary, hourlyActivity, timeline[], and visitHistory[]\n  await extAPI.storage.local.set({ [STORAGE_KEY]: telemetry });\n}',
      },
    ],
  },
  {
    slug: '/features/usage-statistics',
    section: 'Features',
    title: 'Usage Statistics & Aggregation',
    description:
      'How FocusTrack aggregates WebsiteActivity, DailyActivity, HourlyActivity, and WebsiteVisit records for daily, weekly, and monthly views.',
    readTime: '4 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'data-models',
        level: 2,
        text: 'Core Telemetry Models',
      },
      {
        type: 'table',
        headers: ['Model', 'Fields Tracked', 'Primary Views Using It'],
        rows: [
          ['WebsiteActivity', 'domain, name, category, timeSpent (s), visits, lastVisited, isActive', 'Dashboard, Websites, Settings'],
          ['WebsiteVisit', 'id, domain, name, category, title, startTime, endTime, duration', 'Return Analysis, Website Calendar, Browsing Replay'],
          ['DailyActivity', 'date (YYYY-MM-DD), totalTime, productiveTime, neutralTime, distractingTime, productivityScore', 'Weekly Trends, 12-Week Heatmap, History'],
          ['HourlyActivity', 'hour (0..23), productive, neutral, distracting', 'Dashboard Hourly Activity Curve, Today'],
          ['TimelineItem', 'id, domain, title, startTime, duration, category', 'Today Chronological Timeline'],
        ],
      },
      {
        type: 'heading',
        id: 'session-merging',
        level: 2,
        text: '5-Minute Visit Merging in Return Analysis',
      },
      {
        type: 'paragraph',
        text: 'In src/services/websiteReturnService.ts, normalizeAndMergeVisits sorts recorded WebsiteVisit entries chronologically and merges consecutive visits to the same domain whenever the gap between sessions is at most 5 minutes (300,000 ms). This prevents brief tab checks or reloads from distorting average visit durations or return frequency statistics.',
      },
    ],
  },
  {
    slug: '/features/productivity-score',
    section: 'Features',
    title: 'Productivity Score Calculation',
    description:
      'Transparent breakdown of how FocusTrack computes your 0–100 Productivity Score, Weekly Trends curve, and weighted ScoreFactors.',
    readTime: '3 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'score-formula',
        level: 2,
        text: 'Productivity Score & Weekly Trends',
      },
      {
        type: 'paragraph',
        text: 'Your headline Productivity Score (0–100) reflects the share of active browsing time spent on Productive domains, while the ScoreBreakdown card evaluates contributing factors across Deep Work Ratio, Tab Discipline, Focus Consistency, and Low Distraction.',
      },
      {
        type: 'diagram',
        variant: 'score-formula',
        caption: 'Relationship between tracked category durations, Productivity Score (0–100), and Weekly Trends 7-day curve.',
      },
      {
        type: 'callout',
        variant: 'info',
        title: 'Goal Benchmarks Used in UI',
        text: 'The Executive Dashboard KPI row compares total daily work hours against an 8-hour (28,800-second) workday benchmark, while the Productivity Index page measures daily deep-work goal completion against a 4-hour (14,400-second) productive-time target.',
      },
    ],
  },
  {
    slug: '/features/activity-analysis',
    section: 'Features',
    title: 'Activity Analysis, Calendar & Replay',
    description:
      'Overview of Return Frequency intervals, Website Visit Calendar aggregation, Monthly Patterns, Day Comparison, and 24-hour Browsing Replay.',
    readTime: '4 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'analysis-modules',
        level: 2,
        text: 'Four Complementary Lenses',
      },
      {
        type: 'list',
        items: [
          'Hourly Activity Curve (Dashboard): 24-bucket stacked breakdown showing productive, neutral, and distracting minutes across midnight to 11 PM.',
          'Website Return Analysis (#/return-analysis): Domain-centric view with monthly calendar heatmap, 00:00–24:00 session strips, return interval histograms, and multi-domain comparison charts.',
          'Website Visit Calendar (#/calendar): Date-centric Month/Week/Day calendar displaying daily category color bars, Monthly Pattern summaries (most active day, most productive day, top domain), and two-day comparison.',
          'Browsing Replay: Deterministic 24-hour chronological playback engine reconstructing active WebsiteVisit blocks alongside idle, unfocused, and paused intervals at 0.5x–50x speed.',
        ],
      },
    ],
  },
];
