import {
  WebsiteActivity,
  DailyActivity,
  HourlyActivity,
  TabActivity,
  TimelineItem,
  ScoreFactor,
  ProductivityInsight,
  TrackingSettings,
  WebsiteVisit,
} from '../types';

export function formatLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDayLabel(date: Date): string {
  const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'short' });
  const fullDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${dayOfWeek}, ${fullDate}`;
}

export function createEmptyDailyActivity(date: Date): DailyActivity {
  return {
    date: formatLocalDateKey(date),
    dayLabel: formatDayLabel(date),
    totalTime: 0,
    productiveTime: 0,
    distractingTime: 0,
    neutralTime: 0,
    idleTime: 0,
    productivityScore: 0,
    websitesVisited: 0,
    contextSwitches: 0,
  };
}

// Clean initial state with zero mock data.
// Real data is populated dynamically by tracking active browser tabs and user sessions.
export const initialWebsites: WebsiteActivity[] = [];

// Generates 12 weeks of empty daily calendar activity (84 days) leading up to local today.
// Initialized to 0 seconds so the activity heatmap structure renders cleanly without fake data.
export function generateEmpty12Weeks(anchorDate: Date = new Date()): DailyActivity[] {
  const list: DailyActivity[] = [];
  const baseDate = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate());

  for (let i = 83; i >= 0; i--) {
    const d = new Date(baseDate);
    d.setDate(d.getDate() - i);
    list.push(createEmptyDailyActivity(d));
  }
  return list;
}

/**
 * Ensures persisted dailyHistory always extends smoothly up to today's local date,
 * preserves any active past days, fixes stale UTC/dayLabel formatting, and backfills
 * empty historical dates from recorded WebsiteVisit sessions if present.
 */
export function normalizeDailyHistoryToToday(
  existingHistory: DailyActivity[],
  visitHistory: WebsiteVisit[] = [],
  anchorDate: Date = new Date()
): DailyActivity[] {
  const todayLocal = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate());
  const byDate = new Map<string, DailyActivity>();

  for (const item of existingHistory) {
    if (!item || !item.date) continue;
    const parts = item.date.split('-').map(Number);
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) continue;
    const parsed = new Date(parts[0], parts[1] - 1, parts[2]);
    const cleanKey = formatLocalDateKey(parsed);
    byDate.set(cleanKey, {
      ...item,
      date: cleanKey,
      dayLabel: formatDayLabel(parsed),
    });
  }

  // Backfill any empty days using real visitHistory records if available
  if (visitHistory.length > 0) {
    const visitAgg = new Map<
      string,
      {
        totalTime: number;
        productiveTime: number;
        distractingTime: number;
        neutralTime: number;
        domains: Set<string>;
        visits: number;
      }
    >();

    for (const v of visitHistory) {
      if (!v || !v.domain || !Number.isFinite(v.startTime) || v.duration <= 0) continue;
      const dKey = formatLocalDateKey(new Date(v.startTime));
      const agg = visitAgg.get(dKey) || {
        totalTime: 0,
        productiveTime: 0,
        distractingTime: 0,
        neutralTime: 0,
        domains: new Set<string>(),
        visits: 0,
      };
      const dur = Math.max(1, Math.round(v.duration));
      agg.totalTime += dur;
      if (v.category === 'productive') agg.productiveTime += dur;
      else if (v.category === 'distracting') agg.distractingTime += dur;
      else agg.neutralTime += dur;
      agg.domains.add(v.domain.toLowerCase());
      agg.visits += 1;
      visitAgg.set(dKey, agg);
    }

    visitAgg.forEach((agg, dKey) => {
      const existing = byDate.get(dKey);
      if (!existing || existing.totalTime === 0) {
        const [y, m, d] = dKey.split('-').map(Number);
        const dateObj = new Date(y, m - 1, d);
        const score =
          agg.totalTime > 0 ? Math.min(100, Math.round((agg.productiveTime / agg.totalTime) * 100)) : 0;
        byDate.set(dKey, {
          date: dKey,
          dayLabel: formatDayLabel(dateObj),
          totalTime: agg.totalTime,
          productiveTime: agg.productiveTime,
          distractingTime: agg.distractingTime,
          neutralTime: agg.neutralTime,
          idleTime: existing?.idleTime || 0,
          productivityScore: score,
          websitesVisited: agg.domains.size,
          contextSwitches: Math.max(0, agg.visits - 1),
        });
      }
    });
  }

  // Ensure all 84 days leading up to today exist
  for (let i = 83; i >= 0; i--) {
    const d = new Date(todayLocal);
    d.setDate(d.getDate() - i);
    const key = formatLocalDateKey(d);
    if (!byDate.has(key)) {
      byDate.set(key, createEmptyDailyActivity(d));
    }
  }

  // Keep any active older entries plus full 84-day rolling window up to today, sorted chronologically
  const cutoff = new Date(todayLocal);
  cutoff.setDate(cutoff.getDate() - 83);
  const cutoffKey = formatLocalDateKey(cutoff);
  const todayKey = formatLocalDateKey(todayLocal);

  return Array.from(byDate.values())
    .filter((entry) => entry.date <= todayKey && (entry.date >= cutoffKey || entry.totalTime > 0))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export const initialDailyHistory: DailyActivity[] = generateEmpty12Weeks();

// Hourly activity for today (12 AM to 11 PM), initialized to 0 minutes
export const initialHourlyActivity: HourlyActivity[] = [
  { hour: 0, label: '12 AM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 1, label: '1 AM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 2, label: '2 AM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 3, label: '3 AM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 4, label: '4 AM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 5, label: '5 AM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 6, label: '6 AM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 7, label: '7 AM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 8, label: '8 AM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 9, label: '9 AM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 10, label: '10 AM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 11, label: '11 AM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 12, label: '12 PM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 13, label: '1 PM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 14, label: '2 PM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 15, label: '3 PM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 16, label: '4 PM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 17, label: '5 PM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 18, label: '6 PM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 19, label: '7 PM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 20, label: '8 PM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 21, label: '9 PM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 22, label: '10 PM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
  { hour: 23, label: '11 PM', productiveMinutes: 0, distractingMinutes: 0, neutralMinutes: 0, totalMinutes: 0 },
];

export const initialTabs: TabActivity[] = [];

export const initialTimeline: TimelineItem[] = [];

export const initialScoreFactors: ScoreFactor[] = [];

export const initialInsights: ProductivityInsight[] = [];

export const initialSettings: TrackingSettings = {
  enableTracking: true,
  trackInactiveTabs: true,
  trackIdleTime: true,
  idleTimeoutMinutes: 5,
  startTrackingAutomatically: true,
  darkMode: true,
  compactMode: false,
  accentColor: '#38bdf8', // Electric blue
  excludedDomains: [],
};
