import React, { useMemo, useState } from 'react';
import {
  CalendarHeatmapMetric,
  DailyBrowsingSummary,
} from '../../types';
import { formatDuration } from '../../utils/formatters';
import { getDaysInMonth, toLocalDateKey } from '../../services/websiteReturnService';
import { formatDateLong, formatTimeShort } from '../../services/calendarReplayService';
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';

interface CalendarHeatmapViewProps {
  year: number;
  month: number;
  daySummaries: Map<string, DailyBrowsingSummary>;
  selectedDateKey: string;
  todayDateKey: string;
  onSelectDate: (dateKey: string) => void;
  onPrevMonth?: () => void;
  onNextMonth?: () => void;
  onToday?: () => void;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const METRIC_OPTIONS: { id: CalendarHeatmapMetric; label: string }[] = [
  { id: 'totalTime', label: 'Total browsing time' },
  { id: 'productiveTime', label: 'Productive time' },
  { id: 'distractingTime', label: 'Distraction time' },
  { id: 'visits', label: 'Number of visits' },
  { id: 'websites', label: 'Websites visited' },
];

function getMetricValue(summary: DailyBrowsingSummary | null, metric: CalendarHeatmapMetric): number {
  if (!summary) return 0;
  switch (metric) {
    case 'productiveTime':
      return summary.productiveTime;
    case 'distractingTime':
      return summary.distractingTime;
    case 'visits':
      return summary.totalVisits;
    case 'websites':
      return summary.websitesVisited;
    case 'totalTime':
    default:
      return summary.totalActiveTime;
  }
}

function formatMetricValue(val: number, metric: CalendarHeatmapMetric): string {
  if (metric === 'visits') return `${val} visits`;
  if (metric === 'websites') return `${val} sites`;
  return formatDuration(val);
}

function getHeatColorClass(
  ratio: number,
  metric: CalendarHeatmapMetric,
  isSelected: boolean
): string {
  const ring = isSelected ? 'ring-2 ring-sky-400 ring-offset-2 ring-offset-slate-950' : '';

  if (ratio <= 0) {
    return `bg-slate-950/70 border-slate-800/70 text-slate-500 ${ring}`;
  }

  if (metric === 'distractingTime') {
    if (ratio < 0.25) return `bg-rose-950/70 border-rose-800/50 text-rose-200 ${ring}`;
    if (ratio < 0.5) return `bg-rose-800/60 border-rose-600/60 text-rose-100 ${ring}`;
    if (ratio < 0.75) return `bg-rose-600/70 border-rose-500/70 text-white ${ring}`;
    return `bg-rose-500 border-rose-400 text-white ${ring}`;
  }

  if (metric === 'totalTime' || metric === 'websites' || metric === 'visits') {
    if (ratio < 0.25) return `bg-sky-950/80 border-sky-800/60 text-sky-200 ${ring}`;
    if (ratio < 0.5) return `bg-sky-800/80 border-sky-600/60 text-sky-100 ${ring}`;
    if (ratio < 0.75) return `bg-emerald-400/45 border-emerald-400/60 text-emerald-100 ${ring}`;
    return `bg-emerald-400/75 border-emerald-300 text-emerald-950 font-bold ${ring}`;
  }

  // Productive time: emerald ramp
  if (ratio < 0.25) return `bg-emerald-300/25 border-emerald-500/30 text-emerald-200 ${ring}`;
  if (ratio < 0.5) return `bg-emerald-400/45 border-emerald-400/50 text-emerald-100 ${ring}`;
  if (ratio < 0.75) return `bg-emerald-400/75 border-emerald-300/70 text-emerald-950 font-bold ${ring}`;
  return `bg-emerald-500 border-emerald-300 text-emerald-950 font-extrabold ${ring}`;
}

export const CalendarHeatmapView: React.FC<CalendarHeatmapViewProps> = ({
  year,
  month,
  daySummaries,
  selectedDateKey,
  todayDateKey,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
  onToday,
}) => {
  const [metric, setMetric] = useState<CalendarHeatmapMetric>('totalTime');
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const monthTitle = useMemo(
    () =>
      new Date(year, month, 1).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      }),
    [year, month]
  );

  const cells = useMemo(() => {
    const totalDays = getDaysInMonth(year, month);
    const firstDay = new Date(year, month, 1);
    const leadingEmpty = (firstDay.getDay() + 6) % 7;
    const totalSlots = Math.ceil((leadingEmpty + totalDays) / 7) * 7;

    const list: {
      dateKey: string;
      dayNumber: number;
      inMonth: boolean;
      summary: DailyBrowsingSummary | null;
      value: number;
    }[] = [];

    for (let i = 0; i < totalSlots; i++) {
      const dayOffset = i - leadingEmpty + 1;
      const d = new Date(year, month, dayOffset);
      const key = toLocalDateKey(d.getTime());
      const inMonth = dayOffset >= 1 && dayOffset <= totalDays;
      const summary = inMonth ? daySummaries.get(key) || null : null;
      list.push({
        dateKey: key,
        dayNumber: d.getDate(),
        inMonth,
        summary,
        value: getMetricValue(summary, metric),
      });
    }

    return list;
  }, [year, month, daySummaries, metric]);

  const maxMetricValue = useMemo(
    () => Math.max(...cells.filter((c) => c.inMonth).map((c) => c.value), 1),
    [cells]
  );

  const hoveredSummary = hoveredKey ? daySummaries.get(hoveredKey) || null : null;

  return (
    <div className="rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-5 shadow-lg shadow-black/20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              Calendar Heatmap — {monthTitle}
            </h3>
            <p className="text-xs text-slate-400">
              Visualize daily intensity across the month by browsing duration or frequency.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(onPrevMonth || onNextMonth || onToday) && (
            <div className="flex items-center gap-1 rounded-xl bg-slate-950/70 border border-slate-800 p-1">
              {onPrevMonth && (
                <button
                  type="button"
                  onClick={onPrevMonth}
                  className="p-1 rounded-lg text-slate-300 hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}
              {onToday && (
                <button
                  type="button"
                  onClick={onToday}
                  className="px-2 py-1 text-[11px] font-bold text-[#4EECD3] hover:text-white cursor-pointer"
                >
                  Today
                </button>
              )}
              {onNextMonth && (
                <button
                  type="button"
                  onClick={onNextMonth}
                  className="p-1 rounded-lg text-slate-300 hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Next month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {/* Metric Selector Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {METRIC_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMetric(opt.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer border ${
                  metric === opt.id
                    ? 'bg-[#4EECD3] text-[#0c2420] border-[#4EECD3]'
                    : 'bg-slate-950/70 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Heatmap Matrix */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {WEEKDAYS.map((w) => (
          <div
            key={w}
            className="text-center text-[11px] font-bold uppercase tracking-wider text-slate-400 py-1"
          >
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {cells.map((cell) => {
          if (!cell.inMonth) {
            return <div key={cell.dateKey} className="h-16 sm:h-20 rounded-xl opacity-0" />;
          }

          const ratio = cell.value > 0 ? cell.value / maxMetricValue : 0;
          const isSelected = cell.dateKey === selectedDateKey;
          const isToday = cell.dateKey === todayDateKey;

          return (
            <button
              key={cell.dateKey}
              type="button"
              onClick={() => onSelectDate(cell.dateKey)}
              onMouseEnter={() => setHoveredKey(cell.dateKey)}
              onMouseLeave={() => setHoveredKey((prev) => (prev === cell.dateKey ? null : prev))}
              className={`h-16 sm:h-20 rounded-xl border p-2 flex flex-col justify-between transition-all cursor-pointer text-left ${getHeatColorClass(
                ratio,
                metric,
                isSelected
              )}`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-xs font-bold">{cell.dayNumber}</span>
                {isToday && (
                  <span className="w-1.5 h-1.5 rounded-full bg-white shadow" title="Today" />
                )}
              </div>
              <div className="text-[11px] font-mono truncate w-full">
                {cell.value > 0 ? formatMetricValue(cell.value, metric) : '—'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Hover Tooltip Bar + Color Scale Legend */}
      <div className="mt-4 pt-3 border-t border-slate-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs text-slate-300 min-h-[20px]">
          {hoveredKey && hoveredSummary ? (
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px]">
              <span className="font-bold text-white">{formatDateLong(hoveredKey)}</span>
              <span>Total: {formatDuration(hoveredSummary.totalActiveTime)}</span>
              <span className="text-emerald-400">
                Prod: {formatDuration(hoveredSummary.productiveTime)}
              </span>
              <span className="text-rose-400">
                Dist: {formatDuration(hoveredSummary.distractingTime)}
              </span>
              <span>{hoveredSummary.totalVisits} visits</span>
              {hoveredSummary.firstActivityTime && hoveredSummary.lastActivityTime && (
                <span className="text-slate-400">
                  {formatTimeShort(hoveredSummary.firstActivityTime)} –{' '}
                  {formatTimeShort(hoveredSummary.lastActivityTime)}
                </span>
              )}
            </div>
          ) : (
            <span className="text-slate-400 text-[11px]">
              Hover any day for metric breakdown or click to open that day&apos;s full timeline.
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono shrink-0">
          <span>Less</span>
          <span className="w-3.5 h-3.5 rounded bg-slate-950/70 border border-slate-800" />
          <span
            className={`w-3.5 h-3.5 rounded ${
              metric === 'distractingTime'
                ? 'bg-rose-950/80'
                : metric === 'productiveTime'
                ? 'bg-emerald-300/25'
                : 'bg-sky-950/80'
            }`}
          />
          <span
            className={`w-3.5 h-3.5 rounded ${
              metric === 'distractingTime'
                ? 'bg-rose-800/70'
                : metric === 'productiveTime'
                ? 'bg-emerald-400/45'
                : 'bg-sky-800/80'
            }`}
          />
          <span
            className={`w-3.5 h-3.5 rounded ${
              metric === 'distractingTime'
                ? 'bg-rose-600/80'
                : metric === 'productiveTime'
                ? 'bg-emerald-400/75'
                : 'bg-emerald-400/45'
            }`}
          />
          <span
            className={`w-3.5 h-3.5 rounded ${
              metric === 'distractingTime' ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
          />
          <span>More</span>
        </div>
      </div>
    </div>
  );
};
