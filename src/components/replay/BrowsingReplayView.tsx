import React, { useEffect, useMemo, useState } from 'react';
import {
  BrowsingSession,
  ReplayEvent,
  ReplayEventFilter,
  ReplaySpeedOption,
} from '../../types';
import { formatDuration, formatTimer, getDomainFavicon } from '../../utils/formatters';
import {
  formatDateLong,
  formatTimeShort,
  formatTimeWithSeconds,
  getReplayEndSummary,
} from '../../services/calendarReplayService';
import { useBrowsingReplay } from '../../hooks/useBrowsingReplay';
import { Badge } from '../common/Badge';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Coffee,
  EyeOff,
  Flame,
  Globe,
  Layers,
  Pause,
  PauseCircle,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Square,
  Timer,
  Zap,
} from 'lucide-react';

interface BrowsingReplayViewProps {
  dateKey: string;
  events: ReplayEvent[];
  sessions: BrowsingSession[];
  initialSeekMs?: number | null;
  onBackToCalendar: () => void;
  onShiftDate: (deltaDays: number) => void;
}

const SPEED_OPTIONS: ReplaySpeedOption[] = [0.5, 1, 2, 5, 10, 20, 50];

const HOUR_MARKERS = [
  { hour: 0, label: '12 AM' },
  { hour: 3, label: '3 AM' },
  { hour: 6, label: '6 AM' },
  { hour: 9, label: '9 AM' },
  { hour: 12, label: '12 PM' },
  { hour: 15, label: '3 PM' },
  { hour: 18, label: '6 PM' },
  { hour: 21, label: '9 PM' },
  { hour: 24, label: '11:59 PM' },
];

function getEventBlockColor(ev: ReplayEvent): string {
  if (ev.type === 'idle') return 'bg-amber-500/45 border-amber-400/60';
  if (ev.type === 'unfocused') return 'bg-slate-500/55 border-slate-400/60';
  if (ev.type === 'paused') return 'bg-orange-500/45 border-orange-400/60';

  switch (ev.category) {
    case 'productive':
      return 'bg-emerald-500 border-emerald-400';
    case 'distracting':
      return 'bg-rose-500 border-rose-400';
    case 'neutral':
    default:
      return 'bg-sky-500 border-sky-400';
  }
}

