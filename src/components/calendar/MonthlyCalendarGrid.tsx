import React, { useMemo } from 'react';
import {
  CalendarViewMode,
  DailyBrowsingSummary,
} from '../../types';
import { formatDuration, getDomainFavicon } from '../../utils/formatters';
import { getDaysInMonth, getSiteDisplayName, toLocalDateKey } from '../../services/websiteReturnService';
import {
  formatDateLong,
  formatTimeShort,
  getHourlyActivityForDate,
  parseDateKey,
} from '../../services/calendarReplayService';
import { Clock, Globe, Layers, Play } from 'lucide-react';

interface MonthlyCalendarGridProps {
  year: number;
  month: number;
  viewMode: CalendarViewMode;
  daySummaries: Map<string, DailyBrowsingSummary>;
  selectedDateKey: string;
  todayDateKey: string;
  highlightedDomain: string;
  onSelectDate: (dateKey: string) => void;
  onReplayDate: (dateKey: string) => void;
}

const WEEKDAYS_MON_FIRST = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKDAYS_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function getIntensityCellClass(intensity: DailyBrowsingSummary['intensity'], isSelected: boolean): string {
  if (isSelected) {
    return 'bg-sky-500/12 border-sky-400 ring-2 ring-sky-400/50 shadow-lg shadow-sky-500/10';
  }
  switch (intensity) {
    case 'high':
      return 'bg-emerald-500/10 border-emerald-500/35 hover:border-emerald-400/70';
    case 'moderate':
      return 'bg-slate-900/85 border-slate-700/80 hover:border-sky-400/60';
    case 'low':
      return 'bg-slate-900/55 border-slate-800/80 hover:border-slate-600';
    case 'none':
    default:
      return 'bg-slate-950/50 border-slate-800/50 opacity-75 hover:opacity-100 hover:border-slate-700';
  }
}

