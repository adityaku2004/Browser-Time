import React, { useMemo, useState } from 'react';
import {
  ProductivityCategory,
  TimelineSessionSegment,
  WebsiteDailyStats,
} from '../../types';
import { formatDuration, getCategoryConfig } from '../../utils/formatters';
import {
  formatFullDateLabel,
  formatTimeOfDay,
  getSiteAccentColor,
  getSiteDisplayName,
} from '../../services/websiteReturnService';
import { Clock, Layers, Palette } from 'lucide-react';

interface MonthlyUsageTimelineProps {
  domain: string;
  year: number;
  month: number;
  dailyStats: WebsiteDailyStats[];
  selectedDateKey: string | null;
  onSelectSession: (segment: TimelineSessionSegment, day: WebsiteDailyStats) => void;
  onSelectDay: (day: WebsiteDailyStats) => void;
}

const AXIS_HOURS = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24];

function getMinutesFromDayStart(timestampMs: number, day: WebsiteDailyStats): number {
  const [y, m, d] = day.date.split('-').map(Number);
  const dayMidnight = new Date(y, m - 1, d, 0, 0, 0, 0).getTime();
  const mins = (timestampMs - dayMidnight) / 60000;
  return Math.max(0, Math.min(1440, mins));
}

function getCategoryBarColor(category: ProductivityCategory): string {
  if (category === 'productive') return '#10b981';
  if (category === 'distracting') return '#f43f5e';
  return '#f59e0b';
}

