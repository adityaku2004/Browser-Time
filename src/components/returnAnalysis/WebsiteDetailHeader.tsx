import React, { useState } from 'react';
import { WebsiteMonthlyStats } from '../../types';
import { formatDuration, getDomainFavicon } from '../../utils/formatters';
import { formatShortDate, formatTimeOfDay } from '../../services/websiteReturnService';
import { Badge } from '../common/Badge';
import {
  Clock,
  Repeat,
  Timer,
  Maximize2,
  Minimize2,
  CalendarDays,
  CalendarCheck,
  TrendingUp,
  TrendingDown,
  Tag,
  Plus,
} from 'lucide-react';

interface WebsiteDetailHeaderProps {
  stats: WebsiteMonthlyStats;
  monthLabel: string;
  customTag?: string;
  onAssignCustomTag: (domain: string, tag: string) => void;
}

export const WebsiteDetailHeader: React.FC<WebsiteDetailHeaderProps> = ({
  stats,
  monthLabel,
  customTag,
  onAssignCustomTag,
}) => {
  const [editingTag, setEditingTag] = useState(false);
  const [tagDraft, setTagDraft] = useState(customTag || '');

  const timeDelta =
    stats.prevMonthTotalTime > 0
      ? Math.round(
          ((stats.totalTime - stats.prevMonthTotalTime) / stats.prevMonthTotalTime) * 100
        )
      : null;

  const visitsDelta =
    stats.prevMonthVisitCount > 0
      ? Math.round(
          ((stats.visitCount - stats.prevMonthVisitCount) / stats.prevMonthVisitCount) * 100
        )
      : null;

  const activeDaysDelta = stats.activeDays - stats.prevMonthActiveDays;

  const renderDelta = (delta: number | null, suffix: string) => {
    if (delta === null) {
      return <span className="text-[10px] text-slate-500">No prior month baseline</span>;
    }
    const positive = delta >= 0;
    return (
      <span
        className={`inline-flex items-center gap-1 text-[10px] font-semibold ${
          positive ? 'text-emerald-400' : 'text-rose-400'
        }`}
      >
        {positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
        {positive ? `+${delta}${suffix}` : `${delta}${suffix}`} vs prev month
      </span>
    );
  };

  const handleSaveTag = (e: React.FormEvent) => {
    e.preventDefault();
    onAssignCustomTag(stats.domain, tagDraft.trim());
    setEditingTag(false);
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-slate-950/90 border border-slate-800/90 p-5 shadow-xl backdrop-blur-xl space-y-5">
      {/* Top Site Identity Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700/70 flex items-center justify-center shrink-0 shadow-inner">
            <img
              src={getDomainFavicon(stats.domain)}
              alt={stats.name}
              className="w-6 h-6 rounded"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-extrabold text-white tracking-tight">
                {stats.name}
              </h2>
              <Badge category={stats.category} size="sm" />
              {customTag && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-sky-500/15 border border-sky-500/30 text-sky-300">
                  <Tag className="w-2.5 h-2.5" />
                  {customTag}
                </span>
              )}
            </div>
            <div className="text-xs font-mono text-slate-400 mt-0.5">
              {stats.domain} · {monthLabel} Return Analytics
            </div>
          </div>
        </div>

        {/* Custom Category Tag Assigner */}
        <div className="flex items-center gap-2">
          {editingTag ? (
            <form onSubmit={handleSaveTag} className="flex items-center gap-1.5">
              <input
                type="text"
                value={tagDraft}
                onChange={(e) => setTagDraft(e.target.value)}
                placeholder="e.g. Engineering, Research"
                className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:outline-hidden focus:border-sky-400 w-40"
              />
              <button
                type="submit"
                className="px-2.5 py-1 rounded-lg bg-sky-500 text-slate-950 text-xs font-bold cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditingTag(false)}
                className="px-2 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs cursor-pointer"
              >
                Cancel
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setTagDraft(customTag || '');
                setEditingTag(true);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-950/70 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-300 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-sky-400" />
              <span>{customTag ? 'Edit Custom Tag' : 'Add Custom Category'}</span>
            </button>
          )}
        </div>
      </div>

      {/* 8 Analytical KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800/80">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
            <span>Total Time</span>
            <Clock className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="text-xl font-extrabold text-white font-mono mt-1">
            {formatDuration(stats.totalTime)}
          </div>
          <div className="mt-1">{renderDelta(timeDelta, '%')}</div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800/80">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
            <span>Total Visits</span>
            <Repeat className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-extrabold text-white font-mono mt-1">
            {stats.visitCount}
          </div>
          <div className="mt-1">{renderDelta(visitsDelta, '%')}</div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800/80">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
            <span>Avg Visit Duration</span>
            <Timer className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl font-extrabold text-white font-mono mt-1">
            {formatDuration(stats.averageVisitDuration)}
          </div>
          <div className="mt-1 text-[10px] text-slate-400">
            Prev: {formatDuration(stats.prevMonthVisitCount > 0 ? Math.round(stats.prevMonthTotalTime / stats.prevMonthVisitCount) : 0)}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800/80">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
            <span>Active Days</span>
            <CalendarDays className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="text-xl font-extrabold text-white font-mono mt-1">
            {stats.activeDays}
          </div>
          <div className="mt-1">
            <span
              className={`text-[10px] font-semibold ${
                activeDaysDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {activeDaysDelta >= 0 ? `+${activeDaysDelta}` : activeDaysDelta} days vs prev month
            </span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800/80">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
            <span>Longest Visit</span>
            <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-base font-bold text-white font-mono mt-1">
            {formatDuration(stats.longestVisit)}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800/80">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
            <span>Shortest Visit</span>
            <Minimize2 className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="text-base font-bold text-white font-mono mt-1">
            {formatDuration(stats.shortestVisit)}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800/80">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
            <span>First Visit</span>
            <CalendarCheck className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="text-sm font-bold text-white font-mono mt-1">
            {stats.firstVisit
              ? `${formatShortDate(stats.firstVisit)}, ${formatTimeOfDay(stats.firstVisit)}`
              : '—'}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800/80">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
            <span>Last Visit</span>
            <CalendarCheck className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-sm font-bold text-white font-mono mt-1">
            {stats.lastVisited
              ? `${formatShortDate(stats.lastVisited)}, ${formatTimeOfDay(stats.lastVisited)}`
              : '—'}
          </div>
        </div>
      </div>
    </div>
  );
};
