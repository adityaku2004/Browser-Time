import React, { useEffect } from 'react';
import { TimelineSessionSegment, WebsiteDailyStats } from '../../types';
import { formatDuration, getDomainFavicon } from '../../utils/formatters';
import { formatTimeOfDay, getSiteDisplayName } from '../../services/websiteReturnService';
import { Badge } from '../common/Badge';
import { X, Clock, Calendar, ArrowRight, Hash } from 'lucide-react';

interface VisitDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  day: WebsiteDailyStats | null;
  selectedSession: TimelineSessionSegment | null;
  onSelectSession: (seg: TimelineSessionSegment) => void;
}

export const VisitDetailModal: React.FC<VisitDetailModalProps> = ({
  isOpen,
  onClose,
  day,
  selectedSession,
  onSelectSession,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || !day) return null;

  const siteName = getSiteDisplayName(day.domain);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#16181D] border border-[#2B2F3A] shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-[#1B1E25]">
          <div className="flex items-center gap-3">
            <img
              src={getDomainFavicon(day.domain)}
              alt={siteName}
              className="w-6 h-6 rounded"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
            <div>
              <h3 className="text-base font-bold text-white">
                {siteName} — {day.dayLabel} ({day.weekdayLabel})
              </h3>
              <p className="text-xs font-mono text-slate-400">
                {day.domain} · {formatDuration(day.totalTime)} across {day.visitCount} visits
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Day Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
              <div className="text-slate-400 text-[11px]">Total Time</div>
              <div className="font-mono font-bold text-emerald-400 text-sm mt-0.5">
                {formatDuration(day.totalTime)}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
              <div className="text-slate-400 text-[11px]">Visits</div>
              <div className="font-mono font-bold text-white text-sm mt-0.5">
                {day.visitCount}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
              <div className="text-slate-400 text-[11px]">Avg Visit</div>
              <div className="font-mono font-bold text-sky-400 text-sm mt-0.5">
                {formatDuration(day.averageVisitDuration)}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
              <div className="text-slate-400 text-[11px]">First Visit</div>
              <div className="font-mono font-semibold text-white text-sm mt-0.5">
                {day.firstVisitTime ? formatTimeOfDay(day.firstVisitTime) : '—'}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 col-span-2 sm:col-span-1">
              <div className="text-slate-400 text-[11px]">Last Visit</div>
              <div className="font-mono font-semibold text-white text-sm mt-0.5">
                {day.lastVisitTime ? formatTimeOfDay(day.lastVisitTime) : '—'}
              </div>
            </div>
          </div>

          {/* Active Session Detail Card */}
          {selectedSession && (
            <div className="rounded-xl bg-slate-900/80 border border-sky-500/35 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-sky-500/20 text-sky-300 text-xs font-mono font-bold">
                    Visit #{selectedSession.visitNumber}
                  </span>
                  <Badge category={selectedSession.category} size="sm" />
                  {(selectedSession.continuesFromPrevDay ||
                    selectedSession.continuesPastMidnight) && (
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-mono">
                      Crosses Midnight
                    </span>
                  )}
                </div>
                <span className="text-sm font-mono font-bold text-emerald-400">
                  {formatDuration(selectedSession.duration)} full session
                </span>
              </div>

              <div className="text-sm font-semibold text-white">
                {selectedSession.title}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                  <div className="text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-sky-400" />
                    Date
                  </div>
                  <div className="font-mono font-semibold text-white mt-0.5">
                    {day.dayLabel}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                  <div className="text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-emerald-400" />
                    Start
                  </div>
                  <div className="font-mono font-semibold text-white mt-0.5">
                    {formatTimeOfDay(selectedSession.startTime)}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                  <div className="text-slate-400 flex items-center gap-1">
                    <ArrowRight className="w-3 h-3 text-amber-400" />
                    End
                  </div>
                  <div className="font-mono font-semibold text-white mt-0.5">
                    {formatTimeOfDay(selectedSession.endTime)}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                  <div className="text-slate-400 flex items-center gap-1">
                    <Hash className="w-3 h-3 text-sky-400" />
                    On This Day
                  </div>
                  <div className="font-mono font-semibold text-white mt-0.5">
                    {formatDuration(selectedSession.segmentDuration)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Full Day Sessions List */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
              All Visits on {day.dayLabel} ({day.sessions.length})
            </h4>

            {day.sessions.length === 0 ? (
              <div className="py-8 text-center rounded-xl bg-slate-950/50 border border-slate-800/70 text-xs text-slate-400">
                No visits recorded for {day.domain} on {day.dayLabel}.
              </div>
            ) : (
              <div className="space-y-2">
                {day.sessions.map((seg) => {
                  const isCurrent =
                    selectedSession?.id === seg.id &&
                    selectedSession?.segmentStartTime === seg.segmentStartTime;
                  return (
                    <button
                      key={`${seg.id}-${seg.segmentStartTime}`}
                      type="button"
                      onClick={() => onSelectSession(seg)}
                      className={`w-full text-left p-3 rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                        isCurrent
                          ? 'bg-sky-500/15 border-sky-500/40'
                          : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-900'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono font-bold text-sky-300">
                            #{seg.visitNumber}
                          </span>
                          <span className="text-xs font-semibold text-white truncate">
                            {seg.title}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                          {formatTimeOfDay(seg.segmentStartTime)} –{' '}
                          {formatTimeOfDay(seg.segmentEndTime)}
                          {seg.continuesFromPrevDay && ' (continued from prev day)'}
                          {seg.continuesPastMidnight && ' (continues past midnight)'}
                        </div>
                      </div>

                      <div className="text-xs font-mono font-bold text-emerald-400 shrink-0">
                        {formatDuration(seg.segmentDuration)}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