export const MonthlyCalendarGrid: React.FC<MonthlyCalendarGridProps> = ({
  year,
  month,
  viewMode,
  daySummaries,
  selectedDateKey,
  todayDateKey,
  highlightedDomain,
  onSelectDate,
  onReplayDate,
}) => {
  // Build Mon-Sun aligned grid slots for Month View
  const monthGridCells = useMemo(() => {
    const totalDays = getDaysInMonth(year, month);
    const firstDay = new Date(year, month, 1);
    // JS getDay(): Sun=0, Mon=1..Sat=6 -> Mon-first offset: (getDay() + 6) % 7
    const leadingEmpty = (firstDay.getDay() + 6) % 7;
    const totalSlots = Math.ceil((leadingEmpty + totalDays) / 7) * 7;

    const cells: {
      dateKey: string;
      dayNumber: number;
      inCurrentMonth: boolean;
      summary: DailyBrowsingSummary | null;
    }[] = [];

    for (let i = 0; i < totalSlots; i++) {
      const dayOffset = i - leadingEmpty + 1;
      const cellDate = new Date(year, month, dayOffset);
      const dateKey = toLocalDateKey(cellDate.getTime());
      const inCurrentMonth = dayOffset >= 1 && dayOffset <= totalDays;

      cells.push({
        dateKey,
        dayNumber: cellDate.getDate(),
        inCurrentMonth,
        summary: inCurrentMonth ? daySummaries.get(dateKey) || null : null,
      });
    }

    return cells;
  }, [year, month, daySummaries]);

  // Build Mon-Sun week cells for Week View around selectedDateKey
  const weekCells = useMemo(() => {
    const anchor = parseDateKey(selectedDateKey);
    const monOffset = (anchor.getDay() + 6) % 7;
    const monday = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() - monOffset);

    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      const key = toLocalDateKey(d.getTime());
      return {
        dateKey: key,
        dayNumber: d.getDate(),
        monthShort: d.toLocaleDateString('en-US', { month: 'short' }),
        weekdayFull: WEEKDAYS_FULL[i],
        inCurrentMonth: d.getMonth() === month && d.getFullYear() === year,
        summary: daySummaries.get(key) || null,
      };
    });
  }, [selectedDateKey, year, month, daySummaries]);

  const selectedSummary = daySummaries.get(selectedDateKey) || null;
  const hourlyForSelected = useMemo(
    () => (selectedSummary ? getHourlyActivityForDate(selectedSummary.sessions) : []),
    [selectedSummary]
  );

  // Legend bar shown across views
  const renderCategoryLegend = () => (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 mt-3 border-t border-slate-800/70 text-[11px] text-slate-400">
      <div className="flex flex-wrap items-center gap-3.5">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          <span>Productive</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
          <span>Neutral</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
          <span>Distracting</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
          <span>Custom Categories</span>
        </span>
      </div>

      <div className="flex items-center gap-2 text-[10px] font-mono">
        <span className="px-2 py-0.5 rounded bg-slate-950/60 border border-slate-800">No Activity</span>
        <span className="px-2 py-0.5 rounded bg-slate-900/60 border border-slate-700">Low</span>
        <span className="px-2 py-0.5 rounded bg-slate-800/70 border border-slate-600">Moderate</span>
        <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-300">
          High
        </span>
      </div>
    </div>
  );

  // DAY VIEW
  if (viewMode === 'day') {
    const maxHourMin = Math.max(...hourlyForSelected.map((h) => h.totalMin), 1);

    return (
      <div className="rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-5 shadow-lg shadow-black/20">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white">{formatDateLong(selectedDateKey)}</h3>
              {selectedDateKey === todayDateKey && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#4EECD3]/20 text-[#4EECD3] border border-[#4EECD3]/40">
                  Today
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              24-hour category distribution for the selected date. Use the Daily Details panel to inspect sessions or start Browsing Replay.
            </p>
          </div>

          {selectedSummary && selectedSummary.totalVisits > 0 && (
            <button
              type="button"
              onClick={() => onReplayDate(selectedDateKey)}
              className="px-3.5 py-2 rounded-xl bg-[#4EECD3] hover:bg-[#3adfc4] text-[#0c2420] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Replay This Day</span>
            </button>
          )}
        </div>

        {/* 24-Hour Stacked Bars */}
        <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-4">
          <div className="grid grid-cols-12 sm:grid-cols-24 gap-1.5 items-end h-44 pt-4">
            {hourlyForSelected.map((h) => {
              const totalH = Math.round((h.totalMin / maxHourMin) * 100);
              const prodShare = h.totalMin > 0 ? (h.productiveMin / h.totalMin) * 100 : 0;
              const neutralShare = h.totalMin > 0 ? (h.neutralMin / h.totalMin) * 100 : 0;
              const distShare = h.totalMin > 0 ? (h.distractingMin / h.totalMin) * 100 : 0;

              return (
                <div
                  key={h.hour}
                  className="flex flex-col items-center h-full justify-end group relative"
                  title={`${h.hour}:00 — ${Math.round(h.totalMin)}m total (Productive ${Math.round(h.productiveMin)}m, Neutral ${Math.round(h.neutralMin)}m, Distracting ${Math.round(h.distractingMin)}m)`}
                >
                  <div className="w-full flex-1 flex flex-col justify-end">
                    {h.totalMin > 0 ? (
                      <div
                        className="w-full rounded-t-md overflow-hidden flex flex-col justify-end bg-slate-800"
                        style={{ height: `${Math.max(8, totalH)}%` }}
                      >
                        {distShare > 0 && (
                          <div className="w-full bg-rose-500" style={{ height: `${distShare}%` }} />
                        )}
                        {neutralShare > 0 && (
                          <div className="w-full bg-sky-500" style={{ height: `${neutralShare}%` }} />
                        )}
                        {prodShare > 0 && (
                          <div className="w-full bg-emerald-500" style={{ height: `${prodShare}%` }} />
                        )}
                      </div>
                    ) : (
                      <div className="w-full h-1 rounded bg-slate-800/60" />
                    )}
                  </div>
                  <span className="text-[9px] font-mono text-slate-500 mt-1.5">
                    {h.hour % 3 === 0 ? h.hour : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {renderCategoryLegend()}
      </div>
    );
  }

  // WEEK VIEW
  if (viewMode === 'week') {
    return (
      <div className="rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-5 shadow-lg shadow-black/20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {weekCells.map((cell) => {
            const s = cell.summary;
            const isSelected = cell.dateKey === selectedDateKey;
            const isToday = cell.dateKey === todayDateKey;
            const total = s?.totalActiveTime || 0;
            const denom = Math.max(total, 1);

            const prodPct = s ? (s.productiveTime / denom) * 100 : 0;
            const neutralPct = s ? (s.neutralTime / denom) * 100 : 0;
            const distPct = s ? (s.distractingTime / denom) * 100 : 0;

            const topDomainsMap = new Map<string, number>();
            if (s) {
              for (const sess of s.sessions) {
                topDomainsMap.set(sess.domain, (topDomainsMap.get(sess.domain) || 0) + sess.duration);
              }
            }
            const topDomains = Array.from(topDomainsMap.entries())
              .sort((a, b) => b[1] - a[1])
              .slice(0, 3);

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => onSelectDate(cell.dateKey)}
                className={`text-left rounded-xl border p-3.5 transition-all cursor-pointer flex flex-col justify-between min-h-[210px] ${getIntensityCellClass(
                  s?.intensity || 'none',
                  isSelected
                )} ${!cell.inCurrentMonth ? 'opacity-50' : ''}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        {cell.weekdayFull}
                      </div>
                      <div className="text-base font-extrabold text-white">
                        {cell.monthShort} {cell.dayNumber}
                      </div>
                    </div>
                    {isToday && (
                      <span className="px-1.5 py-0.5 rounded bg-[#4EECD3] text-[#0c2420] text-[9px] font-bold">
                        TODAY
                      </span>
                    )}
                  </div>

                  {s && total > 0 ? (
                    <div className="space-y-1.5 text-xs">
                      <div className="font-mono font-bold text-white text-sm">
                        {formatDuration(total)}
                      </div>
                      <div className="text-[11px] text-slate-400 space-y-0.5">
                        <div className="flex items-center justify-between">
                          <span>Websites</span>
                          <span className="font-mono text-slate-200">{s.websitesVisited}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>Visits</span>
                          <span className="font-mono text-slate-200">{s.totalVisits}</span>
                        </div>
                      </div>

                      {topDomains.length > 0 && (
                        <div className="pt-2 space-y-1 border-t border-slate-800/70">
                          {topDomains.map(([dom, sec]) => (
                            <div key={dom} className="flex items-center justify-between gap-1 text-[10px]">
                              <span className="flex items-center gap-1 min-w-0 text-slate-300 truncate">
                                <img
                                  src={getDomainFavicon(dom)}
                                  alt=""
                                  className="w-3 h-3 rounded-xs shrink-0"
                                />
                                <span className="truncate">{getSiteDisplayName(dom)}</span>
                              </span>
                              <span className="font-mono text-slate-400 shrink-0">
                                {formatDuration(sec)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-[11px] text-slate-500 mt-4">No activity</div>
                  )}
                </div>

                {/* Stacked Category Indicator Bar */}
                <div className="mt-3 pt-2">
                  {s && total > 0 ? (
                    <div className="space-y-1">
                      <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden flex">
                        {prodPct > 0 && (
                          <div className="h-full bg-emerald-500" style={{ width: `${prodPct}%` }} />
                        )}
                        {neutralPct > 0 && (
                          <div className="h-full bg-sky-500" style={{ width: `${neutralPct}%` }} />
                        )}
                        {distPct > 0 && (
                          <div className="h-full bg-rose-500" style={{ width: `${distPct}%` }} />
                        )}
                      </div>
                      {s.customCategoryTime > 0 && (
                        <div className="h-1 w-full rounded-full bg-slate-800/60 overflow-hidden">
                          <div
                            className="h-full bg-orange-500"
                            style={{ width: `${Math.min(100, (s.customCategoryTime / denom) * 100)}%` }}
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="h-1.5 w-full rounded-full bg-slate-800/40" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
        {renderCategoryLegend()}
      </div>
    );
  }

  // MONTH VIEW (DEFAULT)
  return (
    <div className="rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-4 sm:p-5 shadow-lg shadow-black/20">
      {/* Weekday Column Headers (Monday - Sunday) */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {WEEKDAYS_MON_FIRST.map((day, idx) => (
          <div
            key={day}
            className="text-center text-[11px] font-bold uppercase tracking-wider text-slate-400 py-1.5"
          >
            <span className="hidden sm:inline">{WEEKDAYS_FULL[idx]}</span>
            <span className="sm:hidden">{day}</span>
          </div>
        ))}
      </div>

      {/* 7-Column Calendar Cells */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {monthGridCells.map((cell) => {
          if (!cell.inCurrentMonth) {
            return (
              <div
                key={cell.dateKey}
                className="min-h-[86px] sm:min-h-[112px] rounded-xl border border-slate-800/25 bg-slate-950/20 p-2 opacity-30 select-none"
              >
                <span className="text-xs font-mono text-slate-600">{cell.dayNumber}</span>
              </div>
            );
          }

          const s = cell.summary;
          const isSelected = cell.dateKey === selectedDateKey;
          const isToday = cell.dateKey === todayDateKey;
          const total = s?.totalActiveTime || 0;
          const denom = Math.max(total, 1);

          const prodPct = s ? (s.productiveTime / denom) * 100 : 0;
          const neutralPct = s ? (s.neutralTime / denom) * 100 : 0;
          const distPct = s ? (s.distractingTime / denom) * 100 : 0;
          const hasCustom = (s?.customCategoryTime || 0) > 0;

          // If highlighting a single website across the month
          const highlightedSiteSeconds =
            highlightedDomain && s
              ? s.sessions
                  .filter((sess) => sess.domain.toLowerCase() === highlightedDomain.toLowerCase())
                  .reduce((acc, sess) => acc + sess.duration, 0)
              : 0;
          const hasHighlightedSite = highlightedDomain !== '' && highlightedSiteSeconds > 0;

          return (
            <button
              key={cell.dateKey}
              type="button"
              onClick={() => onSelectDate(cell.dateKey)}
              className={`min-h-[86px] sm:min-h-[112px] rounded-xl border p-2 sm:p-2.5 text-left transition-all flex flex-col justify-between cursor-pointer relative ${getIntensityCellClass(
                s?.intensity || 'none',
                isSelected
              )} ${
                highlightedDomain && !hasHighlightedSite ? 'opacity-40' : ''
              } ${hasHighlightedSite && !isSelected ? 'ring-1 ring-[#4EECD3]/60 border-[#4EECD3]/50' : ''}`}
            >
              {/* Top Row: Date number + Today pill / dot indicators */}
              <div className="flex items-start justify-between gap-1 w-full">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-xs sm:text-sm font-bold leading-none ${
                      isToday
                        ? 'px-1.5 py-0.5 rounded-md bg-[#4EECD3] text-[#0c2420]'
                        : isSelected
                        ? 'text-sky-300'
                        : 'text-white'
                    }`}
                  >
                    {cell.dayNumber}
                  </span>
                </div>

                {/* Colored Category Indicator Dots */}
                {s && total > 0 && (
                  <div className="flex items-center gap-1 shrink-0 pt-0.5">
                    {s.productiveTime > 0 && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" title="Productive activity" />
                    )}
                    {s.neutralTime > 0 && (
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-500" title="Neutral activity" />
                    )}
                    {s.distractingTime > 0 && (
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500" title="Distracting activity" />
                    )}
                    {hasCustom && (
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-500" title="Custom category activity" />
                    )}
                  </div>
                )}
              </div>

              {/* Middle Stats */}
              {s && total > 0 ? (
                <div className="my-1 space-y-0.5">
                  <div className="text-[11px] sm:text-xs font-mono font-bold text-white truncate">
                    {highlightedDomain && hasHighlightedSite
                      ? formatDuration(highlightedSiteSeconds)
                      : formatDuration(total)}
                  </div>
                  <div className="hidden sm:flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                    <span className="flex items-center gap-0.5" title="Websites visited">
                      <Globe className="w-2.5 h-2.5 text-slate-500" />
                      {s.websitesVisited}
                    </span>
                    <span className="flex items-center gap-0.5" title="Total visits">
                      <Layers className="w-2.5 h-2.5 text-slate-500" />
                      {s.totalVisits}
                    </span>
                  </div>
                  <div className="sm:hidden text-[9px] font-mono text-slate-400">
                    {s.websitesVisited}w · {s.totalVisits}v
                  </div>
                </div>
              ) : (
                <div className="my-1 text-[10px] text-slate-600 font-mono hidden sm:block">
                  0m
                </div>
              )}

              {/* Bottom Horizontal Stacked Activity Bar */}
              <div className="w-full space-y-0.5">
                {s && total > 0 ? (
                  <>
                    <div className="h-1.5 w-full rounded-full bg-slate-800/80 overflow-hidden flex">
                      {prodPct > 0 && (
                        <div className="h-full bg-emerald-500" style={{ width: `${prodPct}%` }} />
                      )}
                      {neutralPct > 0 && (
                        <div className="h-full bg-sky-500" style={{ width: `${neutralPct}%` }} />
                      )}
                      {distPct > 0 && (
                        <div className="h-full bg-rose-500" style={{ width: `${distPct}%` }} />
                      )}
                    </div>
                    {hasCustom && (
                      <div className="h-0.5 w-full rounded-full bg-slate-800/60 overflow-hidden">
                        <div
                          className="h-full bg-orange-500"
                          style={{
                            width: `${Math.min(100, (s.customCategoryTime / denom) * 100)}%`,
                          }}
                        />
                      </div>
                    )}
                  </>
                ) : (
                  <div className="h-1 w-full rounded-full bg-slate-800/35" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected day quick footer bar inside calendar */}
      {selectedSummary && (
        <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-3 text-slate-300">
            <span className="font-bold text-white flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              {formatDateLong(selectedDateKey)}
            </span>
            <span className="font-mono text-slate-400">
              Total: <strong className="text-white">{formatDuration(selectedSummary.totalActiveTime)}</strong>
            </span>
            {selectedSummary.firstActivityTime && selectedSummary.lastActivityTime && (
              <span className="font-mono text-slate-400 hidden md:inline">
                Window: {formatTimeShort(selectedSummary.firstActivityTime)} –{' '}
                {formatTimeShort(selectedSummary.lastActivityTime)}
              </span>
            )}
          </div>
          {selectedSummary.totalVisits > 0 && (
            <button
              type="button"
              onClick={() => onReplayDate(selectedDateKey)}
              className="px-3 py-1 rounded-lg bg-[#4EECD3] hover:bg-[#3adfc4] text-[#0c2420] text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Replay This Day</span>
            </button>
          )}
        </div>
      )}

      {renderCategoryLegend()}
    </div>
  );
};
