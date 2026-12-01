import {
  ProductivityCategory,
  ReturnSortOption,
  ReturnTimeframe,
  TimelineSessionSegment,
  WebsiteActivity,
  WebsiteComparisonRow,
  WebsiteDailyStats,
  WebsiteMonthlyStats,
  WebsiteOverviewRow,
  WebsiteVisit,
} from '../types';

// Visit-session rule: switches back to the same domain within 5 minutes
// are merged into the same visit rather than inflating return counts.
export const SESSION_MERGE_GAP_MS = 5 * 60 * 1000;

export function toLocalDateKey(timestampMs: number): string {
  const d = new Date(timestampMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

const KNOWN_SITE_NAMES: Record<string, string> = {
  'github.com': 'GitHub',
  'youtube.com': 'YouTube',
  'stackoverflow.com': 'Stack Overflow',
  'x.com': 'X (Twitter)',
  'docs.google.com': 'Google Docs',
  'mail.google.com': 'Gmail',
};

export function getSiteDisplayName(domain: string): string {
  if (!domain) return '';
  const clean = domain.toLowerCase().replace(/^www\./, '');
  if (KNOWN_SITE_NAMES[clean]) return KNOWN_SITE_NAMES[clean];
  const base = clean.split('.')[0];
  return base ? base.charAt(0).toUpperCase() + base.slice(1) : clean;
}

export function getSiteAccentColor(domain: string, category: ProductivityCategory): string {
  const productivePalette = ['#38bdf8', '#4eecd3', '#34d399', '#10b981', '#60a5fa'];
  const distractingPalette = ['#f43f5e', '#fb7185', '#e11d48'];
  const neutralPalette = ['#f59e0b', '#fbbf24', '#a78bfa'];

  let hash = 0;
  for (let i = 0; i < domain.length; i++) {
    hash = (hash * 31 + domain.charCodeAt(i)) | 0;
  }
  const idx = Math.abs(hash);

  if (category === 'productive') return productivePalette[idx % productivePalette.length];
  if (category === 'distracting') return distractingPalette[idx % distractingPalette.length];
  return neutralPalette[idx % neutralPalette.length];
}

export function formatHourLabel(hour: number): string {
  const period = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:00 ${period}`;
}

export function formatTimeOfDay(timestampMs: number): string {
  return new Date(timestampMs).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDate(timestampMs: number): string {
  return new Date(timestampMs).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatFullDateLabel(year: number, month: number, day: number): string {
  return new Date(year, month, day).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Deduplicates, ignores inactive tabs and incomplete sessions,
 * and merges consecutive visits to the same domain separated by < SESSION_MERGE_GAP_MS.
 */
export function normalizeAndMergeVisits(rawVisits: WebsiteVisit[]): WebsiteVisit[] {
  const seenIds = new Set<string>();
  const valid = rawVisits
    .filter((v) => {
      if (!v || !v.domain) return false;
      if (v.isActiveTab === false) return false;
      if (!Number.isFinite(v.startTime) || !Number.isFinite(v.endTime)) return false;
      if (v.endTime <= v.startTime) return false;
      if (seenIds.has(v.id)) return false;
      seenIds.add(v.id);
      return true;
    })
    .map((v) => ({
      ...v,
      domain: v.domain.toLowerCase(),
      duration: Math.max(1, Math.round((v.endTime - v.startTime) / 1000)),
    }));

  // Group by domain and sort chronologically
  const byDomain = new Map<string, WebsiteVisit[]>();
  for (const v of valid) {
    const list = byDomain.get(v.domain) || [];
    list.push(v);
    byDomain.set(v.domain, list);
  }

  const merged: WebsiteVisit[] = [];

  byDomain.forEach((list) => {
    list.sort((a, b) => a.startTime - b.startTime);
    let current: WebsiteVisit | null = null;

    for (const next of list) {
      if (!current) {
        current = { ...next };
        continue;
      }

      // If overlapping or within merge gap (tab-switch protection)
      if (next.startTime - current.endTime <= SESSION_MERGE_GAP_MS) {
        const mergedEnd = Math.max(current.endTime, next.endTime);
        // Sum non-overlapping elapsed durations so paused/idle gaps aren't counted
        const additionalSeconds =
          next.startTime >= current.endTime
            ? next.duration
            : Math.max(0, Math.round((mergedEnd - current.endTime) / 1000));

        current = {
          ...current,
          endTime: mergedEnd,
          duration: current.duration + additionalSeconds,
          title: next.title || current.title,
        };
      } else {
        merged.push(current);
        current = { ...next };
      }
    }

    if (current) {
      merged.push(current);
    }
  });

  return merged.sort((a, b) => a.startTime - b.startTime);
}

/**
 * Splits sessions that cross local midnight into exact per-day TimelineSessionSegment entries
 * while keeping the original visit startTime/endTime/duration for tooltip inspection.
 */
export function splitVisitsByLocalDay(visits: WebsiteVisit[]): Map<string, TimelineSessionSegment[]> {
  const map = new Map<string, TimelineSessionSegment[]>();

  for (const visit of visits) {
    let cursor = visit.startTime;

    while (cursor < visit.endTime) {
      const cursorDate = new Date(cursor);
      const dayEnd = new Date(
        cursorDate.getFullYear(),
        cursorDate.getMonth(),
        cursorDate.getDate(),
        23,
        59,
        59,
        999
      ).getTime();

      const segEnd = Math.min(visit.endTime, dayEnd + 1); // +1ms hits exact 24:00:00.000 boundary
      const segDuration = Math.max(1, Math.round((segEnd - cursor) / 1000));
      const dateKey = toLocalDateKey(cursor);

      const list = map.get(dateKey) || [];
      list.push({
        ...visit,
        segmentStartTime: cursor,
        segmentEndTime: segEnd,
        segmentDuration: segDuration,
        visitNumber: 0, // assigned after sorting
        continuesFromPrevDay: cursor > visit.startTime,
        continuesPastMidnight: segEnd < visit.endTime,
      });
      map.set(dateKey, list);

      cursor = segEnd;
    }
  }

  // Sort each day's segments chronologically and assign 1-based visit numbers
  map.forEach((segments) => {
    segments.sort((a, b) => a.segmentStartTime - b.segmentStartTime);
    segments.forEach((seg, idx) => {
      seg.visitNumber = idx + 1;
    });
  });

  return map;
}

export interface RangeBounds {
  startMs: number;
  endMs: number;
}

export function getRangeBounds(
  timeframe: ReturnTimeframe,
  year: number,
  month: number,
  focusedDateKey?: string,
  customStart?: string,
  customEnd?: string
): RangeBounds {
  const totalDays = getDaysInMonth(year, month);
  const monthStart = new Date(year, month, 1, 0, 0, 0, 0).getTime();
  const monthEnd = new Date(year, month, totalDays, 23, 59, 59, 999).getTime();

  if (timeframe === 'monthly') {
    return { startMs: monthStart, endMs: monthEnd };
  }

  if (timeframe === 'custom' && customStart && customEnd) {
    const [sy, sm, sd] = customStart.split('-').map(Number);
    const [ey, em, ed] = customEnd.split('-').map(Number);
    if (sy && sm && sd && ey && em && ed) {
      const sMs = new Date(sy, sm - 1, sd, 0, 0, 0, 0).getTime();
      const eMs = new Date(ey, em - 1, ed, 23, 59, 59, 999).getTime();
      return { startMs: Math.min(sMs, eMs), endMs: Math.max(sMs, eMs) };
    }
  }

  // Daily or Weekly anchor around focusedDateKey (or latest day in selected month)
  let anchorDate: Date;
  if (focusedDateKey) {
    const [ay, am, ad] = focusedDateKey.split('-').map(Number);
    anchorDate = new Date(ay, am - 1, ad);
  } else {
    const now = new Date();
    if (now.getFullYear() === year && now.getMonth() === month) {
      anchorDate = new Date(year, month, now.getDate());
    } else {
      anchorDate = new Date(year, month, totalDays);
    }
  }

  if (timeframe === 'daily') {
    const s = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate(), 0, 0, 0, 0).getTime();
    const e = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate(), 23, 59, 59, 999).getTime();
    return { startMs: s, endMs: e };
  }

  // Weekly: 7-day rolling window ending on anchorDate (or clamped cleanly)
  const end = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate(), 23, 59, 59, 999).getTime();
  const start = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate() - 6, 0, 0, 0, 0).getTime();
  return { startMs: start, endMs: end };
}

export function filterSegmentsInBounds(
  visits: WebsiteVisit[],
  bounds: RangeBounds
): TimelineSessionSegment[] {
  const result: TimelineSessionSegment[] = [];
  for (const visit of visits) {
    if (visit.endTime <= bounds.startMs || visit.startTime >= bounds.endMs) {
      continue;
    }
    const clampedStart = Math.max(visit.startTime, bounds.startMs);
    const clampedEnd = Math.min(visit.endTime, bounds.endMs);
    const clampedDur = Math.max(1, Math.round((clampedEnd - clampedStart) / 1000));
    result.push({
      ...visit,
      segmentStartTime: clampedStart,
      segmentEndTime: clampedEnd,
      segmentDuration: clampedDur,
      visitNumber: 1,
    });
  }
  return result;
}

export function getWebsiteOverviewList(
  mergedVisits: WebsiteVisit[],
  bounds: RangeBounds,
  categoryFilter: 'all' | ProductivityCategory | string,
  customCategories: Record<string, string>,
  searchQuery: string,
  sortBy: ReturnSortOption,
  trackedWebsites: WebsiteActivity[] = []
): WebsiteOverviewRow[] {
  const segments = filterSegmentsInBounds(mergedVisits, bounds);

  const rowsMap = new Map<
    string,
    {
      domain: string;
      name: string;
      category: ProductivityCategory;
      totalTime: number;
      visitIds: Set<string>;
      activeDays: Set<string>;
      lastVisited: number | null;
    }
  >();

  for (const site of trackedWebsites) {
    if (site.excluded) continue;
    const cleanDomain = site.domain.toLowerCase();
    rowsMap.set(cleanDomain, {
      domain: cleanDomain,
      name: getSiteDisplayName(cleanDomain),
      category: site.category,
      totalTime: 0,
      visitIds: new Set(),
      activeDays: new Set(),
      lastVisited: null,
    });
  }

  for (const seg of segments) {
    let row = rowsMap.get(seg.domain);
    if (!row) {
      row = {
        domain: seg.domain,
        name: getSiteDisplayName(seg.domain),
        category: seg.category,
        totalTime: 0,
        visitIds: new Set(),
        activeDays: new Set(),
        lastVisited: null,
      };
      rowsMap.set(seg.domain, row);
    }

    row.totalTime += seg.segmentDuration;
    row.visitIds.add(seg.id);
    row.activeDays.add(toLocalDateKey(seg.segmentStartTime));
    if (!row.lastVisited || seg.segmentEndTime > row.lastVisited) {
      row.lastVisited = seg.segmentEndTime;
    }
  }

  let list: WebsiteOverviewRow[] = Array.from(rowsMap.values()).map((r) => {
    const visitCount = r.visitIds.size;
    return {
      domain: r.domain,
      name: r.name,
      category: r.category,
      totalTime: r.totalTime,
      visitCount,
      averageVisitDuration: visitCount > 0 ? Math.round(r.totalTime / visitCount) : 0,
      activeDays: r.activeDays.size,
      lastVisited: r.lastVisited,
    };
  });

  if (categoryFilter !== 'all') {
    if (
      categoryFilter === 'productive' ||
      categoryFilter === 'neutral' ||
      categoryFilter === 'distracting'
    ) {
      list = list.filter((item) => item.category === categoryFilter);
    } else {
      // Custom category tag filter
      list = list.filter((item) => customCategories[item.domain] === categoryFilter);
    }
  }

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    list = list.filter(
      (item) =>
        item.domain.toLowerCase().includes(q) || item.name.toLowerCase().includes(q)
    );
  }

  list.sort((a, b) => {
    switch (sortBy) {
      case 'visits':
        return b.visitCount - a.visitCount || b.totalTime - a.totalTime;
      case 'avgDuration':
        return b.averageVisitDuration - a.averageVisitDuration || b.totalTime - a.totalTime;
      case 'recent':
        return (b.lastVisited || 0) - (a.lastVisited || 0);
      case 'name':
        return a.name.localeCompare(b.name);
      case 'time':
      default:
        return b.totalTime - a.totalTime || b.visitCount - a.visitCount;
    }
  });

  return list;
}

export function getWebsiteMonthlyDailyStats(
  mergedVisits: WebsiteVisit[],
  domain: string,
  year: number,
  month: number
): WebsiteDailyStats[] {
  const domainVisits = mergedVisits.filter(
    (v) => v.domain.toLowerCase() === domain.toLowerCase()
  );
  const byDay = splitVisitsByLocalDay(domainVisits);
  const totalDays = getDaysInMonth(year, month);
  const dailyList: WebsiteDailyStats[] = [];

  for (let day = 1; day <= totalDays; day++) {
    const dateObj = new Date(year, month, day);
    const dateKey = toLocalDateKey(dateObj.getTime());
    const dow = dateObj.getDay();
    const sessions = byDay.get(dateKey) || [];

    // Ensure daily total matches the exact sum of underlying session segments
    const totalTime = sessions.reduce((acc, s) => acc + s.segmentDuration, 0);
    const visitCount = sessions.length;

    dailyList.push({
      domain,
      date: dateKey,
      dayNumber: day,
      dayLabel: dateObj.toLocaleDateString('en-US', { month: 'short', day: '2-digit' }),
      weekdayLabel: dateObj.toLocaleDateString('en-US', { weekday: 'short' }),
      isWeekend: dow === 0 || dow === 6,
      totalTime,
      visitCount,
      averageVisitDuration: visitCount > 0 ? Math.round(totalTime / visitCount) : 0,
      firstVisitTime: sessions.length > 0 ? sessions[0].segmentStartTime : null,
      lastVisitTime:
        sessions.length > 0 ? sessions[sessions.length - 1].segmentEndTime : null,
      sessions,
    });
  }

  return dailyList;
}

export function getWebsiteMonthlyStats(
  mergedVisits: WebsiteVisit[],
  domain: string,
  year: number,
  month: number,
  rangeBounds?: RangeBounds,
  trackedWebsites: WebsiteActivity[] = []
): WebsiteMonthlyStats {
  const siteMeta = trackedWebsites.find(
    (s) => s.domain.toLowerCase() === domain.toLowerCase()
  );
  const domainVisits = mergedVisits.filter(
    (v) => v.domain.toLowerCase() === domain.toLowerCase()
  );

  const bounds = rangeBounds || getRangeBounds('monthly', year, month);
  const currentSegments = filterSegmentsInBounds(domainVisits, bounds);

  // Previous month bounds for comparison
  const prevDate = new Date(year, month - 1, 1);
  const prevBounds = getRangeBounds('monthly', prevDate.getFullYear(), prevDate.getMonth());
  const prevSegments = filterSegmentsInBounds(domainVisits, prevBounds);

  const totalTime = currentSegments.reduce((acc, s) => acc + s.segmentDuration, 0);

  // Unique visit IDs in current bounds
  const uniqueVisitsMap = new Map<string, number>();
  const activeDayKeys = new Set<string>();
  const hourCounts = new Array<number>(24).fill(0);

  let firstVisit: number | null = null;
  let lastVisited: number | null = null;

  for (const seg of currentSegments) {
    uniqueVisitsMap.set(seg.id, (uniqueVisitsMap.get(seg.id) || 0) + seg.segmentDuration);
    activeDayKeys.add(toLocalDateKey(seg.segmentStartTime));

    const startHour = new Date(seg.segmentStartTime).getHours();
    hourCounts[startHour] += 1;

    if (firstVisit === null || seg.segmentStartTime < firstVisit) {
      firstVisit = seg.segmentStartTime;
    }
    if (lastVisited === null || seg.segmentEndTime > lastVisited) {
      lastVisited = seg.segmentEndTime;
    }
  }

  const visitDurations = Array.from(uniqueVisitsMap.values());
  const visitCount = visitDurations.length;
  const averageVisitDuration = visitCount > 0 ? Math.round(totalTime / visitCount) : 0;
  const longestVisit = visitDurations.length > 0 ? Math.max(...visitDurations) : 0;
  const shortestVisit = visitDurations.length > 0 ? Math.min(...visitDurations) : 0;

  // Return frequency: number of times user returned after initial visit
  const orderedCurrent = [...currentSegments].sort(
    (a, b) => a.segmentStartTime - b.segmentStartTime
  );
  const returnCount = Math.max(0, visitCount - 1);

  let gapSum = 0;
  let gapCount = 0;
  for (let i = 1; i < orderedCurrent.length; i++) {
    const gap = orderedCurrent[i].segmentStartTime - orderedCurrent[i - 1].segmentEndTime;
    if (gap > 0) {
      gapSum += gap;
      gapCount += 1;
    }
  }
  const avgTimeBetweenVisits = gapCount > 0 ? Math.round(gapSum / gapCount / 1000) : 0;

  let mostFrequentHour: number | null = null;
  let maxHourHits = 0;
  hourCounts.forEach((hits, hr) => {
    if (hits > maxHourHits) {
      maxHourHits = hits;
      mostFrequentHour = hr;
    }
  });

  const weeksInBounds = Math.max(1, (bounds.endMs - bounds.startMs) / (7 * 24 * 3600 * 1000));
  const avgVisitsPerWeek = Number((visitCount / weeksInBounds).toFixed(1));

  // Previous month totals
  const prevTotalTime = prevSegments.reduce((acc, s) => acc + s.segmentDuration, 0);
  const prevVisitIds = new Set(prevSegments.map((s) => s.id));
  const prevDays = new Set(prevSegments.map((s) => toLocalDateKey(s.segmentStartTime)));

  return {
    domain,
    name: getSiteDisplayName(domain),
    category: siteMeta?.category || currentSegments[0]?.category || 'neutral',
    totalTime,
    visitCount,
    averageVisitDuration,
    activeDays: activeDayKeys.size,
    longestVisit,
    shortestVisit,
    firstVisit,
    lastVisited,
    returnCount,
    avgTimeBetweenVisits,
    mostFrequentHour,
    avgVisitsPerWeek,
    prevMonthTotalTime: prevTotalTime,
    prevMonthVisitCount: prevVisitIds.size,
    prevMonthActiveDays: prevDays.size,
  };
}

export interface MonthlyChartBundle {
  dailySeries: {
    dayLabel: string;
    date: string;
    minutes: number;
    visits: number;
    avgMinutes: number;
  }[];
  weeklyComparison: {
    weekLabel: string;
    minutes: number;
    visits: number;
  }[];
  mostActiveDay: WebsiteDailyStats | null;
  mostActiveHourLabel: string;
  longestSession: TimelineSessionSegment | null;
}

export function getMonthlyUsageStatistics(dailyStats: WebsiteDailyStats[]): MonthlyChartBundle {
  const dailySeries = dailyStats.map((d) => ({
    dayLabel: String(d.dayNumber),
    date: d.dayLabel,
    minutes: Math.round(d.totalTime / 60),
    visits: d.visitCount,
    avgMinutes: Math.round(d.averageVisitDuration / 60),
  }));

  // Group into Weeks 1..5
  const weeklyMap = new Map<number, { minutes: number; visits: number }>();
  for (const d of dailyStats) {
    const weekIdx = Math.ceil(d.dayNumber / 7);
    const existing = weeklyMap.get(weekIdx) || { minutes: 0, visits: 0 };
    existing.minutes += Math.round(d.totalTime / 60);
    existing.visits += d.visitCount;
    weeklyMap.set(weekIdx, existing);
  }

  const weeklyComparison = Array.from(weeklyMap.entries()).map(([weekIdx, vals]) => ({
    weekLabel: `Week ${weekIdx}`,
    minutes: vals.minutes,
    visits: vals.visits,
  }));

  let mostActiveDay: WebsiteDailyStats | null = null;
  const hourDurations = new Array<number>(24).fill(0);
  let longestSession: TimelineSessionSegment | null = null;

  for (const d of dailyStats) {
    if (d.totalTime > 0 && (!mostActiveDay || d.totalTime > mostActiveDay.totalTime)) {
      mostActiveDay = d;
    }
    for (const seg of d.sessions) {
      const hr = new Date(seg.segmentStartTime).getHours();
      hourDurations[hr] += seg.segmentDuration;
      if (!longestSession || seg.duration > longestSession.duration) {
        longestSession = seg;
      }
    }
  }

  let peakHour = -1;
  let peakSecs = 0;
  hourDurations.forEach((secs, hr) => {
    if (secs > peakSecs) {
      peakSecs = secs;
      peakHour = hr;
    }
  });

  const mostActiveHourLabel =
    peakHour >= 0 ? `${formatHourLabel(peakHour)} – ${formatHourLabel((peakHour + 1) % 24)}` : 'No activity';

  return {
    dailySeries,
    weeklyComparison,
    mostActiveDay,
    mostActiveHourLabel,
    longestSession,
  };
}

export function getMultiWebsiteComparison(
  mergedVisits: WebsiteVisit[],
  domains: string[],
  year: number,
  month: number,
  rangeBounds?: RangeBounds,
  trackedWebsites: WebsiteActivity[] = []
): WebsiteComparisonRow[] {
  return domains.map((domain) => {
    const stats = getWebsiteMonthlyStats(
      mergedVisits,
      domain,
      year,
      month,
      rangeBounds,
      trackedWebsites
    );
    const deltaPercent =
      stats.prevMonthTotalTime > 0
        ? Math.round(
            ((stats.totalTime - stats.prevMonthTotalTime) / stats.prevMonthTotalTime) * 100
          )
        : stats.totalTime > 0
        ? 100
        : null;

    return {
      domain: stats.domain,
      name: stats.name,
      category: stats.category,
      totalTime: stats.totalTime,
      visitCount: stats.visitCount,
      averageVisitDuration: stats.averageVisitDuration,
      activeDays: stats.activeDays,
      prevMonthTotalTime: stats.prevMonthTotalTime,
      deltaPercent,
    };
  });
}