export const MonthlyUsageTimeline: React.FC<MonthlyUsageTimelineProps> = ({
  domain,
  year,
  month,
  dailyStats,
  selectedDateKey,
  onSelectSession,
  onSelectDay,
}) => {
  const [colorMode, setColorMode] = useState<'site' | 'category'>('site');
  const [hoveredSegment, setHoveredSegment] = useState<{
    segment: TimelineSessionSegment;
    day: WebsiteDailyStats;
    leftPct: number;
  } | null>(null);

  const monthTitle = useMemo(() => {
    return new Date(year, month, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [year, month]);

  const totalMonthSeconds = useMemo(
    () => dailyStats.reduce((acc, d) => acc + d.totalTime, 0),
    [dailyStats]
  );

  const siteCategory: ProductivityCategory = useMemo(() => {
    for (const d of dailyStats) {
      if (d.sessions.length > 0) return d.sessions[0].category;
    }
    return 'neutral';
  }, [dailyStats]);

  const siteColor = getSiteAccentColor(domain, siteCategory);

  return (
    <div className="rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-5 shadow-lg shadow-black/20 space-y-4">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#4EECD3]" />
            <h3 className="text-base font-bold text-white tracking-tight">
              Monthly Usage Timeline — {monthTitle}
            </h3>
            <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-[#4EECD3]">
              {formatDuration(totalMonthSeconds)} total
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            00:00 to 24:00 daily schedule for <span className="font-mono text-slate-200">{domain}</span>. Click any block to inspect session details.
          </p>
        </div>

        {/* Color Mode Toggle + Legend */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-xl bg-slate-950/80 border border-slate-800 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setColorMode('site')}
              className={`px-2.5 py-1 rounded-lg flex items-center gap-1.5 font-medium transition-colors cursor-pointer ${
                colorMode === 'site'
                  ? 'bg-sky-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3 h-3" />
              <span>Site Color</span>
            </button>
            <button
              type="button"
              onClick={() => setColorMode('category')}
              className={`px-2.5 py-1 rounded-lg flex items-center gap-1.5 font-medium transition-colors cursor-pointer ${
                colorMode === 'category'
                  ? 'bg-sky-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Palette className="w-3 h-3" />
              <span>Category Colors</span>
            </button>
          </div>

          {colorMode === 'category' ? (
            <div className="flex items-center gap-3 text-[11px] text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                Productive
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
                Neutral
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
                Distracting
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[11px] text-slate-300">
              <span
                className="w-3 h-3 rounded-sm"
                style={{ backgroundColor: siteColor }}
              />
              <span>{getSiteDisplayName(domain)} sessions</span>
            </div>
          )}
        </div>
      </div>

      {/* Live Hover Tooltip Banner (always readable even on touch/narrow viewports) */}
      <div className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-950/70 border border-slate-800/80 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        {hoveredSegment ? (
          <>
            <span className="font-mono font-semibold text-sky-300">
              Website: {hoveredSegment.segment.domain}
            </span>
            <span className="text-slate-200">
              Date:{' '}
              <strong>
                {formatFullDateLabel(year, month, hoveredSegment.day.dayNumber)}
              </strong>
            </span>
            <span className="text-slate-300 font-mono">
              Start: {formatTimeOfDay(hoveredSegment.segment.startTime)}
            </span>
            <span className="text-slate-300 font-mono">
              End: {formatTimeOfDay(hoveredSegment.segment.endTime)}
            </span>
            <span className="text-emerald-400 font-mono font-semibold">
              Duration: {Math.max(1, Math.round(hoveredSegment.segment.duration / 60))} minutes
            </span>
            <span className="text-slate-300 font-mono">
              Visit #{hoveredSegment.segment.visitNumber}
            </span>
            {(hoveredSegment.segment.continuesFromPrevDay ||
              hoveredSegment.segment.continuesPastMidnight) && (
              <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-mono">
                Crosses midnight
              </span>
            )}
          </>
        ) : (
          <span className="text-slate-500">
            Hover over a timeline block to inspect Website, Date, Start, End, Duration, and Visit number.
          </span>
        )}
      </div>

      {/* Scrollable Horizontal & Vertical 24-Hour Timeline Matrix */}
      <div className="rounded-xl border border-slate-800/90 bg-[#111318] overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-[820px]">
            {/* Sticky Top Hour Axis Header */}
            <div className="grid grid-cols-[118px_1fr_82px] items-center bg-[#181B22] border-b border-slate-800 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <div>Date</div>
              <div className="relative h-5 mx-2">
                {AXIS_HOURS.map((hr) => {
                  const leftPct = (hr / 24) * 100;
                  const label = `${String(hr).padStart(2, '0')}:00`;
                  return (
                    <span
                      key={hr}
                      style={{ left: `${leftPct}%` }}
                      className={`absolute top-0 text-[10px] font-mono text-slate-400 -translate-x-1/2 ${
                        hr === 0 ? 'translate-x-0' : hr === 24 ? '-translate-x-full' : ''
                      }`}
                    >
                      {label}
                    </span>
                  );
                })}
              </div>
              <div className="text-right">Total</div>
            </div>

            {/* Vertical Scrollable Days List */}
            <div className="max-h-[540px] overflow-y-auto divide-y divide-slate-800/50">
              {dailyStats.map((day) => {
                const isSelectedDay = selectedDateKey === day.date;
                return (
                  <div
                    key={day.date}
                    className={`grid grid-cols-[118px_1fr_82px] items-center px-3 py-2 transition-colors ${
                      isSelectedDay
                        ? 'bg-sky-500/10'
                        : day.isWeekend
                        ? 'bg-slate-900/35 hover:bg-slate-800/35'
                        : 'hover:bg-slate-800/35'
                    }`}
                  >
                    {/* Date Label Column */}
                    <button
                      type="button"
                      onClick={() => onSelectDay(day)}
                      className="text-left pr-2 group cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-xs font-mono font-semibold ${
                            isSelectedDay
                              ? 'text-sky-300'
                              : 'text-slate-200 group-hover:text-white'
                          }`}
                        >
                          {day.dayLabel}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">
                          {day.weekdayLabel}
                        </span>
                      </div>
                    </button>

                    {/* 24-Hour Track Column */}
                    <div className="relative h-8 mx-2 rounded-lg bg-[#161920] border border-slate-800/70 overflow-visible">
                      {/* Vertical 2-hour gridlines */}
                      {AXIS_HOURS.slice(1, -1).map((hr) => (
                        <div
                          key={hr}
                          style={{ left: `${(hr / 24) * 100}%` }}
                          className="absolute top-0 bottom-0 w-px bg-slate-800/60 pointer-events-none"
                        />
                      ))}

                      {day.sessions.length === 0 ? (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <span className="text-[10px] font-mono text-slate-600">
                            No activity
                          </span>
                        </div>
                      ) : (
                        day.sessions.map((seg) => {
                          const startMin = getMinutesFromDayStart(seg.segmentStartTime, day);
                          const endMin = getMinutesFromDayStart(seg.segmentEndTime, day);
                          const durationMin = Math.max(0.5, endMin - startMin);
                          const leftPct = (startMin / 1440) * 100;
                          const widthPct = Math.max(0.6, (durationMin / 1440) * 100);

                          const barColor =
                            colorMode === 'category'
                              ? getCategoryBarColor(seg.category)
                              : siteColor;

                          const roundingClass =
                            seg.continuesFromPrevDay && seg.continuesPastMidnight
                              ? 'rounded-none'
                              : seg.continuesFromPrevDay
                              ? 'rounded-r-md rounded-l-none border-l-2 border-dashed border-white/70'
                              : seg.continuesPastMidnight
                              ? 'rounded-l-md rounded-r-none border-r-2 border-dashed border-white/70'
                              : 'rounded-md';

                          const catCfg = getCategoryConfig(seg.category);

                          return (
                            <button
                              key={`${seg.id}-${seg.segmentStartTime}`}
                              type="button"
                              onClick={() => onSelectSession(seg, day)}
                              onMouseEnter={() =>
                                setHoveredSegment({ segment: seg, day, leftPct })
                              }
                              onMouseLeave={() =>
                                setHoveredSegment((prev) =>
                                  prev?.segment.id === seg.id &&
                                  prev?.segment.segmentStartTime === seg.segmentStartTime
                                    ? null
                                    : prev
                                )
                              }
                              style={{
                                left: `${leftPct}%`,
                                width: `${widthPct}%`,
                                backgroundColor: barColor,
                              }}
                              aria-label={`${seg.domain} ${formatTimeOfDay(
                                seg.startTime
                              )} to ${formatTimeOfDay(seg.endTime)} (${formatDuration(
                                seg.duration
                              )})`}
                              className={`absolute top-1.5 bottom-1.5 min-w-[6px] ${roundingClass} transition-all duration-150 hover:brightness-125 hover:scale-y-110 hover:z-20 cursor-pointer shadow-sm`}
                              title={`${seg.domain} · ${formatTimeOfDay(
                                seg.startTime
                              )} – ${formatTimeOfDay(seg.endTime)} (${formatDuration(
                                seg.duration
                              )}) · Visit #${seg.visitNumber} · ${catCfg.label}`}
                            />
                          );
                        })
                      )}
                    </div>

                    {/* Daily Total Column */}
                    <button
                      type="button"
                      onClick={() => onSelectDay(day)}
                      className={`text-right font-mono text-xs pl-2 cursor-pointer ${
                        day.totalTime > 0
                          ? 'font-bold text-slate-200 hover:text-[#4EECD3]'
                          : 'text-slate-600'
                      }`}
                    >
                      {day.totalTime > 0 ? formatDuration(day.totalTime) : '0m'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
