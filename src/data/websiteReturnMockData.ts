import { ProductivityCategory, WebsiteVisit } from '../types';

export interface TrackedSiteMeta {
  domain: string;
  name: string;
  category: ProductivityCategory;
  accentColor: string;
}

export const RETURN_ANALYSIS_SITES: TrackedSiteMeta[] = [
  { domain: 'github.com', name: 'GitHub', category: 'productive', accentColor: '#38bdf8' },
  { domain: 'youtube.com', name: 'YouTube', category: 'distracting', accentColor: '#f43f5e' },
  { domain: 'figma.com', name: 'Figma', category: 'productive', accentColor: '#4eecd3' },
  { domain: 'reddit.com', name: 'Reddit', category: 'distracting', accentColor: '#fb7185' },
  { domain: 'notion.so', name: 'Notion', category: 'productive', accentColor: '#34d399' },
  { domain: 'stackoverflow.com', name: 'Stack Overflow', category: 'productive', accentColor: '#10b981' },
  { domain: 'google.com', name: 'Google', category: 'neutral', accentColor: '#f59e0b' },
  { domain: 'linear.app', name: 'Linear', category: 'productive', accentColor: '#60a5fa' },
  { domain: 'x.com', name: 'X (Twitter)', category: 'distracting', accentColor: '#e11d48' },
  { domain: 'dribbble.com', name: 'Dribbble', category: 'neutral', accentColor: '#fbbf24' },
];

const SITE_TITLES: Record<string, string[]> = {
  'github.com': [
    'Pull Requests · browser-time/extension',
    'Issues · browser-time/return-analytics',
    'Actions · Build Chrome & Firefox MV3',
    'Code Review · feat/monthly-timeline',
    'Commit History · main branch',
  ],
  'youtube.com': [
    'System Design & Vite Bundler Internals',
    'Lo-Fi Beats to Code & Relax To',
    'TypeScript 5.8 Performance Deep Dive',
    'Tech Talk: Browser Extension Architecture',
  ],
  'figma.com': [
    'Browser Time UI Kit — Monthly Timeline',
    'Design Tokens & Dark Mode Spec',
    'Component Library · Charts & Heatmaps',
  ],
  'reddit.com': [
    'r/webdev — MV3 Extension Patterns',
    'r/typescript — Discriminated Unions',
    'r/reactjs — Performance & Memoization',
  ],
  'notion.so': [
    'Q4 Product Roadmap & Sprint Tasks',
    'Engineering Architecture Notes',
    'Weekly Focus & Habit Review',
  ],
  'stackoverflow.com': [
    'Handling timezone boundaries in JS Date',
    'Firefox WebExtensions manifest v3 tabs API',
    'Recharts ResponsiveContainer grid overflow',
  ],
  'google.com': [
    'MDN windows.onRemoved MV3 docs',
    'Tailwind CSS v4 grid-cols utility',
    'Chrome extensions storage.local quota',
  ],
  'linear.app': [
    'BT-142 · Website Return Analysis Module',
    'Cycle 18 · Active Sprint Board',
    'Triage · Extension Compatibility',
  ],
  'x.com': [
    'Home / X — Frontend Engineering Feed',
    'Developer Release Notes Thread',
  ],
  'dribbble.com': [
    'Analytics Dashboard Dark UI Shots',
  ],
};

// Deterministic pseudo-random helper so data stays consistent across reloads
function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

interface SiteScheduleProfile {
  domain: string;
  category: ProductivityCategory;
  activeProbWeekday: number;
  activeProbWeekend: number;
  sessionsPerDayMin: number;
  sessionsPerDayMax: number;
  durationMinMins: number;
  durationMaxMins: number;
  preferredHours: number[];
  skipCurrentMonth?: boolean;
}

