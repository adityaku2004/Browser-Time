import React, { useMemo, useState } from 'react';
import { DailyActivity } from '../../types';
import { formatDuration, getDomainFavicon } from '../../utils/formatters';
import { useTimeTracking } from '../../hooks/useTimeTracking';
import { getDaysInMonth, getSiteDisplayName, toLocalDateKey } from '../../services/websiteReturnService';
import { createEmptyDailyActivity, formatLocalDateKey } from '../../data/mockData';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Globe,
  X,
  CheckCircle2,
  AlertOctagon,
  Clock,
  Activity,
} from 'lucide-react';

interface ActivityHeatmapProps {
  data: DailyActivity[];
  selectedDate?: string;
  onSelectDate?: (date: string) => void;
}

type HeatmapDisplayMode = 'month' | '12weeks';

const WEEKDAYS_MON_FIRST = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const ActivityHeatmap: React.FC<ActivityHeatmapProps> = ({
  data,
  selectedDate,
  onSelectDate,
}) => {
  const service = useTimeTracking();
  const visitHistory = service.getVisitHistory();

  const now = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => formatLocalDateKey(now), [now]);

  const [displayMode, setDisplayMode] = useState<HeatmapDisplayMode>('month');
  const [viewYear, setViewYear] = useState<number>(() => now.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(() => now.getMonth());
  const [internalSelectedDate, setInternalSelectedDate] = useState<string | undefined>(undefined);
  const [hoveredDay, setHoveredDay] = useState<DailyActivity | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);

  const isControlled = onSelectDate !== undefined;
  const activeDate = isControlled ? selectedDate : internalSelectedDate;

  // Map all known DailyActivity entries by local YYYY-MM-DD key
  const activityByDate = useMemo(() => {
    const map = new Map<string, DailyActivity>();
    for (const d of data) {
      if (d && d.date) {
        map.set(d.date, d);
      }
    }
    return map;
  }, [data]);

  const getActivityForDate = (dateObj: Date): DailyActivity => {
    const key = formatLocalDateKey(dateObj);
    return activityByDate.get(key) || createEmptyDailyActivity(dateObj);
  };

  const activeDay = useMemo(() => {
    if (!activeDate) return null;
    const match = activityByDate.get(activeDate);
    if (match) return match;
    const parts = activeDate.split('-').map(Number);
    if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
      return createEmptyDailyActivity(new Date(parts[0], parts[1] - 1, parts[2]));
    }
    return null;
  }, [activeDate, activityByDate]);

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

  // Build Monday-first Month Grid cells for Month View
  const monthLabel = useMemo(() => {
    return new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [viewYear, viewMonth]);

  const monthCells = useMemo(() => {
    const totalDays = getDaysInMonth(viewYear, viewMonth);
    const firstDay = new Date(viewYear, viewMonth, 1);
    const leadingEmpty = (firstDay.getDay() + 6) % 7; // Mon=0..Sun=6
    const totalSlots = Math.ceil((leadingEmpty + totalDays) / 7) * 7;

    const list: {
      key: string;
      dayNumber: number;
      inMonth: boolean;
      activity: DailyActivity;
    }[] = [];

    for (let i = 0; i < totalSlots; i++) {
      const dayOffset = i - leadingEmpty + 1;
      const cellDate = new Date(viewYear, viewMonth, dayOffset);
      const inMonth = dayOffset >= 1 && dayOffset <= totalDays;
      list.push({
        key: formatLocalDateKey(cellDate),
        dayNumber: cellDate.getDate(),
        inMonth,
        activity: getActivityForDate(cellDate),
      });
    }
    return list;
  }, [viewYear, viewMonth, activityByDate]);

  // Build properly Monday-aligned 12-week columns ending on the week containing today
  const alignedWeeks = useMemo(() => {
    const todayLocal = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayDowMonFirst = (todayLocal.getDay() + 6) % 7; // Mon=0..Sun=6
    const currentWeekMonday = new Date(todayLocal);
    currentWeekMonday.setDate(todayLocal.getDate() - todayDowMonFirst);

    const startMonday = new Date(currentWeekMonday);
    startMonday.setDate(currentWeekMonday.getDate() - 11 * 7);

    const cols: {
      monthHeader: string;
      days: {
        dateObj: Date;
        dayNumber: number;
        isFuture: boolean;
        activity: DailyActivity;
      }[];
    }[] = [];

    let lastMonthIdx = -1;

    for (let w = 0; w < 12; w++) {
      const weekMonday = new Date(startMonday);
      weekMonday.setDate(startMonday.getDate() + w * 7);

      // Show month abbreviation on first week or wherever a new month begins in that column
      let colMonthIdx = weekMonday.getMonth();
      let monthHeader = '';
      const days: {
        dateObj: Date;
        dayNumber: number;
        isFuture: boolean;
        activity: DailyActivity;
      }[] = [];

      for (let d = 0; d < 7; d++) {
        const cellDate = new Date(weekMonday);
        cellDate.setDate(weekMonday.getDate() + d);
        const isFuture = cellDate.getTime() > todayLocal.getTime();
        if (d === 0 && cellDate.getDate() <= 7) {
          colMonthIdx = cellDate.getMonth();
        } else if (cellDate.getDate() === 1) {
          colMonthIdx = cellDate.getMonth();
        }
        days.push({
          dateObj: cellDate,
          dayNumber: cellDate.getDate(),
          isFuture,
          activity: getActivityForDate(cellDate),
        });
      }

      if (w === 0 || colMonthIdx !== lastMonthIdx) {
        monthHeader = new Date(weekMonday.getFullYear(), colMonthIdx, 1).toLocaleDateString('en-US', {
          month: 'short',
        });
        lastMonthIdx = colMonthIdx;
      }

      cols.push({ monthHeader, days });
    }

    return cols;
  }, [now, activityByDate]);

  const canGoNextMonth =
    viewYear < now.getFullYear() ||
    (viewYear === now.getFullYear() && viewMonth < now.getMonth());

  const handlePrevMonth = () => {
    const d = new Date(viewYear, viewMonth - 1, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const handleNextMonth = () => {
    if (!canGoNextMonth) return;
    const d = new Date(viewYear, viewMonth + 1, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const handleCurrentMonth = () => {
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
  };

  // Calculate intensity color based on total seconds
  const getIntensityClass = (seconds: number, isFuture: boolean = false) => {
    if (isFuture) return 'bg-slate-900/20 border-slate-800/30 text-slate-600 opacity-40';
    const hours = seconds / 3600;
    if (hours === 0) return 'bg-slate-800/40 border-slate-700/30 text-slate-400';
    if (hours < 2) return 'bg-sky-950/70 border-sky-800/40 text-sky-300';
    if (hours < 4) return 'bg-sky-800/80 border-sky-600/50 text-sky-200';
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
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base font-semibold text-white tracking-tight">
            Browsing Activity Heatmap
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {displayMode === 'month'
              ? `Daily activity calendar for ${monthLabel} — click any day for a full summary`
              : 'Your Monday–Sunday browsing activity over the last 12 weeks — click any day for a full summary'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Month Navigation (shown in Month mode) */}
          {displayMode === 'month' && (
            <div className="flex items-center gap-1 rounded-xl bg-slate-950/70 border border-slate-800 p-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1 rounded-lg text-slate-300 hover:bg-slate-800 transition-colors cursor-pointer"
                title="Previous month"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleCurrentMonth}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold text-white hover:text-sky-300 transition-colors cursor-pointer"
                title="Jump to current month"
              >
                {monthLabel}
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                disabled={!canGoNextMonth}
                className={`p-1 rounded-lg transition-colors ${
                  canGoNextMonth
                    ? 'text-slate-300 hover:bg-slate-800 cursor-pointer'
                    : 'text-slate-600 cursor-not-allowed'
                }`}
                title="Next month"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Month / 12 Weeks Toggle */}
          <div className="flex items-center rounded-xl bg-slate-950/70 border border-slate-800 p-1 text-xs">
            <button
              type="button"
              onClick={() => setDisplayMode('month')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                displayMode === 'month'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Month
            </button>
            <button
              type="button"
              onClick={() => setDisplayMode('12weeks')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                displayMode === '12weeks'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              12 Weeks
            </button>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400 pl-1">
            <span className="text-[11px] text-slate-400">Less</span>
            <span className="w-3 h-3 rounded-xs bg-slate-800/60 border border-slate-700/40" />
            <span className="w-3 h-3 rounded-xs bg-sky-950/80 border border-sky-800/50" />
            <span className="w-3 h-3 rounded-xs bg-sky-800/90 border border-sky-600/60" />
            <span className="w-3 h-3 rounded-xs bg-sky-600 border border-sky-400" />
            <span className="w-3 h-3 rounded-xs bg-sky-400 border border-sky-200" />
            <span className="text-[11px] text-slate-400 ml-0.5">More</span>
          </div>
        </div>
      </div>

      {/* MONTH VIEW: Crisp 7-Column Calendar Heatmap showing every day number & duration */}
      {displayMode === 'month' ? (
        <div>
          <div className="grid grid-cols-7 gap-2 mb-2">
            {WEEKDAYS_MON_FIRST.map((wd) => (
              <div
                key={wd}
                className="text-center text-[10px] font-bold uppercase tracking-wider text-slate-400 py-1"
              >
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {monthCells.map((cell) => {
              if (!cell.inMonth) {
                return (
                  <div
                    key={cell.key}
                    className="h-14 sm:h-16 rounded-xl border border-slate-800/25 bg-slate-950/20 p-1.5 opacity-30 select-none"
                  >
                    <span className="text-[11px] font-mono text-slate-500">{cell.dayNumber}</span>
                  </div>
                );
              }

              const day = cell.activity;
              const isSelected = activeDate === day.date;
              const isToday = day.date === todayKey;
              const isFuture = day.date > todayKey;

              return (
                <button
                  key={day.date}
                  type="button"
                  disabled={isFuture}
                  aria-label={`Activity for ${day.dayLabel}`}
                  onClick={() => handleSelectCell(day.date)}
                  onMouseEnter={(e) => handleMouseEnter(day, e)}
                  onMouseLeave={handleMouseLeave}
                  className={`h-14 sm:h-16 rounded-xl border p-2 flex flex-col justify-between text-left transition-all ${
                    isFuture ? 'cursor-not-allowed' : 'cursor-pointer'
                  } ${getIntensityClass(day.totalTime, isFuture)} ${
                    isSelected
                      ? 'ring-2 ring-sky-400 ring-offset-2 ring-offset-slate-950'
                      : !isFuture
                      ? 'hover:border-sky-400/70'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between w-full gap-1">
                    <span
                      className={`text-xs font-mono font-bold leading-none ${
                        isToday
                          ? 'px-1.5 py-0.5 rounded bg-sky-400 text-slate-950'
                          : ''
                      }`}
                    >
                      {cell.dayNumber}
                    </span>
                    {day.websitesVisited > 0 && (
                      <span className="text-[9px] font-mono opacity-80 hidden sm:inline">
                        {day.websitesVisited}w
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-mono truncate w-full">
                    {day.totalTime > 0 ? formatDuration(day.totalTime, true) : '—'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* 12-WEEK VIEW: Monday-aligned columns with Month headers + visible Day Numbers */
        <div className="overflow-x-auto pb-2">
          <div className="inline-block min-w-[560px]">
            {/* Month Labels Row */}
            <div className="flex gap-1.5 pl-10 mb-1.5">
              {alignedWeeks.map((col, idx) => (
                <div
                  key={idx}
                  className="w-7 text-[10px] font-mono font-semibold text-slate-400 truncate"
                >
                  {col.monthHeader}
                </div>
              ))}
            </div>

            <div className="inline-flex gap-2 items-start">
              {/* Day of week labels (aligned Mon..Sun) */}
              <div className="grid grid-rows-7 gap-1.5 text-[10px] text-slate-400 font-mono pr-1 select-none w-8">
                {WEEKDAYS_MON_FIRST.map((wd) => (
                  <span key={wd} className="h-7 leading-7">
                    {wd}
                  </span>
                ))}
              </div>

              {/* 12 Weeks Columns */}
              <div className="flex gap-1.5">
                {alignedWeeks.map((col, weekIndex) => (
                  <div key={weekIndex} className="grid grid-rows-7 gap-1.5">
                    {col.days.map((item) => {
                      const day = item.activity;
                      const isSelected = activeDate === day.date;
                      const isToday = day.date === todayKey;

                      return (
                        <button
                          key={day.date}
                          type="button"
                          disabled={item.isFuture}
                          aria-label={`Activity for ${day.dayLabel}`}
                          onClick={() => handleSelectCell(day.date)}
                          onMouseEnter={(e) => handleMouseEnter(day, e)}
                          onMouseLeave={handleMouseLeave}
                          className={`w-7 h-7 rounded-md border text-[10px] font-mono font-semibold flex items-center justify-center transition-all ${
                            item.isFuture ? 'cursor-not-allowed' : 'cursor-pointer'
                          } ${getIntensityClass(day.totalTime, item.isFuture)} ${
                            isSelected
                              ? 'ring-2 ring-sky-400 ring-offset-1 ring-offset-slate-900 scale-110 z-10'
                              : isToday
                              ? 'ring-1 ring-[#4EECD3]'
                              : !item.isFuture
                              ? 'hover:scale-110 hover:z-10'
                              : ''
                          }`}
                        >
                          {item.dayNumber}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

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
