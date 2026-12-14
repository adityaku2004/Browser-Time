import { DocPage } from '../types';

export const userGuideDocs: DocPage[] = [
  {
    slug: '/user-guide/dashboard',
    section: 'User Guide',
    title: 'Using the Dashboard',
    description:
      'Tour of the FocusTrack Command Dashboard: Focus Control Bar, Executive KPI cards, 6am–6pm timeline, Weekly Trends Recharts line chart, and Deep Telemetry.',
    readTime: '5 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'dashboard-overview',
        level: 2,
        text: 'Dashboard Layout & Controls',
      },
      {
        type: 'paragraph',
        text: 'The main Command Dashboard (#/dashboard) combines live session controls at the top with executive daily summaries, a 7-day productivity trend chart, and collapsible deep telemetry panels below.',
      },
      {
        type: 'list',
        items: [
          'Focus Control Bar: Toggle active tracking on/off, run the built-in 48:00 countdown focus session timer, or toggle the ambient coffee sound helper.',
          'Executive Date Header: Displays the active date header along with Day, Week, Month, and Year range controls and previous/next date navigation.',
          'KPI Summary Row: Presents Work Hours (total tracked duration), Percent of Target (relative to an 8-hour 8hr 00min benchmark), and Focus Percent (share of productive browsing time).',
          'Executive Timeline & 3-Column Breakdown: Maps 6am–6pm work intervals alongside Categories, Apps & Websites, and Projects summaries.',
          'Weekly Trends Chart: A Recharts smooth line chart plotting Productivity Scores over the past 7 days.',
        ],
      },
      {
        type: 'screenshot',
        src: 'dashboard.png',
        alt: 'FocusTrack Command Dashboard showing Focus Bar, KPI cards, Timeline, Weekly Trends, and Deep Analytics',
        caption: 'Command Dashboard showing top KPI cards, 6am–6pm Executive Timeline, Weekly Trends line chart, and Deep Telemetry.',
        expectedPath: 'docs-site/public/images/dashboard.png',
      },
      {
        type: 'heading',
        id: 'deep-analytics-section',
        level: 2,
        text: 'Deep Analytics & Collapsible Telemetry',
      },
      {
        type: 'paragraph',
        text: 'Scrolling down reveals the collapsible Deep Analytics & Browsing Telemetry section containing four core StatCards (Total Browsing Time, Productive Time, Distracting Time, and Active Websites), the 12-week Activity Heatmap, Hourly Activity Curve, Productivity Donut, Score Breakdown, and Top Websites list.',
      },
      {
        type: 'heading',
        id: 'extension-popup-companion',
        level: 2,
        text: 'Extension Popup Companion',
      },
      {
        type: 'paragraph',
        text: 'From the left sidebar, clicking "Extension Popup" opens a 360px × 520px interactive companion modal showing the active domain, current elapsed session timer, today’s summary totals, a Pause/Resume Tracking button, an Exclude Site toggle, and quick links to the full dashboard.',
      },
    ],
  },
  {
    slug: '/user-guide/time-tracking',
    section: 'User Guide',
    title: 'Automatic Time Tracking',
    description:
      'How background.js detects active tabs, ignores background tabs, respects OS idle states, and stops timers immediately when windows close.',
    readTime: '4 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'active-tab-lifecycle',
        level: 2,
        text: 'How Active-Tab Tracking Works',
      },
      {
        type: 'paragraph',
        text: 'FocusTrack records time strictly for the single foreground tab inside the currently focused browser window. Background tabs remain listed in the Tabs view (#/tabs) with status "Background", while elapsed duration only accrues for the visible active domain.',
      },
      {
        type: 'diagram',
        variant: 'tracking-lifecycle',
        caption: 'Event-driven active tab lifecycle in public/background.js and src/services/timeTrackingService.ts.',
      },
      {
        type: 'heading',
        id: 'when-tracking-pauses',
        level: 2,
        text: 'Automatic Pause & Stop Conditions',
      },
      {
        type: 'table',
        headers: ['Browser Event', 'Extension Action', 'Result'],
        rows: [
          ['tabs.onActivated', 'Commits prior domain elapsed time and starts new domain timer', 'Seamless transition without double-counting'],
          ['windows.onFocusChanged (WINDOW_ID_NONE)', 'Flushes active session and clears timer', 'Time spent in external desktop apps is excluded'],
          ['windows.onRemoved / window.pagehide', 'Immediately ends active session', 'Closed browser windows never accumulate phantom hours'],
          ['idle.onStateChanged ("idle" / "locked")', 'Halts active session counter until state returns to "active"', 'Respects configurable 1–30 min idle threshold'],
          ['Internal URLs (chrome://, about:, moz-extension://)', 'Skipped before session start', 'System pages are never logged as websites'],
        ],
      },
      {
        type: 'callout',
        variant: 'info',
        title: '30-Second Heartbeat Protection',
        text: 'Manifest V3 service workers can become inactive during long reading sessions. background.js registers a chrome.alarms / browser.alarms heartbeat every 0.5 minutes ("browsertime-heartbeat") to commit elapsed time incrementally to local storage.',
      },
    ],
  },
  {
    slug: '/user-guide/website-analytics',
    section: 'User Guide',
    title: 'Website Analytics & Return Analysis',
    description:
      'Explore Websites (#/websites), Live Tabs (#/tabs), and Website Return Analysis (#/return-analysis) with 5-minute session merging and 24-hour timelines.',
    readTime: '5 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'websites-and-tabs',
        level: 2,
        text: 'Websites & Open Tabs Views',
      },
      {
        type: 'paragraph',
        text: 'The Websites page (#/websites) lists every tracked domain with total time, visit count, average duration, category label, and quick search/category filtering. The Live Tabs page (#/tabs) inspects currently open browser tabs, distinguishing Active vs. Background tabs and allowing instant domain reclassification.',
      },
      {
        type: 'heading',
        id: 'return-analysis-module',
        level: 2,
        text: 'Website Return Analysis',
      },
      {
        type: 'paragraph',
        text: 'Website Return Analysis (#/return-analysis) helps you measure how often you revisit specific sites across a day, week, month, or custom date range. Unlike sample previews, Return Analysis uses only real recorded WebsiteVisit entries from browsertime_telemetry_v1.',
      },
      {
        type: 'list',
        items: [
          'Ranking & Filters: Sort domains by Most Time Spent, Most Visits, Average Visit Duration, Recently Visited, or Website Name, with category and custom-tag filtering.',
          '5-Minute Session Merge Rule: Rapid tab switches back to the same domain within 5 minutes are automatically merged into one continuous session instead of inflating visit counts.',
          'Individual Website KPIs: Shows total time, visits, average/longest/shortest visit, active days, first & last visit timestamps, and month-over-month deltas.',
          'Monthly Heatmap & 24-Hour Usage Timeline: Plots daily activity intensity and horizontal 00:00–24:00 visit segments. Clicking any day opens its detailed visit timeline and session inspection modal.',
          'Multi-Website Comparison: Compare return frequency and usage curves across multiple domains side-by-side.',
        ],
      },
      {
        type: 'screenshot',
        src: 'return-analysis.png',
        alt: 'Website Return Analysis showing monthly heatmap, 24-hour usage timeline, and return intervals',
        caption: 'Website Return Analysis illustrating the GitHub-style monthly heatmap and 00:00–24:00 daily session timeline.',
        expectedPath: 'docs-site/public/images/return-analysis.png',
      },
    ],
  },
  {
    slug: '/user-guide/productivity',
    section: 'User Guide',
    title: 'Productivity Tracking & Categories',
    description:
      'Manage Productive, Neutral, and Distracting categories, custom domain tags, daily streak calculation, and distraction alerts.',
    readTime: '4 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'classification-buckets',
        level: 2,
        text: 'Category Classification System',
      },
      {
        type: 'paragraph',
        text: 'Every domain belongs to one of three core classifications—Productive, Neutral, or Distracting—plus optional custom category tags managed in Settings or Return Analysis.',
      },
      {
        type: 'table',
        headers: ['Category', 'Default Examples', 'Impact on Score & Visuals'],
        rows: [
          ['Productive', 'github.com, stackoverflow.com, notion.so, docs.google.com, figma.com, linear.app, jira, npmjs.com, chatgpt.com, claude.ai', 'Raises Productivity Score; rendered in Emerald Green across Dashboard, Calendar & Replay'],
          ['Neutral', 'google.com, mail.google.com, calendar.google.com, slack.com, outlook.com, uncategorized domains', 'Neutral baseline; rendered in Sky Blue across charts and timelines'],
          ['Distracting', 'youtube.com, netflix.com, facebook.com, instagram.com, x.com, twitter.com, reddit.com, tiktok.com, twitch.tv', 'Lowers Focus Score & triggers distraction threshold alerts; rendered in Rose/Red'],
        ],
      },
      {
        type: 'heading',
        id: 'productivity-page-metrics',
        level: 2,
        text: 'Productivity Index Page Metrics',
      },
      {
        type: 'paragraph',
        text: 'On the Productivity page (#/productivity), FocusTrack calculates your daily goal progress against a 4-hour (14,400-second) productive work benchmark, computes your consecutive active-day streak from dailyHistory, displays Context Switch Rate (switches per active hour), and breaks down your Focus Score across Weighted Factors.',
      },
      {
        type: 'heading',
        id: 'distraction-alerts',
        level: 2,
        text: 'Distraction Threshold Warnings',
      },
      {
        type: 'paragraph',
        text: 'When "Distraction Alerts" is enabled in Settings, exceeding your configured distraction limit (15 to 120 minutes, default 45 minutes) raises warning alerts in the Productivity Insights and Distraction Tracking cards.',
      },
    ],
  },
  {
    slug: '/user-guide/heatmaps',
    section: 'User Guide',
    title: 'Activity Heatmaps, Calendar & Replay',
    description:
      'Use the 12-week Dashboard heatmap, Website Visit Calendar (Month/Week/Day views), Day Comparison, and 24-hour Browsing Replay.',
    readTime: '5 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'twelve-week-heatmap',
        level: 2,
        text: '12-Week Dashboard Activity Heatmap',
      },
      {
        type: 'paragraph',
        text: 'Inside Deep Analytics on the Dashboard, the 84-day (12-week) Activity Heatmap colors each day cell by intensity (0 to 4) based on tracked browsing duration and productivity score, letting you click a historical day to inspect its DailySummary metrics.',
      },
      {
        type: 'heading',
        id: 'website-visit-calendar',
        level: 2,
        text: 'Website Visit Calendar (#/calendar)',
      },
      {
        type: 'paragraph',
        text: 'Introduced in v1.2, the Website Visit Calendar renders a Monday-through-Sunday monthly grid (plus Week and Day views) with Month/Year selectors, Today jump control, and a toggleable Calendar Heatmap & Day Comparison view.',
      },
      {
        type: 'list',
        items: [
          'Category Color Indicators: Each date cell shows active browsing time, websites visited, visit count, and small color bars (Green = Productive, Blue = Neutral, Red = Distracting, Orange = Custom categories).',
          'Daily Activity Side Panel: Clicking any date opens its full breakdown (productive/neutral/distracting split, first & last activity, longest session, and ranked website list).',
          'Day Comparison: Compare any two dates side-by-side across active hours, focus score, context switches, and category distribution.',
          'Sample History Fallback: When running with zero recorded visits, Website Calendar displays a labeled Sample History Preview until live visits accumulate.',
        ],
      },
      {
        type: 'screenshot',
        src: 'website-calendar.png',
        alt: 'Website Visit Calendar showing Monday-Sunday monthly grid and selected day breakdown panel',
        caption: 'Website Visit Calendar with category indicator bars and interactive Daily Details panel.',
        expectedPath: 'docs-site/public/images/website-calendar.png',
      },
      {
        type: 'heading',
        id: 'browsing-replay',
        level: 2,
        text: '24-Hour Browsing Replay',
      },
      {
        type: 'paragraph',
        text: 'Click "Replay Day" from any day inside Website Calendar to launch the full 00:00–24:00 chronological Browsing Replay timeline. Scrub across the 24-hour track, filter event types, inspect idle/unfocused/paused gaps, and animate playback at speeds from 0.5x up to 50x.',
      },
      {
        type: 'screenshot',
        src: 'browsing-replay.png',
        alt: 'Browsing Replay timeline scrubber with 0.5x to 50x playback speed controls',
        caption: 'Browsing Replay chronological scrubber showing category blocks and playback speed selector.',
        expectedPath: 'docs-site/public/images/browsing-replay.png',
      },
    ],
  },
  {
    slug: '/user-guide/reports',
    section: 'User Guide',
    title: 'Daily History & Usage Reports',
    description:
      'Review multi-day telemetry in History (#/history), filter Today activity (#/today), and export portable JSON usage backups.',
    readTime: '3 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'history-and-today',
        level: 2,
        text: 'Today Log & Multi-Day History',
      },
      {
        type: 'paragraph',
        text: 'The Today view (#/today) presents chronological session transitions, active hour-by-hour activity bars, and top visited sites for the current day. The History view (#/history) provides an 84-day rolling summary table covering total browsing duration, productive vs. distracting hours, and daily Productivity Scores.',
      },
      {
        type: 'heading',
        id: 'json-export',
        level: 2,
        text: 'Exporting Usage Reports',
      },
      {
        type: 'paragraph',
        text: 'To generate an offline report for archival or external spreadsheet analysis, open Settings → Data & Backup and click Export JSON. FocusTrack generates a timestamped browser-time-backup-YYYY-MM-DD.json archive containing your settings, website breakdown, and daily history.',
      },
    ],
  },
  {
    slug: '/user-guide/settings',
    section: 'User Guide',
    title: 'Settings & Configuration',
    description:
      'Reference for every option in Settings (#/settings): Tracking Engine, Website Categories, Appearance, Data & Backup, and Privacy Blacklist.',
    readTime: '4 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'settings-tabs',
        level: 2,
        text: 'Settings Panel Reference',
      },
      {
        type: 'table',
        headers: ['Tab', 'Configurable Controls', 'Default Value'],
        rows: [
          ['Tracking Engine', 'Enable Tracking, Start Tracking Automatically, Idle Detection, Idle Timeout (1–30m), Distraction Alerts, Distraction Limit (15–120m)', 'Enabled, Auto-start on, Idle 5m, Alerts on (45m)'],
          ['Website Categories', 'Search domains, reclassify Productive / Neutral / Distracting, add new domain rules, assign custom tags', 'Built-in productive & distracting lists'],
          ['Appearance', 'Theme preference toggle (Dark Mode / Light Mode)', 'Dark Mode'],
          ['Data & Backup', 'Export JSON snapshot, Clear Browsing Stats confirmation modal', 'Local browser storage'],
          ['Privacy & Blacklist', 'Add or remove excluded domains skipped prior to recording timers', 'Empty blacklist'],
        ],
      },
      {
        type: 'screenshot',
        src: 'settings.png',
        alt: 'FocusTrack Settings panel showing Tracking Engine, Website Categories, Appearance, and Privacy Blacklist tabs',
        caption: 'Extension Settings interface organized into five focused configuration tabs.',
        expectedPath: 'docs-site/public/images/settings.png',
      },
    ],
  },
];