const SITE_PROFILES: SiteScheduleProfile[] = [
  {
    domain: 'github.com',
    category: 'productive',
    activeProbWeekday: 0.88,
    activeProbWeekend: 0.45,
    sessionsPerDayMin: 1,
    sessionsPerDayMax: 4,
    durationMinMins: 8,
    durationMaxMins: 62,
    preferredHours: [9, 10, 11, 14, 15, 16, 20, 21],
  },
  {
    domain: 'youtube.com',
    category: 'distracting',
    activeProbWeekday: 0.72,
    activeProbWeekend: 0.82,
    sessionsPerDayMin: 1,
    sessionsPerDayMax: 3,
    durationMinMins: 10,
    durationMaxMins: 54,
    preferredHours: [12, 13, 18, 19, 21, 22],
  },
  {
    domain: 'figma.com',
    category: 'productive',
    activeProbWeekday: 0.65,
    activeProbWeekend: 0.25,
    sessionsPerDayMin: 1,
    sessionsPerDayMax: 3,
    durationMinMins: 14,
    durationMaxMins: 58,
    preferredHours: [10, 11, 13, 15, 16],
  },
  {
    domain: 'reddit.com',
    category: 'distracting',
    activeProbWeekday: 0.68,
    activeProbWeekend: 0.72,
    sessionsPerDayMin: 1,
    sessionsPerDayMax: 3,
    durationMinMins: 6,
    durationMaxMins: 32,
    preferredHours: [8, 12, 17, 20, 22, 23],
  },
  {
    domain: 'notion.so',
    category: 'productive',
    activeProbWeekday: 0.74,
    activeProbWeekend: 0.3,
    sessionsPerDayMin: 1,
    sessionsPerDayMax: 3,
    durationMinMins: 7,
    durationMaxMins: 38,
    preferredHours: [8, 9, 13, 17],
  },
  {
    domain: 'stackoverflow.com',
    category: 'productive',
    activeProbWeekday: 0.7,
    activeProbWeekend: 0.28,
    sessionsPerDayMin: 1,
    sessionsPerDayMax: 3,
    durationMinMins: 4,
    durationMaxMins: 26,
    preferredHours: [10, 11, 14, 15, 16, 17],
  },
  {
    domain: 'google.com',
    category: 'neutral',
    activeProbWeekday: 0.92,
    activeProbWeekend: 0.65,
    sessionsPerDayMin: 2,
    sessionsPerDayMax: 4,
    durationMinMins: 2,
    durationMaxMins: 10,
    preferredHours: [9, 10, 11, 14, 15, 18, 20],
  },
  {
    domain: 'linear.app',
    category: 'productive',
    activeProbWeekday: 0.62,
    activeProbWeekend: 0.12,
    sessionsPerDayMin: 1,
    sessionsPerDayMax: 2,
    durationMinMins: 5,
    durationMaxMins: 24,
    preferredHours: [9, 10, 14, 17],
  },
  {
    domain: 'x.com',
    category: 'distracting',
    activeProbWeekday: 0.55,
    activeProbWeekend: 0.6,
    sessionsPerDayMin: 1,
    sessionsPerDayMax: 3,
    durationMinMins: 3,
    durationMaxMins: 18,
    preferredHours: [8, 12, 18, 21, 23],
  },
  {
    domain: 'dribbble.com',
    category: 'neutral',
    activeProbWeekday: 0.2,
    activeProbWeekend: 0.1,
    sessionsPerDayMin: 1,
    sessionsPerDayMax: 1,
    durationMinMins: 8,
    durationMaxMins: 20,
    preferredHours: [11, 16],
    skipCurrentMonth: true,
  },
];

let cachedMockVisits: WebsiteVisit[] | null = null;

