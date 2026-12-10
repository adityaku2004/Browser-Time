import {
  BrowsingSession,
  CalendarWebsiteSortOption,
  DailyBrowsingSummary,
  DailyWebsiteStats,
  MonthlyBrowsingPatterns,
  ProductivityCategory,
  ReplayEndSummary,
  ReplayEvent,
  ReplayEventType,
  WebsiteActivity,
  WebsiteVisit,
} from '../types';
import {
  formatHourLabel,
  getDaysInMonth,
  getSiteDisplayName,
  normalizeAndMergeVisits,
  splitVisitsByLocalDay,
  toLocalDateKey,
} from './websiteReturnService';

export interface StatusIntervalRecord {
  id: string;
  type: Exclude<ReplayEventType, 'website'>; // 'idle' | 'unfocused' | 'paused'
  startTime: number;
  endTime: number;
  label: string;
}

export interface SampleDatasetBundle {
  visits: WebsiteVisit[];
  statusIntervals: StatusIntervalRecord[];
  customCategories: Record<string, string>;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

export function getLocalDayBounds(dateKey: string): { startMs: number; endMs: number } {
  const d = parseDateKey(dateKey);
  const startMs = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0).getTime();
  const endMs = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 0, 0).getTime();
  return { startMs, endMs };
}

