import React, { useMemo, useState } from 'react';
import {
  DailyBrowsingSummary,
  MonthlyBrowsingPatterns,
  WebsiteActivity,
} from '../../types';
import { formatDuration, getDomainFavicon } from '../../utils/formatters';
import {
  formatDateLong,
  formatTimeShort,
  getAvailableWebsitesInMonth,
  getWebsiteActivityAcrossMonth,
} from '../../services/calendarReplayService';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  BarChart3,
  Clock,
  Flame,
  Globe,
  TrendingDown,
  TrendingUp,
  Zap,
} from 'lucide-react';

interface MonthlyPatternsAndSiteTrackerProps {
  year: number;
  month: number;
  daySummaries: Map<string, DailyBrowsingSummary>;
  patterns: MonthlyBrowsingPatterns;
  trackedWebsites: WebsiteActivity[];
  highlightedDomain: string;
  onSelectHighlightedDomain: (domain: string) => void;
  onOpenDateTimeline: (dateKey: string) => void;
}

export const MonthlyPatternsAndSiteTracker: React.FC<MonthlyPatternsAndSiteTrackerProps> = ({
  year,
  month,
  daySummaries,
  patterns,
  trackedWebsites,
  highlightedDomain,
  onSelectHighlightedDomain,
  onOpenDateTimeline,
}) => {
  const availableSites = useMemo(
    () => getAvailableWebsitesInMonth(daySummaries, trackedWebsites),
    [daySummaries, trackedWebsites]
  );

  const [selectedSite, setSelectedSite] = useState<string>(
    () => highlightedDomain || availableSites[0]?.domain || ''
  );

  const activeSiteDomain = useMemo(() => {
    if (highlightedDomain) return highlightedDomain;
    if (selectedSite && availableSites.some((s) => s.domain === selectedSite)) {
      return selectedSite;
    }
    return availableSites[0]?.domain || '';
  }, [highlightedDomain, selectedSite, availableSites]);

  const siteMonthly = useMemo(() => {
    if (!activeSiteDomain) return null;
    return getWebsiteActivityAcrossMonth(activeSiteDomain, year, month, daySummaries);
  }, [activeSiteDomain, year, month, daySummaries]);

  const monthlyBarData = useMemo(() => {
    const entries: DailyBrowsingSummary[] = Array.from(daySummaries.values());
    return entries.map((d) => ({
      day: String(d.dayNumber),
      date: d.date,
      productiveMin: Math.round(d.productiveTime / 60),
      neutralMin: Math.round(d.neutralTime / 60),
      distractingMin: Math.round(d.distractingTime / 60),
    }));
  }, [daySummaries]);

  return (
    <div className="space-y-6">
      {/* 1. Monthly Browsing Patterns */}
      <div className="rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-5 shadow-lg shadow-black/20 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#4EECD3]/15 border border-[#4EECD3]/30 text-[#4EECD3]">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Monthly Browsing Patterns</h3>
              <p className="text-xs text-slate-400">
                Key behavioral peaks, focus records, and daily category volume across the month.
              </p>
            </div>
          </div>
          <div className="text-xs font-mono text-slate-300 bg-slate-950/70 border border-slate-800 px-3 py-1.5 rounded-xl">
            {patterns.activeDaysCount} active days · Total{' '}
            <strong className="text-white">{formatDuration(patterns.totalActiveTime)}</strong>
          </div>
        </div>

        {/* Highlight Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            disabled={!patterns.mostActiveDay}
            onClick={() => patterns.mostActiveDay && onOpenDateTimeline(patterns.mostActiveDay.date)}
            className="text-left rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-sky-500/50 p-3.5 transition-colors cursor-pointer"
          >
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-sky-400" />
              <span>Most Active Day</span>
            </div>
            <div className="text-sm font-extrabold font-mono text-white mt-1.5">
              {patterns.mostActiveDay ? formatDateLong(patterns.mostActiveDay.date) : '—'}
            </div>
            <div className="text-xs font-mono text-sky-400 mt-0.5">
              {patterns.mostActiveDay
                ? `${formatDuration(patterns.mostActiveDay.totalActiveTime)} · ${patterns.mostActiveDay.totalVisits} visits`
                : 'No data'}
            </div>
          </button>

          <button
            type="button"
            disabled={!patterns.leastActiveDay}
            onClick={() => patterns.leastActiveDay && onOpenDateTimeline(patterns.leastActiveDay.date)}
            className="text-left rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-600 p-3.5 transition-colors cursor-pointer"
          >
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <TrendingDown className="w-3.5 h-3.5 text-slate-400" />
              <span>Least Active Day</span>
            </div>
            <div className="text-sm font-extrabold font-mono text-white mt-1.5">
              {patterns.leastActiveDay ? formatDateLong(patterns.leastActiveDay.date) : '—'}
            </div>
            <div className="text-xs font-mono text-slate-400 mt-0.5">
              {patterns.leastActiveDay
                ? `${formatDuration(patterns.leastActiveDay.totalActiveTime)} logged`
                : 'No data'}
            </div>
          </button>

          <button
            type="button"
            disabled={!patterns.mostProductiveDay}
            onClick={() =>
              patterns.mostProductiveDay && onOpenDateTimeline(patterns.mostProductiveDay.date)
            }
            className="text-left rounded-xl bg-emerald-500/5 border border-emerald-500/25 hover:border-emerald-400/60 p-3.5 transition-colors cursor-pointer"
          >
            <div className="text-[11px] text-emerald-400 flex items-center gap-1.5 font-semibold">
              <Zap className="w-3.5 h-3.5" />
              <span>Most Productive Day</span>
            </div>
            <div className="text-sm font-extrabold font-mono text-white mt-1.5">
              {patterns.mostProductiveDay ? formatDateLong(patterns.mostProductiveDay.date) : '—'}
            </div>
            <div className="text-xs font-mono text-emerald-400 mt-0.5">
              {patterns.mostProductiveDay
                ? `${formatDuration(patterns.mostProductiveDay.productiveTime)} productive`
                : 'No data'}
            </div>
          </button>

          <button
            type="button"
            disabled={!patterns.mostDistractingDay}
            onClick={() =>
              patterns.mostDistractingDay && onOpenDateTimeline(patterns.mostDistractingDay.date)
            }
            className="text-left rounded-xl bg-rose-500/5 border border-rose-500/25 hover:border-rose-400/60 p-3.5 transition-colors cursor-pointer"
          >
            <div className="text-[11px] text-rose-400 flex items-center gap-1.5 font-semibold">
              <Flame className="w-3.5 h-3.5" />
              <span>Most Distracting Day</span>
            </div>
            <div className="text-sm font-extrabold font-mono text-white mt-1.5">
              {patterns.mostDistractingDay ? formatDateLong(patterns.mostDistractingDay.date) : '—'}
            </div>
            <div className="text-xs font-mono text-rose-400 mt-0.5">
              {patterns.mostDistractingDay
                ? `${formatDuration(patterns.mostDistractingDay.distractingTime)} distracting`
                : 'None recorded'}
            </div>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-3.5">
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#4EECD3]" />
              <span>Most Visited Website</span>
            </div>
            <div className="text-sm font-bold text-white mt-1.5">
              {patterns.mostVisitedWebsite ? patterns.mostVisitedWebsite.websiteName : '—'}
            </div>
            <div className="text-xs font-mono text-slate-400 mt-0.5">
              {patterns.mostVisitedWebsite
                ? `${patterns.mostVisitedWebsite.visits} visits · ${formatDuration(
                    patterns.mostVisitedWebsite.totalTime
                  )}`
                : 'No visits'}
            </div>
          </div>

          <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-3.5">
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>Longest Browsing Session</span>
            </div>
            <div className="text-sm font-bold text-white mt-1.5 truncate">
              {patterns.longestSession
                ? `${formatDuration(patterns.longestSession.duration)} · ${
                    patterns.longestSession.websiteName
                  }`
                : '—'}
            </div>
            <div className="text-xs font-mono text-slate-400 mt-0.5 truncate">
              {patterns.longestSession ? patterns.longestSession.pageTitle : 'No sessions'}
            </div>
          </div>

          <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-3.5">
            <div className="text-[11px] text-slate-400">Average Daily Browsing Time</div>
            <div className="text-lg font-extrabold font-mono text-[#4EECD3] mt-1">
              {formatDuration(patterns.averageDailyTime)}
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              Averaged across {patterns.activeDaysCount} active days
            </div>
          </div>
        </div>

        {/* Monthly Daily Stacked Bar Chart */}
        <div className="h-60 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyBarData} margin={{ top: 6, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
              <XAxis
                dataKey="day"
                stroke="var(--chart-axis)"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
              />
              <YAxis
                stroke="var(--chart-axis)"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                unit="m"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--chart-tooltip-bg)',
                  borderColor: 'var(--chart-tooltip-border)',
                  borderRadius: '12px',
                  color: 'var(--chart-tooltip-text)',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="productiveMin" name="Productive (m)" stackId="a" fill="#10b981" />
              <Bar dataKey="neutralMin" name="Neutral (m)" stackId="a" fill="#38bdf8" />
              <Bar
                dataKey="distractingMin"
                name="Distracting (m)"
                stackId="a"
                fill="#f43f5e"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Website Activity Across the Month */}
      <div className="rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-5 shadow-lg shadow-black/20 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-400">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Website Activity Across the Month</h3>
              <p className="text-xs text-slate-400">
                Select a website to inspect every day visited this month; click any date row to open its daily timeline.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={activeSiteDomain}
              onChange={(e) => {
                setSelectedSite(e.target.value);
                onSelectHighlightedDomain(e.target.value);
              }}
              aria-label="Select website across the month"
              className="px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-semibold text-white focus:outline-hidden focus:border-sky-400 cursor-pointer"
            >
              {availableSites.map((s) => (
                <option key={s.domain} value={s.domain} className="bg-slate-900">
                  {s.websiteName} ({s.domain})
                </option>
              ))}
            </select>
            {highlightedDomain && (
              <button
                type="button"
                onClick={() => onSelectHighlightedDomain('')}
                className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-semibold cursor-pointer"
              >
                Clear Highlight
              </button>
            )}
          </div>
        </div>

        {siteMonthly && (
          <>
            {/* Site Summary Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-3 flex items-center gap-2.5">
                <img
                  src={getDomainFavicon(siteMonthly.domain)}
                  alt={siteMonthly.websiteName}
                  className="w-6 h-6 rounded"
                />
                <div className="min-w-0">
                  <div className="text-[10px] text-slate-400">Monthly Total</div>
                  <div className="text-sm font-extrabold font-mono text-white">
                    {formatDuration(siteMonthly.monthlyTotalTime)}
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-3">
                <div className="text-[10px] text-slate-400">Days Visited</div>
                <div className="text-sm font-extrabold font-mono text-[#4EECD3]">
                  {siteMonthly.activeDays} days
                </div>
              </div>

              <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-3">
                <div className="text-[10px] text-slate-400">Monthly Visits</div>
                <div className="text-sm font-extrabold font-mono text-white">
                  {siteMonthly.monthlyVisits}
                </div>
              </div>

              <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-3">
                <div className="text-[10px] text-slate-400">Longest Daily Usage</div>
                <div className="text-sm font-extrabold font-mono text-white truncate">
                  {siteMonthly.longestDailyUsage
                    ? `${formatDuration(siteMonthly.longestDailyUsage.totalTime)} (Day ${
                        siteMonthly.longestDailyUsage.dayNumber
                      })`
                    : '—'}
                </div>
              </div>
            </div>

            {/* Active Days List for Website */}
            <div className="overflow-x-auto max-h-72 overflow-y-auto rounded-xl border border-slate-800/80">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-slate-950/80 text-slate-400 font-semibold sticky top-0">
                  <tr>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3 text-right">Daily Total</th>
                    <th className="py-2.5 px-3 text-right">Visits</th>
                    <th className="py-2.5 px-3 text-right">First Visit</th>
                    <th className="py-2.5 px-3 text-right">Last Visit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {siteMonthly.days
                    .filter((d) => d.totalTime > 0)
                    .map((row) => (
                      <tr
                        key={row.date}
                        onClick={() => onOpenDateTimeline(row.date)}
                        className="hover:bg-slate-800/40 transition-colors cursor-pointer"
                      >
                        <td className="py-2.5 px-3 font-semibold text-white">
                          {formatDateLong(row.date)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-[#4EECD3]">
                          {formatDuration(row.totalTime)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-slate-200">
                          {row.visitCount}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-slate-400">
                          {row.firstVisitTime ? formatTimeShort(row.firstVisitTime) : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-slate-400">
                          {row.lastVisitTime ? formatTimeShort(row.lastVisitTime) : '—'}
                        </td>
                      </tr>
                    ))}
                  {siteMonthly.activeDays === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500">
                        No visits to {siteMonthly.websiteName} in this month.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
