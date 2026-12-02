import React, { useMemo, useState } from 'react';
import { DailyActivity } from '../../types';
import { formatDuration, getDomainFavicon } from '../../utils/formatters';
import { useTimeTracking } from '../../hooks/useTimeTracking';
import { getSiteDisplayName, toLocalDateKey } from '../../services/websiteReturnService';
import { Calendar, Globe, X, CheckCircle2, AlertOctagon, Clock, Activity } from 'lucide-react';

interface ActivityHeatmapProps {
  data: DailyActivity[];
  selectedDate?: string;
  onSelectDate?: (date: string) => void;
}

export const ActivityHeatmap: React.FC<ActivityHeatmapProps> = ({
  data,
  selectedDate,
  onSelectDate,
}) => {
  const service = useTimeTracking();
  const visitHistory = service.getVisitHistory();

  const [internalSelectedDate, setInternalSelectedDate] = useState<string | undefined>(undefined);
  const [hoveredDay, setHoveredDay] = useState<DailyActivity | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);

  const isControlled = onSelectDate !== undefined;
  const activeDate = isControlled ? selectedDate : internalSelectedDate;

  const activeDay = useMemo(
    () => (activeDate ? data.find((d) => d.date === activeDate) || null : null),
    [activeDate, data]
  );

  // Aggregate per-domain visits recorded for the clicked day
  const daySiteBreakdown = useMemo(() => {
    if (!activeDay) return [];
    const map = new Map<string, { domain: string; duration: number; visits: number }>();

    for (const v of visitHistory) {
      if (toLocalDateKey(v.startTime) !== activeDay.date) continue;
      const key = v.domain.toLowerCase();
      const curr = map.get(key) || { domain: key, duration: 0, visits: 0 };
      curr.duration += v.duration;
      curr.visits += 1;
      map.set(key, curr);
    }

    return Array.from(map.values())
      .sort((a, b) => b.duration - a.duration)
      .slice(0, 6);
  }, [activeDay, visitHistory]);

  // Group into columns of 7 days (weeks)
  const weeks: DailyActivity[][] = [];
  let currentWeek: DailyActivity[] = [];

  data.forEach((day, index) => {
    currentWeek.push(day);
    if (currentWeek.length === 7 || index === data.length - 1) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  });

  // Calculate intensity color based on total seconds
  const getIntensityClass = (seconds: number) => {
    const hours = seconds / 3600;
    if (hours === 0) return 'bg-slate-800/40 border-slate-700/30';
    if (hours < 2) return 'bg-sky-950/70 border-sky-800/40 text-sky-400';
    if (hours < 4) return 'bg-sky-800/80 border-sky-600/50 text-sky-300';
    if (hours < 6) return 'bg-sky-600 border-sky-400 text-white';
    return 'bg-sky-400 border-sky-200 text-slate-950 shadow-sm shadow-sky-500/40';
  };

  const handleSelectCell = (date: string) => {
    if (isControlled) {
      onSelectDate?.(date);
    } else {
      setInternalSelectedDate((prev) => (prev === date ? undefined : date));
    }
  };

  const handleClearSelection = () => {
    if (isControlled && activeDate) {
      onSelectDate?.(activeDate);
    } else {
      setInternalSelectedDate(undefined);
    }
  };

  const handleMouseEnter = (day: DailyActivity, e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHoveredDay(day);
    setTooltipPos({
      x: rect.left + rect.width / 2,
      y: rect.top - 10,
    });
  };

  const handleMouseLeave = () => {
    setHoveredDay(null);
    setTooltipPos(null);
  };

  const totalDaySeconds = activeDay?.totalTime || 0;
  const prodPct =
    totalDaySeconds > 0 ? Math.round(((activeDay?.productiveTime || 0) / totalDaySeconds) * 100) : 0;
  const distPct =
    totalDaySeconds > 0 ? Math.round(((activeDay?.distractingTime || 0) / totalDaySeconds) * 100) : 0;
  const neutPct =
    totalDaySeconds > 0 ? Math.max(0, 100 - prodPct - distPct) : 0;

  return (
    <div className="relative rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-5 shadow-lg shadow-black/20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base font-semibold text-white tracking-tight">
            Browsing Activity
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Your browsing activity over the last 12 weeks — click any day for a full summary
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <span className="text-[11px] text-slate-400">Less</span>
          <span className="w-2.5 h-2.5 rounded-xs bg-slate-800/60 border border-slate-700/40" />
          <span className="w-2.5 h-2.5 rounded-xs bg-sky-950/80 border border-sky-800/50" />
          <span className="w-2.5 h-2.5 rounded-xs bg-sky-800/90 border border-sky-600/60" />
          <span className="w-2.5 h-2.5 rounded-xs bg-sky-600 border border-sky-400" />
          <span className="w-2.5 h-2.5 rounded-xs bg-sky-400 border border-sky-200" />
          <span className="text-[11px] text-slate-400 ml-1">More</span>
        </div>
      </div>

      {/* Grid container with overflow-x scroll */}
      <div className="overflow-x-auto pb-2">
        <div className="inline-flex gap-2 items-start min-w-[620px]">
          {/* Day of week labels */}
          <div className="grid grid-rows-7 gap-1.5 text-[10px] text-slate-400 font-mono pr-2 select-none">
            <span className="h-3 leading-3">Mon</span>
            <span className="h-3 leading-3" />
            <span className="h-3 leading-3">Wed</span>
            <span className="h-3 leading-3" />
            <span className="h-3 leading-3">Fri</span>
            <span className="h-3 leading-3" />
            <span className="h-3 leading-3">Sun</span>
          </div>

          {/* Weeks columns */}
          <div className="flex gap-1.5">
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="grid grid-rows-7 gap-1.5">
                {week.map((day) => {
                  const isSelected = activeDate === day.date;
                  return (
                    <button
                      key={day.date}
                      type="button"
                      aria-label={`Activity for ${day.dayLabel}`}
                      onClick={() => handleSelectCell(day.date)}
                      onMouseEnter={(e) => handleMouseEnter(day, e)}
                      onMouseLeave={handleMouseLeave}
                      className={`w-3.5 h-3.5 rounded-xs border transition-all duration-150 cursor-pointer ${getIntensityClass(
                        day.totalTime
                      )} ${
                        isSelected
                          ? 'ring-2 ring-sky-400 ring-offset-1 ring-offset-slate-900 scale-125 z-10'
                          : 'hover:scale-125 hover:z-10'
                      }`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Clicked Day Summary Panel */}
      {activeDay && (
        <div className="mt-4 pt-4 border-t border-slate-800/80 animate-in fade-in duration-200">
          <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-400">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>{activeDay.dayLabel}</span>
                    <span className="text-[11px] font-mono font-normal text-slate-400">
                      ({activeDay.date})
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Daily activity summary &amp; productivity breakdown
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-sky-500/10 border border-sky-500/30 text-sky-400">
                  Score: {activeDay.productivityScore} / 100
                </span>
                <button
                  type="button"
                  onClick={handleClearSelection}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Close day summary"
                  title="Close day summary"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 5 Day KPI Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                <div className="text-slate-400 flex items-center gap-1 text-[11px]">
                  <Clock className="w-3 h-3 text-sky-400" />
                  Total Time
                </div>
                <div className="font-mono font-bold text-white text-sm mt-1">
                  {formatDuration(activeDay.totalTime)}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                <div className="text-slate-400 flex items-center gap-1 text-[11px]">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  Productive
                </div>
                <div className="font-mono font-bold text-emerald-400 text-sm mt-1">
                  {formatDuration(activeDay.productiveTime)} ({prodPct}%)
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                <div className="text-slate-400 flex items-center gap-1 text-[11px]">
                  <AlertOctagon className="w-3 h-3 text-rose-400" />
                  Distracting
                </div>
                <div className="font-mono font-bold text-rose-400 text-sm mt-1">
                  {formatDuration(activeDay.distractingTime)} ({distPct}%)
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                <div className="text-slate-400 flex items-center gap-1 text-[11px]">
                  <Activity className="w-3 h-3 text-amber-400" />
                  Neutral
                </div>
                <div className="font-mono font-bold text-amber-400 text-sm mt-1">
                  {formatDuration(activeDay.neutralTime)} ({neutPct}%)
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80 col-span-2 sm:col-span-1">
                <div className="text-slate-400 flex items-center gap-1 text-[11px]">
                  <Globe className="w-3 h-3 text-sky-400" />
                  Sites / Switches
                </div>
                <div className="font-mono font-bold text-white text-sm mt-1">
                  {activeDay.websitesVisited} / {activeDay.contextSwitches}
                </div>
              </div>
            </div>

            {/* Category Ratio Bar */}
            {totalDaySeconds > 0 && (
              <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden flex">
                {prodPct > 0 && (
                  <div className="h-full bg-emerald-500" style={{ width: `${prodPct}%` }} />
                )}
                {neutPct > 0 && (
                  <div className="h-full bg-amber-500" style={{ width: `${neutPct}%` }} />
                )}
                {distPct > 0 && (
                  <div className="h-full bg-rose-500" style={{ width: `${distPct}%` }} />
                )}
              </div>
            )}

            {/* Recorded Sites Breakdown for That Date */}
            {daySiteBreakdown.length > 0 ? (
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Websites Visited on {activeDay.dayLabel}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {daySiteBreakdown.map((site) => (
                    <div
                      key={site.domain}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-800/70 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={getDomainFavicon(site.domain)}
                          alt={site.domain}
                          className="w-4 h-4 rounded-xs shrink-0"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-white truncate">
                            {getSiteDisplayName(site.domain)}
                          </div>
                          <div className="text-[10px] font-mono text-slate-400 truncate">
                            {site.domain} · {site.visits} {site.visits === 1 ? 'visit' : 'visits'}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-emerald-400 ml-2 shrink-0">
                        {formatDuration(site.duration)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              totalDaySeconds === 0 && (
                <div className="text-xs text-slate-400 text-center py-1">
                  No browsing activity was recorded on {activeDay.dayLabel}.
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* Interactive Tooltip fixed position */}
      {hoveredDay && tooltipPos && (
        <div
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-full mb-2 bg-slate-950/95 border border-slate-700/80 rounded-xl p-3 shadow-2xl backdrop-blur-md min-w-[200px]"
          style={{ left: `${tooltipPos.x}px`, top: `${tooltipPos.y}px` }}
        >
          <div className="text-xs font-bold text-white border-b border-slate-800 pb-1.5 mb-2 flex items-center justify-between">
            <span>{hoveredDay.dayLabel}</span>
            <span className="text-[10px] text-sky-400 font-mono">Score: {hoveredDay.productivityScore}</span>
          </div>

          <div className="space-y-1 text-[11px]">
            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-400">Total time:</span>
              <span className="font-semibold text-white">{formatDuration(hoveredDay.totalTime)}</span>
            </div>
            <div className="flex items-center justify-between text-emerald-400">
              <span>Productive:</span>
              <span className="font-medium">{formatDuration(hoveredDay.productiveTime)}</span>
            </div>
            <div className="flex items-center justify-between text-rose-400">
              <span>Distracting:</span>
              <span className="font-medium">{formatDuration(hoveredDay.distractingTime)}</span>
            </div>
            <div className="flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800/80">
              <span>Sites visited:</span>
              <span className="text-slate-200">{hoveredDay.websitesVisited}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
