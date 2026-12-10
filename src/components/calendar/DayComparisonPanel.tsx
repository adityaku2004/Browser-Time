import React, { useMemo, useState } from 'react';
import {
  DailyBrowsingSummary,
  WebsiteVisit,
} from '../../types';
import { formatDuration, getDomainFavicon } from '../../utils/formatters';
import {
  formatDateLong,
  getDailyBrowsingSummary,
  getHourlyActivityForDate,
  getWebsitesVisitedOnDate,
} from '../../services/calendarReplayService';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowLeftRight, CalendarDays } from 'lucide-react';

interface DayComparisonPanelProps {
  availableDates: string[];
  defaultDateA: string;
  defaultDateB: string;
  visits: WebsiteVisit[];
  customCategories: Record<string, string>;
  daySummaries: Map<string, DailyBrowsingSummary>;
}

export const DayComparisonPanel: React.FC<DayComparisonPanelProps> = ({
  availableDates,
  defaultDateA,
  defaultDateB,
  visits,
  customCategories,
  daySummaries,
}) => {
  const [dateA, setDateA] = useState<string>(defaultDateA);
  const [dateB, setDateB] = useState<string>(defaultDateB);

  const summaryA = useMemo(() => {
    return (
      daySummaries.get(dateA) ||
      getDailyBrowsingSummary(dateA, visits, customCategories)
    );
  }, [daySummaries, dateA, visits, customCategories]);

  const summaryB = useMemo(() => {
    return (
      daySummaries.get(dateB) ||
      getDailyBrowsingSummary(dateB, visits, customCategories)
    );
  }, [daySummaries, dateB, visits, customCategories]);

  const topSitesA = useMemo(
    () => getWebsitesVisitedOnDate(dateA, visits, customCategories, 'time', summaryA.sessions).slice(0, 5),
    [dateA, visits, customCategories, summaryA.sessions]
  );

  const topSitesB = useMemo(
    () => getWebsitesVisitedOnDate(dateB, visits, customCategories, 'time', summaryB.sessions).slice(0, 5),
    [dateB, visits, customCategories, summaryB.sessions]
  );

  const hourlyComparisonData = useMemo(() => {
    const hA = getHourlyActivityForDate(summaryA.sessions);
    const hB = getHourlyActivityForDate(summaryB.sessions);
    return hA.map((row, idx) => ({
      hourLabel: `${row.hour}:00`,
      dayAMin: row.totalMin,
      dayBMin: hB[idx]?.totalMin || 0,
    }));
  }, [summaryA.sessions, summaryB.sessions]);

  const metrics: {
    label: string;
    valA: string;
    valB: string;
    rawA: number;
    rawB: number;
  }[] = [
    {
      label: 'Total Browsing Time',
      valA: formatDuration(summaryA.totalActiveTime),
      valB: formatDuration(summaryB.totalActiveTime),
      rawA: summaryA.totalActiveTime,
      rawB: summaryB.totalActiveTime,
    },
    {
      label: 'Productive Time',
      valA: formatDuration(summaryA.productiveTime),
      valB: formatDuration(summaryB.productiveTime),
      rawA: summaryA.productiveTime,
      rawB: summaryB.productiveTime,
    },
    {
      label: 'Distracting Time',
      valA: formatDuration(summaryA.distractingTime),
      valB: formatDuration(summaryB.distractingTime),
      rawA: summaryA.distractingTime,
      rawB: summaryB.distractingTime,
    },
    {
      label: 'Total Visits',
      valA: `${summaryA.totalVisits}`,
      valB: `${summaryB.totalVisits}`,
      rawA: summaryA.totalVisits,
      rawB: summaryB.totalVisits,
    },
    {
      label: 'Context Switches',
      valA: `${summaryA.contextSwitches}`,
      valB: `${summaryB.contextSwitches}`,
      rawA: summaryA.contextSwitches,
      rawB: summaryB.contextSwitches,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header & Date Pickers */}
      <div className="rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-5 shadow-lg shadow-black/20">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-400">
              <ArrowLeftRight className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Compare Different Days</h3>
              <p className="text-xs text-slate-400">
                Compare browsing volume, focus ratios, top websites, and hourly rhythm across any two dates.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-slate-300 bg-slate-950/70 border border-slate-800 px-3 py-2 rounded-xl">
              <span className="w-2.5 h-2.5 rounded-full bg-[#4EECD3]" />
              <span className="font-semibold">Day A:</span>
              <select
                value={dateA}
                onChange={(e) => setDateA(e.target.value)}
                className="bg-transparent text-white font-mono text-xs focus:outline-hidden cursor-pointer"
              >
                {availableDates.map((d) => (
                  <option key={d} value={d} className="bg-slate-900">
                    {d}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 text-xs text-slate-300 bg-slate-950/70 border border-slate-800 px-3 py-2 rounded-xl">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
              <span className="font-semibold">Day B:</span>
              <select
                value={dateB}
                onChange={(e) => setDateB(e.target.value)}
                className="bg-transparent text-white font-mono text-xs focus:outline-hidden cursor-pointer"
              >
                {availableDates.map((d) => (
                  <option key={d} value={d} className="bg-slate-900">
                    {d}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Comparison Metric Table */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-5">
          {metrics.map((m) => {
            const diff = m.rawA - m.rawB;
            return (
              <div
                key={m.label}
                className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-3.5 space-y-2"
              >
                <div className="text-[11px] font-semibold text-slate-400">{m.label}</div>
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[10px] text-[#4EECD3] font-mono">Day A</div>
                    <div className="text-sm font-extrabold font-mono text-white">{m.valA}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-sky-400 font-mono">Day B</div>
                    <div className="text-sm font-extrabold font-mono text-slate-200">{m.valB}</div>
                  </div>
                </div>
                <div className="text-[10px] font-mono text-slate-400 pt-1 border-t border-slate-800/70">
                  {diff === 0
                    ? 'Equal'
                    : m.label.includes('Time')
                    ? `Δ ${diff > 0 ? '+' : '-'}${formatDuration(Math.abs(diff))}`
                    : `Δ ${diff > 0 ? '+' : ''}${diff}`}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Overlaid Hourly Activity Chart */}
      <div className="rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-5 shadow-lg shadow-black/20">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-[#4EECD3]" />
            <h4 className="text-sm font-bold text-white">
              Overlaid Hourly Activity ({formatDateLong(dateA)} vs {formatDateLong(dateB)})
            </h4>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={hourlyComparisonData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
              <XAxis
                dataKey="hourLabel"
                stroke="var(--chart-axis)"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                interval={2}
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
              <Line
                type="monotone"
                dataKey="dayAMin"
                name={`Day A (${dateA})`}
                stroke="#4EECD3"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="dayBMin"
                name={`Day B (${dateB})`}
                stroke="#38BDF8"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Websites Side-by-Side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[
          { label: `Top Websites · Day A (${dateA})`, list: topSitesA, accent: 'text-[#4EECD3]' },
          { label: `Top Websites · Day B (${dateB})`, list: topSitesB, accent: 'text-sky-400' },
        ].map((col) => (
          <div
            key={col.label}
            className="rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-5"
          >
            <h4 className={`text-xs font-bold uppercase tracking-wider mb-3 ${col.accent}`}>
              {col.label}
            </h4>
            {col.list.length === 0 ? (
              <div className="text-xs text-slate-500 py-4">No visits recorded on this date.</div>
            ) : (
              <div className="space-y-2">
                {col.list.map((w) => (
                  <div
                    key={w.domain}
                    className="flex items-center justify-between gap-2 rounded-xl bg-slate-950/60 border border-slate-800/70 px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <img
                        src={getDomainFavicon(w.domain)}
                        alt={w.websiteName}
                        className="w-4 h-4 rounded-xs shrink-0"
                      />
                      <span className="font-semibold text-white truncate">{w.websiteName}</span>
                    </div>
                    <div className="font-mono text-slate-300 shrink-0">
                      <strong className="text-white">{formatDuration(w.totalTime)}</strong> · {w.visitCount}v
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