export function formatDateLong(dateKey: string): string {
  const d = parseDateKey(dateKey);
  return d.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateShort(dateKey: string): string {
  const d = parseDateKey(dateKey);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTimeShort(timestampMs: number): string {
  return new Date(timestampMs).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTimeWithSeconds(timestampMs: number): string {
  return new Date(timestampMs).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

// Deterministic seeded PRNG so realistic sample history never flickers between renders
function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

interface SampleSiteTemplate {
  domain: string;
  category: ProductivityCategory;
  titles: string[];
  customTag?: string;
}

const SAMPLE_SITES: SampleSiteTemplate[] = [
  {
    domain: 'github.com',
    category: 'productive',
    titles: [
      'Pull Request #412 · browser-time/analytics-engine',
      'Issues · calendar-replay-module',
      'Commit history · main branch',
      'Code Review: Refactor timeline hooks',
    ],
  },
  {
    domain: 'stackoverflow.com',
    category: 'productive',
    titles: [
      'TypeScript union narrowing with React hooks - Stack Overflow',
      'Efficient interval merging in JavaScript',
      'Recharts responsive container height in flex layout',
    ],
  },
  {
    domain: 'docs.google.com',
    category: 'productive',
    titles: [
      'Q4 Product Roadmap & Architecture Spec',
      'Sprint Retrospective Notes',
      'Browser Extension Release Checklist v1.1',
    ],
  },
  {
    domain: 'figma.com',
    category: 'productive',
    customTag: 'Design',
    titles: [
      'Browser Time UI Kit — Calendar & Replay Screens',
      'Design Tokens & Light Mode Audit',
    ],
  },
  {
    domain: 'linear.app',
    category: 'productive',
    customTag: 'Planning',
    titles: [
      'BT-108 · Implement Browsing Replay Scrubber',
      'Active Sprint Board — Engineering',
    ],
  },
  {
    domain: 'developer.mozilla.org',
    category: 'productive',
    titles: [
      'WebExtensions manifest.json — MDN Web Docs',
      'window.requestAnimationFrame() API reference',
    ],
  },
  {
    domain: 'mail.google.com',
    category: 'neutral',
    titles: [
      'Inbox (4) — Work & Engineering Updates',
      'Re: Firefox Add-ons Validation Review',
    ],
  },
  {
    domain: 'google.com',
    category: 'neutral',
    titles: [
      'react typescript calendar grid monday first - Google Search',
      'iso week number calculation js - Google Search',
    ],
  },
  {
    domain: 'notion.so',
    category: 'neutral',
    customTag: 'Knowledge Base',
    titles: [
      'Weekly Engineering Log',
      'Bookmarks & Architecture Notes',
    ],
  },
  {
    domain: 'youtube.com',
    category: 'distracting',
    titles: [
      'TypeScript Performance Tricks You Need to Know',
      'Lo-Fi Beats Radio — Deep Coding Session',
      'Tech Podcast Highlights: State of Browsers',
    ],
  },
  {
    domain: 'reddit.com',
    category: 'distracting',
    titles: [
      'r/programming — Browser extension architecture patterns',
      'r/typescript — Favorite utility types in 2026',
    ],
  },
  {
    domain: 'x.com',
    category: 'distracting',
    titles: [
      'Home / X — Frontend Engineering Feed',
      'Thread: Building responsive 24-hour timelines',
    ],
  },
];

let cachedSampleKey = '';
let cachedSampleBundle: SampleDatasetBundle | null = null;

/**
 * Generates a rich deterministic >= 45-day realistic browsing dataset anchored on today's local date.
 * Only used cleanly as a fallback when no real tracked sessions are connected yet.
 */
export function getSampleDataset(anchorDate: Date = new Date()): SampleDatasetBundle {
  const anchorKey = toLocalDateKey(anchorDate.getTime());
  if (cachedSampleBundle && cachedSampleKey === anchorKey) {
    return cachedSampleBundle;
  }

  const visits: WebsiteVisit[] = [];
  const statusIntervals: StatusIntervalRecord[] = [];
  const customCategories: Record<string, string> = {};

  for (const s of SAMPLE_SITES) {
    if (s.customTag) {
      customCategories[s.domain] = s.customTag;
    }
  }

  // Generate 52 days ending today (covers current month + full previous month)
  const totalDaysBack = 51;
  const rng = createSeededRandom(20261206);

  for (let offset = totalDaysBack; offset >= 0; offset--) {
    const dayDate = new Date(
      anchorDate.getFullYear(),
      anchorDate.getMonth(),
      anchorDate.getDate() - offset,
      0,
      0,
      0,
      0
    );
    const dow = dayDate.getDay(); // 0 Sun, 6 Sat
    const isWeekend = dow === 0 || dow === 6;

    // Leave realistic off-days with zero recorded browsing (~12% of days, never today)
    const restRoll = rng();
    if (offset > 0 && ((isWeekend && restRoll < 0.35) || (!isWeekend && restRoll < 0.08))) {
      continue;
    }

    const dayKey = toLocalDateKey(dayDate.getTime());
    const dayStartMs = dayDate.getTime();
    const isToday = offset === 0;

    // Decide overall intensity for the day
    const intensityRoll = rng();
    const targetBlocks = isToday
      ? 14
      : isWeekend
      ? intensityRoll < 0.5
        ? 6
        : 10
      : intensityRoll < 0.25
      ? 7
      : intensityRoll < 0.72
      ? 13
      : 18;

    // Morning start between 08:15 and 10:15
    let cursorMin = Math.round(8 * 60 + 15 + rng() * 90);
    const maxMin = isToday
      ? Math.max(cursorMin + 90, Math.min(22 * 60 + 30, anchorDate.getHours() * 60 + anchorDate.getMinutes() - 5))
      : 22 * 60 + 45;

    for (let b = 0; b < targetBlocks && cursorMin < maxMin - 15; b++) {
      // Pick site weighted by time of day & weekday/weekend
      const hour = Math.floor(cursorMin / 60);
      let pool = SAMPLE_SITES;
      const roll = rng();

      if (!isWeekend && hour >= 9 && hour < 17) {
        if (roll < 0.66) {
          pool = SAMPLE_SITES.filter((s) => s.category === 'productive');
        } else if (roll < 0.85) {
          pool = SAMPLE_SITES.filter((s) => s.category === 'neutral');
        } else {
          pool = SAMPLE_SITES.filter((s) => s.category === 'distracting');
        }
      } else {
        if (roll < 0.36) {
          pool = SAMPLE_SITES.filter((s) => s.category === 'productive');
        } else if (roll < 0.58) {
          pool = SAMPLE_SITES.filter((s) => s.category === 'neutral');
        } else {
          pool = SAMPLE_SITES.filter((s) => s.category === 'distracting');
        }
      }

      const site = pool[Math.floor(rng() * pool.length)] || SAMPLE_SITES[0];
      const title = site.titles[Math.floor(rng() * site.titles.length)];

      // Vary durations cleanly: short quick checks (3-9m), medium (12-32m), occasional deep focus (45-85m)
      const durRoll = rng();
      let durationMin =
        durRoll < 0.25
          ? 3 + Math.floor(rng() * 7)
          : durRoll < 0.82
          ? 12 + Math.floor(rng() * 24)
          : 44 + Math.floor(rng() * 40);

      if (cursorMin + durationMin > maxMin) {
        durationMin = Math.max(3, maxMin - cursorMin);
      }

      const startTime = dayStartMs + cursorMin * 60 * 1000;
      const endTime = startTime + durationMin * 60 * 1000;

      visits.push({
        id: `sample-${dayKey}-${b}-${site.domain}`,
        domain: site.domain,
        title,
        startTime,
        endTime,
        duration: durationMin * 60,
        category: site.category,
        isActiveTab: true,
      });

      cursorMin += durationMin;

      // Insert explicit Idle, Browser Unfocused, Tracking Paused, or clean unrecorded break
      const gapRoll = rng();
      if (b < targetBlocks - 1 && cursorMin < maxMin - 20) {
        if (hour === 12 || (hour === 13 && gapRoll < 0.45)) {
          // Midday break: idle + unrecorded lunch
          const idleDurMin = 8 + Math.floor(rng() * 10);
          statusIntervals.push({
            id: `status-${dayKey}-${b}-idle`,
            type: 'idle',
            startTime: dayStartMs + cursorMin * 60 * 1000,
            endTime: dayStartMs + (cursorMin + idleDurMin) * 60 * 1000,
            label: 'Idle (no keyboard/mouse activity)',
          });
          cursorMin += idleDurMin + 25 + Math.floor(rng() * 20);
        } else if (gapRoll < 0.24) {
          const idleDurMin = 5 + Math.floor(rng() * 10);
          statusIntervals.push({
            id: `status-${dayKey}-${b}-idle`,
            type: 'idle',
            startTime: dayStartMs + cursorMin * 60 * 1000,
            endTime: dayStartMs + (cursorMin + idleDurMin) * 60 * 1000,
            label: 'User Idle',
          });
          cursorMin += idleDurMin + 2;
        } else if (gapRoll < 0.42) {
          const unfocusedMin = 4 + Math.floor(rng() * 12);
          statusIntervals.push({
            id: `status-${dayKey}-${b}-unfocused`,
            type: 'unfocused',
            startTime: dayStartMs + cursorMin * 60 * 1000,
            endTime: dayStartMs + (cursorMin + unfocusedMin) * 60 * 1000,
            label: 'Browser window unfocused (external editor/IDE)',
          });
          cursorMin += unfocusedMin;
        } else if (gapRoll < 0.52) {
          const pausedMin = 6 + Math.floor(rng() * 9);
          statusIntervals.push({
            id: `status-${dayKey}-${b}-paused`,
            type: 'paused',
            startTime: dayStartMs + cursorMin * 60 * 1000,
            endTime: dayStartMs + (cursorMin + pausedMin) * 60 * 1000,
            label: 'Tracking manually paused',
          });
          cursorMin += pausedMin;
        } else if (gapRoll < 0.72) {
          // Leave a clean unrecorded gap (no label, not counted as idle)
          cursorMin += 10 + Math.floor(rng() * 22);
        } else {
          // Quick 1-3m context switch
          cursorMin += 1 + Math.floor(rng() * 3);
        }
      }
    }
  }

  cachedSampleKey = anchorKey;
  cachedSampleBundle = { visits, statusIntervals, customCategories };
  return cachedSampleBundle;
}

/**
 * Resolves overlap across merged sessions so daily active time never double-counts overlapping timestamps.
 */
function resolveDaySegmentsNonOverlapping(
  dateKey: string,
  visits: WebsiteVisit[],
  customCategories: Record<string, string>
): BrowsingSession[] {
  const { startMs, endMs } = getLocalDayBounds(dateKey);
  const merged = normalizeAndMergeVisits(visits);
  const byDay = splitVisitsByLocalDay(merged);
  const rawSegments = byDay.get(dateKey) || [];

  const sorted = [...rawSegments]
    .map((seg) => ({
      ...seg,
      clampedStart: Math.max(startMs, seg.segmentStartTime),
      clampedEnd: Math.min(endMs, seg.segmentEndTime),
    }))
    .filter((seg) => seg.clampedEnd > seg.clampedStart)
    .sort((a, b) => a.clampedStart - b.clampedStart);

  // Enforce monotonic non-overlapping session boundaries within the day
  const cleanIntervals: typeof sorted = [];
  let highWaterEnd = startMs;

  for (const seg of sorted) {
    const adjustedStart = Math.max(seg.clampedStart, highWaterEnd);
    if (seg.clampedEnd <= adjustedStart) continue;
    cleanIntervals.push({
      ...seg,
      clampedStart: adjustedStart,
    });
    highWaterEnd = seg.clampedEnd;
  }

  return cleanIntervals.map((seg, idx) => {
    const cleanDomain = seg.domain.toLowerCase();
    const durationSec = Math.max(1, Math.round((seg.clampedEnd - seg.clampedStart) / 1000));
    const customTag = customCategories[cleanDomain];

    return {
      id: `${seg.id}-${idx}`,
      domain: cleanDomain,
      websiteName: getSiteDisplayName(cleanDomain),
      pageTitle: seg.title || cleanDomain,
      startTime: seg.clampedStart,
      endTime: seg.clampedEnd,
      duration: durationSec,
      category: seg.category,
      customTag: customTag && customTag.trim() ? customTag.trim() : undefined,
      visitNumber: idx + 1,
      previousDomain: idx > 0 ? cleanIntervals[idx - 1].domain.toLowerCase() : null,
      nextDomain:
        idx < cleanIntervals.length - 1 ? cleanIntervals[idx + 1].domain.toLowerCase() : null,
    };
  });
}

export function getBrowsingSessions(
  dateKey: string,
  visits: WebsiteVisit[],
  customCategories: Record<string, string> = {}
): BrowsingSession[] {
  return resolveDaySegmentsNonOverlapping(dateKey, visits, customCategories);
}

export function getDayIntensity(totalActiveSeconds: number): DailyBrowsingSummary['intensity'] {
  if (totalActiveSeconds <= 0) return 'none';
  if (totalActiveSeconds < 90 * 60) return 'low';
  if (totalActiveSeconds < 4 * 3600) return 'moderate';
  return 'high';
}

export function getTotalTimeByCategory(
  sessions: BrowsingSession[]
): {
  productiveTime: number;
  neutralTime: number;
  distractingTime: number;
  customCategoryTime: number;
} {
  let productiveTime = 0;
  let neutralTime = 0;
  let distractingTime = 0;
  let customCategoryTime = 0;

  for (const s of sessions) {
    if (s.category === 'productive') productiveTime += s.duration;
    else if (s.category === 'distracting') distractingTime += s.duration;
    else neutralTime += s.duration;

    if (s.customTag) {
      customCategoryTime += s.duration;
    }
  }

  return {
    productiveTime,
    neutralTime,
    distractingTime,
    customCategoryTime,
  };
}

export function getDailyBrowsingSummary(
  dateKey: string,
  visits: WebsiteVisit[],
  customCategories: Record<string, string> = {},
  precomputedSessions?: BrowsingSession[]
): DailyBrowsingSummary {
  const sessions = precomputedSessions ?? getBrowsingSessions(dateKey, visits, customCategories);
  const d = parseDateKey(dateKey);

  const uniqueDomains = new Set<string>();
  let totalActiveTime = 0;
  let contextSwitches = 0;
  let longestSession: BrowsingSession | null = null;

  for (let i = 0; i < sessions.length; i++) {
    const s = sessions[i];
    totalActiveTime += s.duration;
    uniqueDomains.add(s.domain);
    if (i > 0 && sessions[i - 1].domain !== s.domain) {
      contextSwitches += 1;
    }
    if (!longestSession || s.duration > longestSession.duration) {
      longestSession = s;
    }
  }

  const categoryTotals = getTotalTimeByCategory(sessions);

  return {
    date: dateKey,
    dayNumber: d.getDate(),
    totalActiveTime,
    productiveTime: categoryTotals.productiveTime,
    neutralTime: categoryTotals.neutralTime,
    distractingTime: categoryTotals.distractingTime,
    customCategoryTime: categoryTotals.customCategoryTime,
    websitesVisited: uniqueDomains.size,
    totalVisits: sessions.length,
    contextSwitches,
    firstActivityTime: sessions.length > 0 ? sessions[0].startTime : null,
    lastActivityTime: sessions.length > 0 ? sessions[sessions.length - 1].endTime : null,
    longestSession,
    sessions,
    intensity: getDayIntensity(totalActiveTime),
  };
}

export function getWebsitesVisitedOnDate(
  dateKey: string,
  visits: WebsiteVisit[],
  customCategories: Record<string, string> = {},
  sortBy: CalendarWebsiteSortOption = 'time',
  precomputedSessions?: BrowsingSession[]
): DailyWebsiteStats[] {
  const sessions = precomputedSessions ?? getBrowsingSessions(dateKey, visits, customCategories);
  const byDomain = new Map<string, DailyWebsiteStats>();

  for (const s of sessions) {
    let entry = byDomain.get(s.domain);
    if (!entry) {
      entry = {
        domain: s.domain,
        websiteName: s.websiteName,
        category: s.category,
        customTag: s.customTag,
        totalTime: 0,
        visitCount: 0,
        averageVisitDuration: 0,
        longestVisit: 0,
        firstVisitTime: s.startTime,
        lastVisitTime: s.endTime,
        sessions: [],
      };
      byDomain.set(s.domain, entry);
    }

    entry.totalTime += s.duration;
    entry.visitCount += 1;
    entry.longestVisit = Math.max(entry.longestVisit, s.duration);
    if (entry.firstVisitTime === null || s.startTime < entry.firstVisitTime) {
      entry.firstVisitTime = s.startTime;
    }
    if (entry.lastVisitTime === null || s.endTime > entry.lastVisitTime) {
      entry.lastVisitTime = s.endTime;
    }
    entry.sessions.push(s);
  }

  const list = Array.from(byDomain.values()).map((row) => ({
    ...row,
    averageVisitDuration: row.visitCount > 0 ? Math.round(row.totalTime / row.visitCount) : 0,
  }));

  list.sort((a, b) => {
    switch (sortBy) {
      case 'visits':
        return b.visitCount - a.visitCount || b.totalTime - a.totalTime;
      case 'avgDuration':
        return b.averageVisitDuration - a.averageVisitDuration || b.totalTime - a.totalTime;
      case 'firstVisit':
        return (a.firstVisitTime || 0) - (b.firstVisitTime || 0);
      case 'lastVisit':
        return (b.lastVisitTime || 0) - (a.lastVisitTime || 0);
      case 'name':
        return a.websiteName.localeCompare(b.websiteName);
      case 'time':
      default:
        return b.totalTime - a.totalTime || b.visitCount - a.visitCount;
    }
  });

  return list;
}

export function getDailyWebsiteStats(
  dateKey: string,
  domain: string,
  visits: WebsiteVisit[],
  customCategories: Record<string, string> = {}
): DailyWebsiteStats | null {
  const all = getWebsitesVisitedOnDate(dateKey, visits, customCategories, 'time');
  return all.find((w) => w.domain.toLowerCase() === domain.toLowerCase()) || null;
}

export function getMostVisitedWebsites(
  dateKey: string,
  visits: WebsiteVisit[],
  customCategories: Record<string, string> = {},
  limit: number = 5
): DailyWebsiteStats[] {
  return getWebsitesVisitedOnDate(dateKey, visits, customCategories, 'visits').slice(0, limit);
}

/**
 * Generates DailyBrowsingSummary for every day of a given month (plus optional adjacent grid days).
 */
export function getMonthlyBrowsingSummary(
  year: number,
  month: number,
  visits: WebsiteVisit[],
  customCategories: Record<string, string> = {}
): Map<string, DailyBrowsingSummary> {
  const map = new Map<string, DailyBrowsingSummary>();
  const totalDays = getDaysInMonth(year, month);

  // Pre-merge & split once for performance across all days in month
  const merged = normalizeAndMergeVisits(visits);
  const splitMap = splitVisitsByLocalDay(merged);

  for (let day = 1; day <= totalDays; day++) {
    const dateObj = new Date(year, month, day, 0, 0, 0, 0);
    const dateKey = toLocalDateKey(dateObj.getTime());
    const rawDaySegments = splitMap.get(dateKey) || [];

    if (rawDaySegments.length === 0) {
      map.set(dateKey, {
        date: dateKey,
        dayNumber: day,
        totalActiveTime: 0,
        productiveTime: 0,
        neutralTime: 0,
        distractingTime: 0,
        customCategoryTime: 0,
        websitesVisited: 0,
        totalVisits: 0,
        contextSwitches: 0,
        firstActivityTime: null,
        lastActivityTime: null,
        longestSession: null,
        sessions: [],
        intensity: 'none',
      });
      continue;
    }

    const sessions = getBrowsingSessions(dateKey, merged, customCategories);
    map.set(dateKey, getDailyBrowsingSummary(dateKey, merged, customCategories, sessions));
  }

  return map;
}

export function getMonthlyPatterns(
  year: number,
  month: number,
  daySummaries: Map<string, DailyBrowsingSummary>
): MonthlyBrowsingPatterns {
  const days = Array.from(daySummaries.values());
  const activeDays = days.filter((d) => d.totalActiveTime > 0);

  let totalActiveTime = 0;
  let mostActiveDay: DailyBrowsingSummary | null = null;
  let leastActiveDay: DailyBrowsingSummary | null = null;
  let mostProductiveDay: DailyBrowsingSummary | null = null;
  let mostDistractingDay: DailyBrowsingSummary | null = null;
  let longestSession: BrowsingSession | null = null;

  const siteTotals = new Map<
    string,
    { domain: string; websiteName: string; visits: number; totalTime: number; category: ProductivityCategory }
  >();

  for (const day of activeDays) {
    totalActiveTime += day.totalActiveTime;

    if (!mostActiveDay || day.totalActiveTime > mostActiveDay.totalActiveTime) {
      mostActiveDay = day;
    }
    if (!leastActiveDay || day.totalActiveTime < leastActiveDay.totalActiveTime) {
      leastActiveDay = day;
    }
    if (!mostProductiveDay || day.productiveTime > mostProductiveDay.productiveTime) {
      mostProductiveDay = day;
    }
    if (
      day.distractingTime > 0 &&
      (!mostDistractingDay || day.distractingTime > mostDistractingDay.distractingTime)
    ) {
      mostDistractingDay = day;
    }
    if (
      day.longestSession &&
      (!longestSession || day.longestSession.duration > longestSession.duration)
    ) {
      longestSession = day.longestSession;
    }

    for (const s of day.sessions) {
      const prev = siteTotals.get(s.domain) || {
        domain: s.domain,
        websiteName: s.websiteName,
        visits: 0,
        totalTime: 0,
        category: s.category,
      };
      prev.visits += 1;
      prev.totalTime += s.duration;
      siteTotals.set(s.domain, prev);
    }
  }

  let mostVisitedWebsite: MonthlyBrowsingPatterns['mostVisitedWebsite'] = null;
  siteTotals.forEach((entry) => {
    if (!mostVisitedWebsite || entry.visits > mostVisitedWebsite.visits) {
      mostVisitedWebsite = entry;
    }
  });

  return {
    year,
    month,
    totalActiveTime,
    activeDaysCount: activeDays.length,
    averageDailyTime: activeDays.length > 0 ? Math.round(totalActiveTime / activeDays.length) : 0,
    mostActiveDay,
    leastActiveDay,
    mostProductiveDay,
    mostDistractingDay,
    mostVisitedWebsite,
    longestSession,
  };
}

export interface WebsiteMonthDayRow {
  date: string;
  dayNumber: number;
  totalTime: number;
  visitCount: number;
  firstVisitTime: number | null;
  lastVisitTime: number | null;
}

export function getWebsiteActivityAcrossMonth(
  domain: string,
  year: number,
  month: number,
  daySummaries: Map<string, DailyBrowsingSummary>
): {
  domain: string;
  websiteName: string;
  monthlyTotalTime: number;
  monthlyVisits: number;
  activeDays: number;
  longestDailyUsage: WebsiteMonthDayRow | null;
  days: WebsiteMonthDayRow[];
} {
  const cleanDomain = domain.toLowerCase();
  const totalDays = getDaysInMonth(year, month);
  const days: WebsiteMonthDayRow[] = [];

  let monthlyTotalTime = 0;
  let monthlyVisits = 0;
  let activeDays = 0;
  let longestDailyUsage: WebsiteMonthDayRow | null = null;

  for (let day = 1; day <= totalDays; day++) {
    const dateKey = toLocalDateKey(new Date(year, month, day).getTime());
    const summary = daySummaries.get(dateKey);
    const matching = summary
      ? summary.sessions.filter((s) => s.domain.toLowerCase() === cleanDomain)
      : [];

    const totalTime = matching.reduce((acc, s) => acc + s.duration, 0);
    const visitCount = matching.length;

    const row: WebsiteMonthDayRow = {
      date: dateKey,
      dayNumber: day,
      totalTime,
      visitCount,
      firstVisitTime: matching.length > 0 ? matching[0].startTime : null,
      lastVisitTime: matching.length > 0 ? matching[matching.length - 1].endTime : null,
    };

    if (totalTime > 0) {
      activeDays += 1;
      monthlyTotalTime += totalTime;
      monthlyVisits += visitCount;
      if (!longestDailyUsage || totalTime > longestDailyUsage.totalTime) {
        longestDailyUsage = row;
      }
    }

    days.push(row);
  }

  return {
    domain: cleanDomain,
    websiteName: getSiteDisplayName(cleanDomain),
    monthlyTotalTime,
    monthlyVisits,
    activeDays,
    longestDailyUsage,
    days,
  };
}

export function getHourlyActivityForDate(
  sessions: BrowsingSession[]
): { hour: number; label: string; productiveMin: number; neutralMin: number; distractingMin: number; totalMin: number }[] {
  const buckets = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    label: formatHourLabel(hour).replace(':00 ', ''),
    productiveMin: 0,
    neutralMin: 0,
    distractingMin: 0,
    totalMin: 0,
  }));

  for (const s of sessions) {
    let cursor = s.startTime;
    while (cursor < s.endTime) {
      const d = new Date(cursor);
      const hr = d.getHours();
      const nextHourStart = new Date(
        d.getFullYear(),
        d.getMonth(),
        d.getDate(),
        hr + 1,
        0,
        0,
        0
      ).getTime();
      const sliceEnd = Math.min(s.endTime, nextHourStart);
      const mins = (sliceEnd - cursor) / 60000;

      if (s.category === 'productive') buckets[hr].productiveMin += mins;
      else if (s.category === 'distracting') buckets[hr].distractingMin += mins;
      else buckets[hr].neutralMin += mins;

      cursor = sliceEnd;
    }
  }

  return buckets.map((b) => ({
    ...b,
    productiveMin: Math.round(b.productiveMin * 10) / 10,
    neutralMin: Math.round(b.neutralMin * 10) / 10,
    distractingMin: Math.round(b.distractingMin * 10) / 10,
    totalMin: Math.round(b.productiveMin + b.neutralMin + b.distractingMin),
  }));
}

export function getAvailableWebsitesInMonth(
  daySummaries: Map<string, DailyBrowsingSummary>,
  trackedWebsites: WebsiteActivity[] = []
): { domain: string; websiteName: string; category: ProductivityCategory; totalTime: number }[] {
  const map = new Map<
    string,
    { domain: string; websiteName: string; category: ProductivityCategory; totalTime: number }
  >();

  daySummaries.forEach((day) => {
    for (const s of day.sessions) {
      const existing = map.get(s.domain) || {
        domain: s.domain,
        websiteName: s.websiteName,
        category: s.category,
        totalTime: 0,
      };
      existing.totalTime += s.duration;
      map.set(s.domain, existing);
    }
  });

  for (const w of trackedWebsites) {
    if (w.excluded) continue;
    const clean = w.domain.toLowerCase();
    if (!map.has(clean)) {
      map.set(clean, {
        domain: clean,
        websiteName: getSiteDisplayName(clean),
        category: w.category,
        totalTime: 0,
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => b.totalTime - a.totalTime);
}

/**
 * Combines a day's non-overlapping browsing sessions with explicit Idle/Unfocused/Paused intervals.
 * Unrecorded gaps are deliberately NOT synthesized as idle.
 */
export function getReplayEvents(
  dateKey: string,
  visits: WebsiteVisit[],
  customCategories: Record<string, string> = {},
  statusIntervals: StatusIntervalRecord[] = []
): ReplayEvent[] {
  const { startMs, endMs } = getLocalDayBounds(dateKey);
  const sessions = getBrowsingSessions(dateKey, visits, customCategories);

  const events: ReplayEvent[] = sessions.map((s) => ({
    id: `re-${s.id}`,
    type: 'website',
    startTime: s.startTime,
    endTime: s.endTime,
    duration: s.duration,
    domain: s.domain,
    websiteName: s.websiteName,
    pageTitle: s.pageTitle,
    category: s.category,
    customTag: s.customTag,
    visitNumber: s.visitNumber,
    label: s.websiteName,
  }));

  for (const st of statusIntervals) {
    if (st.endTime <= startMs || st.startTime >= endMs) continue;
    const clampedStart = Math.max(startMs, st.startTime);
    const clampedEnd = Math.min(endMs, st.endTime);
    if (clampedEnd <= clampedStart) continue;

    // Only emit status interval segments that do not overlap an active website session
    let cursor = clampedStart;
    for (const s of sessions) {
      if (s.endTime <= cursor) continue;
      if (s.startTime >= clampedEnd) break;
      if (s.startTime > cursor) {
        const segEnd = Math.min(clampedEnd, s.startTime);
        events.push({
          id: `re-${st.id}-${cursor}`,
          type: st.type,
          startTime: cursor,
          endTime: segEnd,
          duration: Math.max(1, Math.round((segEnd - cursor) / 1000)),
          label: st.label,
        });
      }
      cursor = Math.max(cursor, s.endTime);
    }
    if (cursor < clampedEnd) {
      events.push({
        id: `re-${st.id}-${cursor}`,
        type: st.type,
        startTime: cursor,
        endTime: clampedEnd,
        duration: Math.max(1, Math.round((clampedEnd - cursor) / 1000)),
        label: st.label,
      });
    }
  }

  return events.sort((a, b) => a.startTime - b.startTime);
}

export function getReplayEndSummary(
  dateKey: string,
  events: ReplayEvent[],
  sessions: BrowsingSession[]
): ReplayEndSummary {
  const summary = getDailyBrowsingSummary(dateKey, [], {}, sessions);
  let idleTime = 0;
  let pausedTime = 0;

  for (const ev of events) {
    if (ev.type === 'idle' || ev.type === 'unfocused') idleTime += ev.duration;
    if (ev.type === 'paused') pausedTime += ev.duration;
  }

  const websiteAgg = new Map<string, { domain: string; websiteName: string; visits: number; totalTime: number }>();
  for (const s of sessions) {
    const prev = websiteAgg.get(s.domain) || {
      domain: s.domain,
      websiteName: s.websiteName,
      visits: 0,
      totalTime: 0,
    };
    prev.visits += 1;
    prev.totalTime += s.duration;
    websiteAgg.set(s.domain, prev);
  }

  let mostVisitedWebsite: ReplayEndSummary['mostVisitedWebsite'] = null;
  let mostTimeWebsite: ReplayEndSummary['mostTimeWebsite'] = null;

  websiteAgg.forEach((entry) => {
    if (!mostVisitedWebsite || entry.visits > mostVisitedWebsite.visits) {
      mostVisitedWebsite = {
        domain: entry.domain,
        websiteName: entry.websiteName,
        visits: entry.visits,
      };
    }
    if (!mostTimeWebsite || entry.totalTime > mostTimeWebsite.totalTime) {
      mostTimeWebsite = {
        domain: entry.domain,
        websiteName: entry.websiteName,
        totalTime: entry.totalTime,
      };
    }
  });

  return {
    date: dateKey,
    totalActiveTime: summary.totalActiveTime,
    totalVisits: summary.totalVisits,
    websitesVisited: summary.websitesVisited,
    productiveTime: summary.productiveTime,
    neutralTime: summary.neutralTime,
    distractingTime: summary.distractingTime,
    idleTime,
    pausedTime,
    longestSession: summary.longestSession,
    contextSwitches: summary.contextSwitches,
    mostVisitedWebsite,
    mostTimeWebsite,
  };
}