export const BrowsingReplayView: React.FC<BrowsingReplayViewProps> = ({
  dateKey,
  events,
  sessions,
  initialSeekMs = null,
  onBackToCalendar,
  onShiftDate,
}) => {
  const {
    dayStartMs,
    dayEndMs,
    currentTimeMs,
    progressPercent,
    isPlaying,
    isFinished,
    speed,
    setSpeed,
    baseRateSecPerSec,
    setBaseRateSecPerSec,
    skipEmptyGaps,
    setSkipEmptyGaps,
    telemetry,
    play,
    pause,
    togglePlayPause,
    stop,
    replayFromBeginning,
    seekTo,
    previousSession,
    nextSession,
  } = useBrowsingReplay({ dateKey, events, initialSeekMs });

  const [eventFilter, setEventFilter] = useState<ReplayEventFilter>('all');
  const [hoveredEvent, setHoveredEvent] = useState<ReplayEvent | null>(null);
  const [showSummaryOverride, setShowSummaryOverride] = useState(false);

  const endSummary = useMemo(
    () => getReplayEndSummary(dateKey, events, sessions),
    [dateKey, events, sessions]
  );

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      switch (eventFilter) {
        case 'productive':
          return ev.type === 'website' && ev.category === 'productive';
        case 'neutral':
          return ev.type === 'website' && ev.category === 'neutral';
        case 'distracting':
          return ev.type === 'website' && ev.category === 'distracting';
        case 'idle':
          return ev.type === 'idle' || ev.type === 'unfocused';
        case 'paused':
          return ev.type === 'paused';
        case 'all':
        default:
          return true;
      }
    });
  }, [events, eventFilter]);

  // Keyboard shortcuts: Space (Play/Pause), Left/Right arrows (Prev/Next session)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return;

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlayPause();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        previousSession();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        nextSession();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [togglePlayPause, previousSession, nextSession]);

  const dayDurationMs = Math.max(1, dayEndMs - dayStartMs);
  const activeEv = telemetry.activeEvent;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Replay Navigation Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="flex items-start sm:items-center gap-3">
          <button
            type="button"
            onClick={onBackToCalendar}
            className="px-3 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-bold text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Calendar</span>
          </button>

          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                Browsing Replay
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#4EECD3]/15 text-[#4EECD3] border border-[#4EECD3]/30">
                {formatDateLong(dateKey)}
              </span>
              {isPlaying && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 animate-pulse">
                  PLAYING {speed}x
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Scrub or play back your full 24-hour browsing history chronologically ({sessions.length} sessions logged).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onShiftDate(-1)}
            className="px-3 py-1.5 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-300 cursor-pointer"
          >
            ← Prev Day
          </button>
          <button
            type="button"
            onClick={() => onShiftDate(1)}
            className="px-3 py-1.5 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-300 cursor-pointer"
          >
            Next Day →
          </button>
          <button
            type="button"
            onClick={() => setShowSummaryOverride((v) => !v)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
              showSummaryOverride || isFinished
                ? 'bg-[#4EECD3] text-[#0c2420] border-[#4EECD3] font-bold'
                : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            Day Summary
          </button>
        </div>
      </div>

      {/* 1. Full-Day 12:00 AM - 11:59 PM Replay Timeline + Scrubber + Media Controls */}
      <div className="rounded-2xl bg-slate-900/70 backdrop-blur-xl border border-slate-800/80 p-5 shadow-xl shadow-black/25 space-y-5">
        {/* Simulated Clock Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="px-3.5 py-2 rounded-xl bg-slate-950/90 border border-slate-800 font-mono">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                Simulated Time
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-[#4EECD3]">
                {formatTimeWithSeconds(currentTimeMs)}
              </div>
            </div>
            <div className="text-xs text-slate-400 font-mono">
              <div>
                Active Recorded:{' '}
                <strong className="text-white">{formatDuration(endSummary.totalActiveTime)}</strong>
              </div>
              <div>
                Timeline Span: <strong className="text-slate-300">12:00 AM – 11:59 PM</strong>
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Productive
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-sky-500" /> Neutral
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-rose-500" /> Distracting
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-amber-500/60" /> Idle
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-slate-500/60" /> Unfocused
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-orange-500/60" /> Paused
            </span>
          </div>
        </div>

        {/* 24-Hour Track Canvas */}
        <div className="space-y-2">
          {/* Hour Axis Labels */}
          <div className="relative h-5 text-[10px] font-mono text-slate-500 select-none">
            {HOUR_MARKERS.map((m) => (
              <span
                key={m.hour}
                className="absolute -translate-x-1/2 whitespace-nowrap first:translate-x-0 last:-translate-x-full"
                style={{ left: `${(m.hour / 24) * 100}%` }}
              >
                {m.label}
              </span>
            ))}
          </div>

          {/* Interactive Timeline Bar */}
          <div className="relative h-20 rounded-xl bg-slate-950/90 border border-slate-800 overflow-hidden select-none">
            {/* Subtle vertical gridlines every 3 hours */}
            {[3, 6, 9, 12, 15, 18, 21].map((h) => (
              <div
                key={h}
                className="absolute top-0 bottom-0 w-px bg-slate-800/70 pointer-events-none"
                style={{ left: `${(h / 24) * 100}%` }}
              />
            ))}

            {/* Background Unrecorded Baseline Label */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-25 text-[10px] font-mono tracking-widest uppercase text-slate-500">
              Unrecorded Background · 24h Track
            </div>

            {/* Recorded Event Blocks */}
            {events.map((ev) => {
              const leftPct = ((ev.startTime - dayStartMs) / dayDurationMs) * 100;
              const widthPct = Math.max(0.35, ((ev.endTime - ev.startTime) / dayDurationMs) * 100);
              const isCurrent = activeEv?.id === ev.id;

              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => seekTo(ev.startTime)}
                  onMouseEnter={() => setHoveredEvent(ev)}
                  onMouseLeave={() =>
                    setHoveredEvent((prev) => (prev?.id === ev.id ? null : prev))
                  }
                  className={`absolute top-2 bottom-2 rounded-md border transition-all cursor-pointer overflow-hidden flex items-center justify-center ${getEventBlockColor(
                    ev
                  )} ${isCurrent ? 'ring-2 ring-white z-10 brightness-110' : 'opacity-90 hover:opacity-100 hover:z-10'}`}
                  style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  aria-label={`${ev.label} ${formatTimeShort(ev.startTime)}`}
                >
                  {widthPct > 2.2 && ev.type === 'website' && ev.domain && (
                    <img
                      src={getDomainFavicon(ev.domain)}
                      alt=""
                      className="w-3.5 h-3.5 rounded-xs shrink-0 pointer-events-none"
                    />
                  )}
                </button>
              );
            })}

            {/* Moving Playhead */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)] z-20 pointer-events-none"
              style={{ left: `${progressPercent}%` }}
            >
              <div className="w-3 h-3 rounded-full bg-[#4EECD3] border-2 border-white -translate-x-[5px] -translate-y-0.5 shadow" />
            </div>
          </div>

          {/* Draggable Full-Width Scrub Slider */}
          <input
            type="range"
            min={dayStartMs}
            max={dayEndMs}
            step={1000}
            value={Math.round(currentTimeMs)}
            onChange={(e) => seekTo(Number(e.target.value))}
            aria-label="Replay timeline scrubber"
            className="w-full accent-[#4EECD3] cursor-pointer h-2 bg-slate-800 rounded-lg"
          />

          {/* Hover Preview Bar */}
          <div className="min-h-[22px] text-xs text-slate-300 flex items-center justify-between gap-2">
            {hoveredEvent ? (
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                {hoveredEvent.domain && (
                  <img
                    src={getDomainFavicon(hoveredEvent.domain)}
                    alt=""
                    className="w-3.5 h-3.5 rounded-xs"
                  />
                )}
                <strong className="text-white">{hoveredEvent.label}</strong>
                <span className="text-slate-400">
                  {formatTimeShort(hoveredEvent.startTime)} – {formatTimeShort(hoveredEvent.endTime)}
                </span>
                <span className="text-[#4EECD3] font-bold">
                  ({formatDuration(hoveredEvent.duration)})
                </span>
                {hoveredEvent.pageTitle && (
                  <span className="text-slate-400 truncate max-w-md">
                    · {hoveredEvent.pageTitle}
                  </span>
                )}
              </div>
            ) : (
              <span className="text-[11px] text-slate-500 font-mono">
                Click any block or drag the scrubber to seek · Space = Play/Pause · ←/→ = Prev/Next Session
              </span>
            )}
          </div>
        </div>

        {/* Media Player Controls + Speed & Compression Selector */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pt-3 border-t border-slate-800/80">
          {/* Transport Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={replayFromBeginning}
              className="p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-slate-200 transition-colors cursor-pointer"
              title="Replay from beginning"
              aria-label="Replay from beginning"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={previousSession}
              className="p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-slate-200 transition-colors cursor-pointer"
              title="Previous session (Left Arrow)"
              aria-label="Previous session"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={isPlaying ? pause : play}
              disabled={events.length === 0}
              className="px-5 py-2.5 rounded-xl bg-[#4EECD3] hover:bg-[#38dcc2] disabled:bg-slate-800 disabled:text-slate-500 text-[#0c2420] text-xs font-extrabold flex items-center gap-2 shadow-lg shadow-[#4EECD3]/20 transition-all cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-current" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>{isFinished ? 'Replay' : 'Play'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={stop}
              className="p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-slate-200 transition-colors cursor-pointer"
              title="Stop and reset"
              aria-label="Stop"
            >
              <Square className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={nextSession}
              className="p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-slate-200 transition-colors cursor-pointer"
              title="Next session (Right Arrow)"
              aria-label="Next session"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          {/* Speed Pills & Options */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-xl bg-slate-950/80 border border-slate-800 p-1">
              <span className="text-[10px] font-mono text-slate-400 px-2">Speed</span>
              {SPEED_OPTIONS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeed(sp)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                    speed === sp
                      ? 'bg-[#4EECD3] text-[#0c2420]'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>

            <label className="flex items-center gap-1.5 text-[11px] text-slate-300 bg-slate-950/80 border border-slate-800 px-2.5 py-1.5 rounded-xl">
              <span className="text-slate-400">Rate:</span>
              <select
                value={baseRateSecPerSec}
                onChange={(e) => setBaseRateSecPerSec(Number(e.target.value))}
                className="bg-transparent text-white font-mono text-[11px] focus:outline-hidden cursor-pointer"
              >
                <option value={30} className="bg-slate-900">30s / sec</option>
                <option value={120} className="bg-slate-900">2m / sec</option>
                <option value={300} className="bg-slate-900">5m / sec</option>
                <option value={600} className="bg-slate-900">10m / sec</option>
              </select>
            </label>

            <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={skipEmptyGaps}
                onChange={(e) => setSkipEmptyGaps(e.target.checked)}
                className="accent-[#4EECD3] cursor-pointer"
              />
              <span>Skip long unrecorded gaps</span>
            </label>
          </div>
        </div>
      </div>

      {/* 2. End-of-Replay Summary Banner (when finished or toggled open) */}
      {(isFinished || showSummaryOverride) && (
        <div className="rounded-2xl bg-gradient-to-r from-slate-900/90 via-slate-900/80 to-emerald-950/30 border border-[#4EECD3]/40 p-5 shadow-lg space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-6 h-6 text-[#4EECD3]" />
              <div>
                <h3 className="text-base font-extrabold text-white">
                  Replay Statistics · {formatDateLong(dateKey)}
                </h3>
                <p className="text-xs text-slate-300">
                  Complete chronological summary of tracked browsing activity and context switches.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={replayFromBeginning}
              className="px-4 py-2 rounded-xl bg-[#4EECD3] hover:bg-[#38dcc2] text-[#0c2420] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay Again</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-[10px] text-slate-400">Total Active Time</div>
              <div className="text-base font-extrabold font-mono text-white mt-0.5">
                {formatDuration(endSummary.totalActiveTime)}
              </div>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-[10px] text-slate-400">Visits / Websites</div>
              <div className="text-base font-extrabold font-mono text-white mt-0.5">
                {endSummary.totalVisits} / {endSummary.websitesVisited}
              </div>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-[10px] text-emerald-400">Productive Time</div>
              <div className="text-base font-extrabold font-mono text-emerald-300 mt-0.5">
                {formatDuration(endSummary.productiveTime)}
              </div>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-[10px] text-rose-400">Distraction Time</div>
              <div className="text-base font-extrabold font-mono text-rose-300 mt-0.5">
                {formatDuration(endSummary.distractingTime)}
              </div>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-[10px] text-slate-400">Context Switches</div>
              <div className="text-base font-extrabold font-mono text-sky-300 mt-0.5">
                {endSummary.contextSwitches}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-[10px] text-slate-400 flex items-center gap-1">
                <Timer className="w-3 h-3 text-amber-400" />
                <span>Longest Session</span>
              </div>
              <div className="font-bold text-white mt-1 truncate">
                {endSummary.longestSession
                  ? `${endSummary.longestSession.websiteName} (${formatDuration(
                      endSummary.longestSession.duration
                    )})`
                  : '—'}
              </div>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-[10px] text-slate-400 flex items-center gap-1">
                <Award className="w-3 h-3 text-[#4EECD3]" />
                <span>Most Visited Website</span>
              </div>
              <div className="font-bold text-white mt-1">
                {endSummary.mostVisitedWebsite
                  ? `${endSummary.mostVisitedWebsite.websiteName} (${endSummary.mostVisitedWebsite.visits} visits)`
                  : '—'}
              </div>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-[10px] text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3 text-sky-400" />
                <span>Most Time-Consuming</span>
              </div>
              <div className="font-bold text-white mt-1">
                {endSummary.mostTimeWebsite
                  ? `${endSummary.mostTimeWebsite.websiteName} (${formatDuration(
                      endSummary.mostTimeWebsite.totalTime
                    )})`
                  : '—'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Live Replay Information Panel & Cumulative Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Active Activity Card */}
        <div className="lg:col-span-6 rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#4EECD3] font-bold">
                Live Replay State · {formatTimeShort(currentTimeMs)}
              </span>
              {activeEv?.type === 'website' && activeEv.category && (
                <Badge category={activeEv.category} size="sm" />
              )}
            </div>

            {activeEv?.type === 'website' && activeEv.domain ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                    <img
                      src={getDomainFavicon(activeEv.domain)}
                      alt={activeEv.websiteName || activeEv.domain}
                      className="w-7 h-7 rounded"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xl font-extrabold text-white truncate">
                      {activeEv.websiteName}
                    </h3>
                    <div className="text-xs font-mono text-slate-400 truncate">
                      {activeEv.domain} · Visit #{activeEv.visitNumber}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-950/65 border border-slate-800/80 p-3 text-xs text-slate-200">
                  <div className="text-[10px] font-mono text-slate-400 mb-0.5">Page Title</div>
                  <div className="font-medium truncate">{activeEv.pageTitle || activeEv.domain}</div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-slate-950/65 border border-slate-800/80 p-3">
                    <div className="text-[10px] text-slate-400">Session Elapsed</div>
                    <div className="text-base font-extrabold font-mono text-[#4EECD3] mt-0.5">
                      {formatTimer(telemetry.activeEventElapsedSeconds)}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-950/65 border border-slate-800/80 p-3">
                    <div className="text-[10px] text-slate-400">Session Total Window</div>
                    <div className="text-sm font-bold font-mono text-white mt-1">
                      {formatTimeShort(activeEv.startTime)} – {formatTimeShort(activeEv.endTime)}
                    </div>
                  </div>
                </div>
              </div>
            ) : activeEv?.type === 'idle' ? (
              <div className="py-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                  <Coffee className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-amber-300">User Idle</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{activeEv.label}</p>
                  <p className="text-xs font-mono text-slate-300 mt-1.5">
                    Idle elapsed: {formatTimer(telemetry.activeEventElapsedSeconds)} /{' '}
                    {formatDuration(activeEv.duration)}
                  </p>
                </div>
              </div>
            ) : activeEv?.type === 'unfocused' ? (
              <div className="py-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-700/30 border border-slate-600/40 flex items-center justify-center text-slate-300 shrink-0">
                  <EyeOff className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white">Browser Window Unfocused</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{activeEv.label}</p>
                  <p className="text-xs font-mono text-slate-300 mt-1.5">
                    Duration: {formatDuration(activeEv.duration)}
                  </p>
                </div>
              </div>
            ) : activeEv?.type === 'paused' ? (
              <div className="py-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400 shrink-0">
                  <PauseCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-orange-300">Tracking Paused</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{activeEv.label}</p>
                  <p className="text-xs font-mono text-slate-300 mt-1.5">
                    Paused duration: {formatDuration(activeEv.duration)}
                  </p>
                </div>
              </div>
            ) : (
              <div className="py-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-800/70 border border-slate-700/60 flex items-center justify-center text-slate-400 shrink-0">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-200">Unrecorded Time Interval</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    No active browser session or explicit idle event was recorded at{' '}
                    {formatTimeShort(currentTimeMs)}.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Cumulative Stats So Far Card */}
        <div className="lg:col-span-6 rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-5 shadow-lg space-y-4">
          <div className="text-[10px] font-mono uppercase tracking-widest text-sky-400 font-bold">
            Cumulative Totals Up To {formatTimeShort(currentTimeMs)}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-slate-950/65 border border-slate-800/80 p-3">
              <div className="text-[10px] text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3 text-sky-400" />
                <span>Active Time So Far</span>
              </div>
              <div className="text-lg font-extrabold font-mono text-white mt-0.5">
                {formatDuration(telemetry.activeSecondsSoFar)}
              </div>
            </div>

            <div className="rounded-xl bg-slate-950/65 border border-slate-800/80 p-3">
              <div className="text-[10px] text-slate-400 flex items-center gap-1">
                <Globe className="w-3 h-3 text-[#4EECD3]" />
                <span>Websites Visited</span>
              </div>
              <div className="text-lg font-extrabold font-mono text-white mt-0.5">
                {telemetry.websitesVisitedSoFar}
              </div>
            </div>

            <div className="rounded-xl bg-slate-950/65 border border-slate-800/80 p-3 col-span-2 sm:col-span-1">
              <div className="text-[10px] text-slate-400 flex items-center gap-1">
                <Layers className="w-3 h-3 text-sky-300" />
                <span>Total Visits</span>
              </div>
              <div className="text-lg font-extrabold font-mono text-white mt-0.5">
                {telemetry.totalVisitsSoFar}
              </div>
            </div>
          </div>

          {/* Live Category Breakdown */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-emerald-400 flex items-center gap-1">
                <Zap className="w-3 h-3" /> Prod: {formatDuration(telemetry.productiveSecondsSoFar)}
              </span>
              <span className="text-sky-400">
                Neutral: {formatDuration(telemetry.neutralSecondsSoFar)}
              </span>
              <span className="text-rose-400 flex items-center gap-1">
                <Flame className="w-3 h-3" /> Dist: {formatDuration(telemetry.distractingSecondsSoFar)}
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden flex">
              {telemetry.activeSecondsSoFar > 0 && (
                <>
                  <div
                    className="h-full bg-emerald-500 transition-all duration-150"
                    style={{
                      width: `${
                        (telemetry.productiveSecondsSoFar / telemetry.activeSecondsSoFar) * 100
                      }%`,
                    }}
                  />
                  <div
                    className="h-full bg-sky-500 transition-all duration-150"
                    style={{
                      width: `${
                        (telemetry.neutralSecondsSoFar / telemetry.activeSecondsSoFar) * 100
                      }%`,
                    }}
                  />
                  <div
                    className="h-full bg-rose-500 transition-all duration-150"
                    style={{
                      width: `${
                        (telemetry.distractingSecondsSoFar / telemetry.activeSecondsSoFar) * 100
                      }%`,
                    }}
                  />
                </>
              )}
            </div>

            <div className="text-[11px] font-mono text-slate-400">
              Context switches so far: <strong className="text-white">{telemetry.contextSwitchesSoFar}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Filterable Replay Event List */}
      <div className="rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-5 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white">Replay Event List</h3>
            <p className="text-xs text-slate-400">
              Click any event to seek directly to that moment in the day&apos;s replay.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'All Events' },
                { id: 'productive', label: 'Productive' },
                { id: 'neutral', label: 'Neutral' },
                { id: 'distracting', label: 'Distracting' },
                { id: 'idle', label: 'Idle Time' },
                { id: 'paused', label: 'Pauses' },
              ] as { id: ReplayEventFilter; label: string }[]
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setEventFilter(f.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                  eventFilter === f.id
                    ? 'bg-[#4EECD3] text-[#0c2420] border-[#4EECD3]'
                    : 'bg-slate-950/70 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
          {filteredEvents.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No events match the selected filter on this date.
            </div>
          ) : (
            filteredEvents.map((ev) => {
              const isCurrent = activeEv?.id === ev.id;
              const isPast = ev.endTime < currentTimeMs;

              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => seekTo(ev.startTime)}
                  className={`w-full text-left rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-[#4EECD3]/12 border-[#4EECD3] shadow-md'
                      : isPast
                      ? 'bg-slate-950/40 border-slate-800/60 opacity-75 hover:opacity-100'
                      : 'bg-slate-950/75 border-slate-800/80 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-[11px] font-mono text-slate-400 shrink-0 w-32">
                      {formatTimeShort(ev.startTime)} – {formatTimeShort(ev.endTime)}
                    </span>

                    {ev.type === 'website' && ev.domain ? (
                      <img
                        src={getDomainFavicon(ev.domain)}
                        alt=""
                        className="w-4 h-4 rounded-xs shrink-0"
                      />
                    ) : ev.type === 'idle' ? (
                      <Coffee className="w-4 h-4 text-amber-400 shrink-0" />
                    ) : ev.type === 'unfocused' ? (
                      <EyeOff className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                      <PauseCircle className="w-4 h-4 text-orange-400 shrink-0" />
                    )}

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white truncate">{ev.label}</span>
                        {ev.type === 'website' && ev.category && (
                          <Badge category={ev.category} size="sm" />
                        )}
                        {isCurrent && (
                          <span className="px-1.5 py-0.5 rounded bg-[#4EECD3] text-[#0c2420] text-[9px] font-extrabold">
                            NOW
                          </span>
                        )}
                      </div>
                      {ev.pageTitle && (
                        <div className="text-[11px] text-slate-400 truncate max-w-md">
                          {ev.pageTitle}
                        </div>
                      )}
                    </div>
                  </div>

                  <span className="text-xs font-mono font-bold text-slate-200 shrink-0">
                    {formatDuration(ev.duration)}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
