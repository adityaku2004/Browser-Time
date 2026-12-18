import React, { useMemo, useState } from 'react';
import { WebsiteDailyStats } from '../../types';
import { formatDuration } from '../../utils/formatters';
import { formatTimeOfDay, getSiteDisplayName } from '../../services/websiteReturnService';
import { ChevronLeft, ChevronRight, Calendar, Sparkles } from 'lucide-react';

interface MonthlyWebsiteHeatmapProps {
  domain: string;
  year: number;
  month: number;
  dailyStats: WebsiteDailyStats[];
  selectedDateKey: string | null;
  onSelectDay: (day: WebsiteDailyStats) => void;
  onPrevMonth: () => void;
  onCurrentMonth: () => void;
  onNextMonth: () => void;
  canGoNextMonth: boolean;
}

const WEEKDAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const MonthlyWebsiteHeatmap: React.FC<MonthlyWebsiteHeatmapProps> = ({
  domain,
  year,
  month,
  dailyStats,
  selectedDateKey,
  onSelectDay,
  onPrevMonth,
  onCurrentMonth,
  onNextMonth,
  canGoNextMonth,
}) => {
  const [hoveredDay, setHoveredDay] = useState<WebsiteDailyStats | null>(null);

  const monthTitle = useMemo(() => {
    return new Date(year, month, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [year, month]);

  const maxDaySeconds = useMemo(() => {
    return Math.max(...dailyStats.map((d) => d.totalTime), 0);
  }, [dailyStats]);

  // Leading blank slots so day 1 aligns with Monday-first calendar columns
  const leadingEmptyDays = useMemo(() => {
    const firstDow = new Date(year, month, 1).getDay(); // 0=Sun..6=Sat
    return firstDow === 0 ? 6 : firstDow - 1;
  }, [year, month]);

  const getIntensityClass = (seconds: number): string => {
    if (seconds <= 0 || maxDaySeconds <= 0) {
      return 'bg-[#1D2028] border-[#2A2E39] text-slate-500 hover:border-slate-500';
    }
    const ratio = seconds / maxDaySeconds;
    if (ratio <= 0.25) {
      return 'bg-emerald-300/25 border-emerald-400/35 text-emerald-200 hover:border-emerald-300';
    }
    if (ratio <= 0.5) {
      return 'bg-emerald-400/45 border-emerald-400/55 text-white hover:border-emerald-200';
    }
    if (ratio <= 0.75) {
      return 'bg-emerald-400/75 border-emerald-300/75 text-slate-950 font-bold hover:border-white';
    }
    return 'bg-emerald-500 border-emerald-300 text-slate-950 font-extrabold shadow-[0_0_12px_rgba(16,185,129,0.35)] hover:border-white';
  };

  const hasAnyActivity = maxDaySeconds > 0;

  return (
    <div className="rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-5 shadow-lg shadow-black/20">
      {/* Header + Month Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <h3 className="text-base font-bold text-white tracking-tight">
              Monthly Activity Heatmap — {getSiteDisplayName(domain)}
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Hover a calendar day to inspect totals, or click any day to open its visit timeline.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPrevMonth}
            className="p-1.5 rounded-lg bg-slate-950/70 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors cursor-pointer"
            title="Previous month"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onCurrentMonth}
            className="px-3 py-1.5 rounded-lg bg-slate-950/70 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
          >
            {monthTitle}
          </button>
          <button
            type="button"
            onClick={onNextMonth}
            disabled={!canGoNextMonth}
            className={`p-1.5 rounded-lg border transition-colors ${
              canGoNextMonth
                ? 'bg-slate-950/70 hover:bg-slate-800 border-slate-800 text-slate-300 cursor-pointer'
                : 'bg-slate-950/30 border-slate-800/40 text-slate-600 cursor-not-allowed'
            }`}
            title="Next month"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Empty month notice */}
      {!hasAnyActivity && (
        <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center gap-2.5 text-xs text-slate-400">
          <Sparkles className="w-4 h-4 text-slate-500 shrink-0" />
          <span>
            No visits recorded on <span className="font-mono text-slate-200">{domain}</span> in {monthTitle}.
          </span>
        </div>
      )}

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2 mb-3">
        {WEEKDAY_HEADERS.map((wd) => (
          <div
            key={wd}
            className="text-center text-[10px] font-semibold uppercase tracking-wider text-slate-500 pb-1"
          >
            {wd}
          </div>
        ))}

        {Array.from({ length: leadingEmptyDays }).map((_, idx) => (
          <div key={`blank-${idx}`} className="h-12 sm:h-14 rounded-xl bg-transparent" />
        ))}

        {dailyStats.map((day) => {
          const isSelected = selectedDateKey === day.date;
          const nowDate = new Date();
          const todayLocalKey = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}-${String(nowDate.getDate()).padStart(2, '0')}`;
          const isToday = day.date === todayLocalKey;
          return (
            <button
              key={day.date}
              type="button"
              onClick={() => onSelectDay(day)}
              onMouseEnter={() => setHoveredDay(day)}
              onMouseLeave={() => setHoveredDay((prev) => (prev?.date === day.date ? null : prev))}
              className={`relative h-12 sm:h-14 rounded-xl border p-1.5 flex flex-col justify-between text-left transition-all cursor-pointer ${getIntensityClass(
                day.totalTime
              )} ${isSelected ? 'ring-2 ring-sky-400 ring-offset-2 ring-offset-slate-950' : ''}`}
            >
              <div className="flex items-center justify-between w-full">
                <span
                  className={`text-[11px] font-mono leading-none ${
                    isToday ? 'px-1 py-0.5 rounded bg-sky-400 text-slate-950 font-bold' : ''
                  }`}
                >
                  {day.dayNumber}
                </span>
                {day.visitCount > 0 && (
                  <span className="text-[9px] font-mono opacity-80 leading-none">
                    {day.visitCount}v
                  </span>
                )}
              </div>
              <div className="text-[10px] font-mono truncate leading-none">
                {day.totalTime > 0 ? formatDuration(day.totalTime, true) : '—'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Hover Inspection Strip + Color Legend */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
        {/* Live Tooltip / Selected Day Summary Bar */}
        <div className="min-h-[38px] flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800/80 text-xs flex-1">
          {(() => {
            const inspectedDay =
              hoveredDay ||
              (selectedDateKey ? dailyStats.find((d) => d.date === selectedDateKey) || null : null);
            if (!inspectedDay) {
              return (
                <span className="text-slate-500">
                  Hover or click any calendar day to view Date, Total time, Visits, Avg duration, First &amp; Last visit times.
                </span>
              );
            }
            return (
              <>
                <span className="font-bold text-white">
                  {hoveredDay ? '' : 'Selected: '}
                  {inspectedDay.dayLabel} ({inspectedDay.weekdayLabel})
                </span>
                <span className="text-slate-300">
                  Total:{' '}
                  <strong className="font-mono text-emerald-400">
                    {formatDuration(inspectedDay.totalTime)}
                  </strong>
                </span>
                <span className="text-slate-300">
                  Visits: <strong className="font-mono text-white">{inspectedDay.visitCount}</strong>
                </span>
                <span className="text-slate-300">
                  Avg:{' '}
                  <strong className="font-mono text-sky-300">
                    {formatDuration(inspectedDay.averageVisitDuration)}
                  </strong>
                </span>
                <span className="text-slate-400 font-mono text-[11px]">
                  First:{' '}
                  {inspectedDay.firstVisitTime ? formatTimeOfDay(inspectedDay.firstVisitTime) : '—'}
                </span>
                <span className="text-slate-400 font-mono text-[11px]">
                  Last:{' '}
                  {inspectedDay.lastVisitTime ? formatTimeOfDay(inspectedDay.lastVisitTime) : '—'}
                </span>
              </>
            );
          })()}
        </div>

        {/* 5-level Legend */}
        <div className="flex items-center gap-2 text-[11px] text-slate-400 shrink-0">
          <span>No activity</span>
          <span
            className="w-3.5 h-3.5 rounded bg-[#1D2028] border border-[#2A2E39]"
            title="No activity (0m)"
          />
          <span
            className="w-3.5 h-3.5 rounded bg-emerald-300/25 border border-emerald-400/35"
            title="Very low activity"
          />
          <span
            className="w-3.5 h-3.5 rounded bg-emerald-400/45 border border-emerald-400/55"
            title="Low activity"
          />
          <span
            className="w-3.5 h-3.5 rounded bg-emerald-400/75 border border-emerald-300/75"
            title="Moderate activity"
          />
          <span
            className="w-3.5 h-3.5 rounded bg-emerald-500 border border-emerald-300"
            title="High activity"
          />
          <span>High</span>
        </div>
      </div>
    </div>
  );
};