export function generateRealisticMonthlyVisits(referenceDate: Date = new Date()): WebsiteVisit[] {
  if (cachedMockVisits) return cachedMockVisits;

  const visits: WebsiteVisit[] = [];
  const rand = seededRandom(20261130);
  const currentYear = referenceDate.getFullYear();
  const currentMonth = referenceDate.getMonth();
  const todayEndMs = new Date(
    currentYear,
    currentMonth,
    referenceDate.getDate(),
    23,
    59,
    59,
    999
  ).getTime();

  // Generate across previous 2 months + current month (3 full calendar months)
  for (let monthOffset = -2; monthOffset <= 0; monthOffset++) {
    const monthStart = new Date(currentYear, currentMonth + monthOffset, 1);
    const y = monthStart.getFullYear();
    const m = monthStart.getMonth();
    const totalDays = new Date(y, m + 1, 0).getDate();

    // Slight month-over-month variation for realistic comparisons
    const monthMultiplier = monthOffset === -2 ? 0.85 : monthOffset === -1 ? 0.92 : 1.0;

    for (const profile of SITE_PROFILES) {
      if (monthOffset === 0 && profile.skipCurrentMonth) {
        continue;
      }

      const titles = SITE_TITLES[profile.domain] || [profile.domain];

      for (let day = 1; day <= totalDays; day++) {
        const dayDate = new Date(y, m, day);
        if (dayDate.getTime() > todayEndMs) break;

        const dow = dayDate.getDay();
        const isWeekend = dow === 0 || dow === 6;
        const activeProb = (isWeekend ? profile.activeProbWeekend : profile.activeProbWeekday) * monthMultiplier;

        if (rand() > activeProb) continue;

        const sessionCount =
          profile.sessionsPerDayMin +
          Math.floor(rand() * (profile.sessionsPerDayMax - profile.sessionsPerDayMin + 1));

        // Pick distinct preferred hours for this day
        const pickedHours = new Set<number>();
        for (let s = 0; s < sessionCount; s++) {
          const baseHour = profile.preferredHours[Math.floor(rand() * profile.preferredHours.length)];
          const hour = Math.min(23, Math.max(0, baseHour));
          if (pickedHours.has(hour)) continue;
          pickedHours.add(hour);

          const startMin = Math.floor(rand() * 45);
          const durationMins =
            profile.durationMinMins +
            Math.floor(rand() * (profile.durationMaxMins - profile.durationMinMins + 1));

          const startMs = new Date(y, m, day, hour, startMin, 0, 0).getTime();
          const durationSecs = durationMins * 60;
          const endMs = startMs + durationSecs * 1000;

          if (endMs > Date.now() && monthOffset === 0 && day === referenceDate.getDate()) {
            continue;
          }

          const title = titles[Math.floor(rand() * titles.length)];

          visits.push({
            id: `visit-${profile.domain}-${y}-${m + 1}-${day}-${s}`,
            domain: profile.domain,
            title,
            startTime: startMs,
            endTime: endMs,
            duration: durationSecs,
            category: profile.category,
            isActiveTab: true,
          });
        }
      }
    }

    // Add explicit midnight-crossing session & short quick-check session for GitHub and Reddit
    // around day 11->12 (or min(11, today)) of each generated month so edge cases are always demonstrable
    const anchorDay = monthOffset === 0 ? Math.max(2, Math.min(11, referenceDate.getDate() - 1)) : 11;
    if (anchorDay >= 2) {
      const midnightStart = new Date(y, m, anchorDay, 23, 32, 0, 0).getTime();
      const midnightEnd = new Date(y, m, anchorDay + 1, 0, 24, 0, 0).getTime();
      if (midnightEnd <= todayEndMs) {
        visits.push({
          id: `visit-midnight-github-${y}-${m + 1}-${anchorDay}`,
          domain: 'github.com',
          title: 'Late Night Release · Hotfix & Merge',
          startTime: midnightStart,
          endTime: midnightEnd,
          duration: Math.round((midnightEnd - midnightStart) / 1000),
          category: 'productive',
          isActiveTab: true,
        });
      }

      // Add a short 2-minute check-in on GitHub & Reddit
      const shortDay = Math.max(1, anchorDay - 2);
      const shortStart = new Date(y, m, shortDay, 7, 45, 0, 0).getTime();
      visits.push({
        id: `visit-short-github-${y}-${m + 1}-${shortDay}`,
        domain: 'github.com',
        title: 'Quick Notification Check · Mentions',
        startTime: shortStart,
        endTime: shortStart + 120 * 1000,
        duration: 120,
        category: 'productive',
        isActiveTab: true,
      });

      // Add a background/inactive tab sample (must be filtered out by aggregation engine)
      visits.push({
        id: `visit-inactive-tab-${y}-${m + 1}-${shortDay}`,
        domain: 'youtube.com',
        title: 'Background Tab (Muted)',
        startTime: shortStart + 3600 * 1000,
        endTime: shortStart + 7200 * 1000,
        duration: 3600,
        category: 'distracting',
        isActiveTab: false,
      });

      // Add two rapid tab switches within 2 minutes on github.com (must merge into 1 visit)
      const switchStart1 = new Date(y, m, shortDay, 16, 5, 0, 0).getTime();
      const switchEnd1 = switchStart1 + 8 * 60 * 1000;
      const switchStart2 = switchEnd1 + 90 * 1000; // 1.5 min gap -> merges!
      const switchEnd2 = switchStart2 + 12 * 60 * 1000;
      visits.push(
        {
          id: `visit-merge-a-${y}-${m + 1}-${shortDay}`,
          domain: 'github.com',
          title: 'Code Review · Diff Inspection',
          startTime: switchStart1,
          endTime: switchEnd1,
          duration: 8 * 60,
          category: 'productive',
          isActiveTab: true,
        },
        {
          id: `visit-merge-b-${y}-${m + 1}-${shortDay}`,
          domain: 'github.com',
          title: 'Code Review · Follow-up Comment',
          startTime: switchStart2,
          endTime: switchEnd2,
          duration: 12 * 60,
          category: 'productive',
          isActiveTab: true,
        }
      );
    }
  }

  cachedMockVisits = visits;
  return visits;
}
