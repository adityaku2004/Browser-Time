import React, { useMemo, useState } from 'react';
import {
  BrowsingSession,
  CalendarWebsiteSortOption,
  DailyBrowsingSummary,
  DailyWebsiteStats,
} from '../../types';
import { formatDuration, getDomainFavicon } from '../../utils/formatters';
import {
  formatDateLong,
  formatTimeShort,
  getWebsitesVisitedOnDate,
} from '../../services/calendarReplayService';
import { getSiteDisplayName } from '../../services/websiteReturnService';
import { Badge } from '../common/Badge';
import {
  ArrowRight,
  ArrowUpDown,
  CalendarX,
  Clock,
  Eye,
  Flame,
  Globe,
  History,
  Layers,
  Play,
  Sparkles,
  Timer,
  X,
} from 'lucide-react';

interface DailyDetailsPanelProps {
  summary: DailyBrowsingSummary;
  onReplayDay: (dateKey: string, seekStartMs?: number) => void;
  onInspectSiteAcrossMonth: (domain: string) => void;
}

function getCategoryBorderColor(category: BrowsingSession['category']): string {
  switch (category) {
    case 'productive':
      return 'border-l-emerald-500';
    case 'distracting':
      return 'border-l-rose-500';
    case 'neutral':
    default:
      return 'border-l-sky-500';
  }
}

export const DailyDetailsPanel: React.FC<DailyDetailsPanelProps> = ({
  summary,
  onReplayDay,
  onInspectSiteAcrossMonth,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'timeline'>('overview');
  const [sortBy, setSortBy] = useState<CalendarWebsiteSortOption>('time');
  const [selectedSiteDomain, setSelectedSiteDomain] = useState<string | null>(null);
  const [selectedSession, setSelectedSession] = useState<BrowsingSession | null>(null);
  const [groupConsecutive, setGroupConsecutive] = useState<boolean>(false);

  const websiteRows: DailyWebsiteStats[] = useMemo(() => {
    return getWebsitesVisitedOnDate(summary.date, [], {}, sortBy, summary.sessions);
  }, [summary.date, summary.sessions, sortBy]);

  const inspectedWebsite = useMemo(() => {
    if (!selectedSiteDomain) return null;
    return websiteRows.find((w) => w.domain === selectedSiteDomain) || null;
  }, [websiteRows, selectedSiteDomain]);

  // Optional consecutive-switch grouping while keeping individual sessions intact by default
  const displayedSessions = useMemo(() => {
    if (!groupConsecutive || summary.sessions.length <= 1) {
      return summary.sessions;
    }

    const grouped: (BrowsingSession & { mergedCount?: number })[] = [];
    for (const s of summary.sessions) {
      const prev = grouped[grouped.length - 1];
      if (
        prev &&
        prev.domain === s.domain &&
        s.startTime - prev.endTime <= 3 * 60 * 1000
      ) {
        prev.endTime = s.endTime;
        prev.duration += s.duration;
        prev.nextDomain = s.nextDomain;
        prev.mergedCount = (prev.mergedCount || 1) + 1;
      } else {
        grouped.push({ ...s, mergedCount: 1 });
      }
    }
    return grouped;
  }, [summary.sessions, groupConsecutive]);

  const activeSessionDetail =
    selectedSession && selectedSession.startTime >= 0
      ? summary.sessions.find((s) => s.id === selectedSession.id) || selectedSession
      : null;

  return (
    <div className="rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-5 shadow-lg shadow-black/20 flex flex-col gap-5">
      {/* Header + Prominent Replay This Day CTA */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#4EECD3] font-bold">
            Selected Date Activity
          </span>
          <h3 className="text-lg font-extrabold text-white mt-0.5">
            {formatDateLong(summary.date)}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {summary.totalActiveTime > 0
              ? `${summary.websitesVisited} websites visited across ${summary.totalVisits} recorded visits`
              : 'No recorded browsing activity on this date'}
          </p>
        </div>

        <button
          type="button"
          disabled={summary.totalVisits === 0}
          onClick={() => onReplayDay(summary.date)}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all shrink-0 ${
            summary.totalVisits > 0
              ? 'bg-[#4EECD3] hover:bg-[#38dcc2] text-[#0c2420] shadow-lg shadow-[#4EECD3]/20 cursor-pointer'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }`}
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Replay This Day</span>
        </button>
      </div>

      {summary.totalActiveTime === 0 ? (
        <div className="py-10 text-center space-y-2">
          <CalendarX className="w-9 h-9 text-slate-600 mx-auto" />
          <div className="text-sm font-bold text-white">No Activity Recorded</div>
          <p className="text-xs text-slate-400 max-w-xs mx-auto">
            Select another highlighted date on the calendar or browse active tabs to log visits for this day.
          </p>
        </div>
      ) : (
        <>
          {/* 9-Metric Daily Summary Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-slate-950/60 border border-slate-800/70 p-3">
              <div className="text-[10px] text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3 text-sky-400" />
                <span>Total Browsing Time</span>
              </div>
              <div className="text-base font-extrabold font-mono text-white mt-1">
                {formatDuration(summary.totalActiveTime)}
              </div>
            </div>

            <div className="rounded-xl bg-slate-950/60 border border-slate-800/70 p-3">
              <div className="text-[10px] text-slate-400 flex items-center gap-1">
                <Globe className="w-3 h-3 text-[#4EECD3]" />
                <span>Websites Visited</span>
              </div>
              <div className="text-base font-extrabold font-mono text-white mt-1">
                {summary.websitesVisited}
              </div>
            </div>

            <div className="rounded-xl bg-slate-950/60 border border-slate-800/70 p-3">
              <div className="text-[10px] text-slate-400 flex items-center gap-1">
                <Layers className="w-3 h-3 text-sky-300" />
                <span>Total Visits</span>
              </div>
              <div className="text-base font-extrabold font-mono text-white mt-1">
                {summary.totalVisits}
              </div>
            </div>

            <div className="rounded-xl bg-emerald-500/5 border border-emerald-500/25 p-3">
              <div className="text-[10px] text-emerald-400 font-semibold">Productive Time</div>
              <div className="text-sm font-bold font-mono text-white mt-1">
                {formatDuration(summary.productiveTime)}
              </div>
            </div>

            <div className="rounded-xl bg-sky-500/5 border border-sky-500/25 p-3">
              <div className="text-[10px] text-sky-400 font-semibold">Neutral Time</div>
              <div className="text-sm font-bold font-mono text-white mt-1">
                {formatDuration(summary.neutralTime)}
              </div>
            </div>

            <div className="rounded-xl bg-rose-500/5 border border-rose-500/25 p-3">
              <div className="text-[10px] text-rose-400 font-semibold flex items-center gap-1">
                <Flame className="w-3 h-3" />
                <span>Distracting Time</span>
              </div>
              <div className="text-sm font-bold font-mono text-white mt-1">
                {formatDuration(summary.distractingTime)}
              </div>
            </div>

            <div className="rounded-xl bg-slate-950/60 border border-slate-800/70 p-3">
              <div className="text-[10px] text-slate-400">First Activity</div>
              <div className="text-xs font-bold font-mono text-slate-200 mt-1">
                {summary.firstActivityTime ? formatTimeShort(summary.firstActivityTime) : '—'}
              </div>
            </div>

            <div className="rounded-xl bg-slate-950/60 border border-slate-800/70 p-3">
              <div className="text-[10px] text-slate-400">Last Activity</div>
              <div className="text-xs font-bold font-mono text-slate-200 mt-1">
                {summary.lastActivityTime ? formatTimeShort(summary.lastActivityTime) : '—'}
              </div>
            </div>

            <div className="rounded-xl bg-slate-950/60 border border-slate-800/70 p-3 col-span-2 sm:col-span-1">
              <div className="text-[10px] text-slate-400 flex items-center gap-1">
                <Timer className="w-3 h-3 text-amber-400" />
                <span>Longest Session</span>
              </div>
              <div className="text-xs font-bold font-mono text-white mt-1 truncate">
                {summary.longestSession
                  ? `${formatDuration(summary.longestSession.duration)} · ${summary.longestSession.websiteName}`
                  : '—'}
              </div>
            </div>
          </div>

          {/* Panel Section Switcher: Websites Visited vs Daily Timeline */}
          <div className="flex items-center justify-between gap-2 bg-slate-950/60 p-1 rounded-xl border border-slate-800/80">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-[#4EECD3] text-[#0c2420]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Websites Visited ({websiteRows.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('timeline')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'timeline'
                  ? 'bg-[#4EECD3] text-[#0c2420]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Daily Timeline ({summary.sessions.length})
            </button>
          </div>

          {/* TAB 1: WEBSITE LIST FOR SELECTED DATE */}
          {activeTab === 'overview' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-300">
                  Click a website for daily visit breakdown
                </span>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800 text-xs">
                  <ArrowUpDown className="w-3.5 h-3.5 text-sky-400" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as CalendarWebsiteSortOption)}
                    aria-label="Sort visited websites"
                    className="bg-transparent text-slate-200 text-xs font-medium focus:outline-hidden cursor-pointer"
                  >
                    <option value="time" className="bg-slate-900">Time spent</option>
                    <option value="visits" className="bg-slate-900">Number of visits</option>
                    <option value="avgDuration" className="bg-slate-900">Average duration</option>
                    <option value="firstVisit" className="bg-slate-900">First visit</option>
                    <option value="lastVisit" className="bg-slate-900">Last visit</option>
                    <option value="name" className="bg-slate-900">Website name</option>
                  </select>
                </div>
              </div>

              {/* Selected Website Daily Analytics Sub-panel */}
              {inspectedWebsite && (
                <div className="rounded-xl bg-sky-500/10 border border-sky-500/30 p-3.5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={getDomainFavicon(inspectedWebsite.domain)}
                        alt={inspectedWebsite.websiteName}
                        className="w-5 h-5 rounded"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white flex items-center gap-2">
                          <span className="truncate">{inspectedWebsite.websiteName}</span>
                          <Badge category={inspectedWebsite.category} size="sm" />
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 truncate">
                          {inspectedWebsite.domain} · Daily Website Analytics
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedSiteDomain(null)}
                      className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                      aria-label="Close daily website analytics"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="rounded-lg bg-slate-950/60 p-2">
                      <div className="text-[10px] text-slate-400">Total</div>
                      <div className="font-mono font-bold text-white">
                        {formatDuration(inspectedWebsite.totalTime)}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-950/60 p-2">
                      <div className="text-[10px] text-slate-400">Visits / Avg</div>
                      <div className="font-mono font-bold text-white">
                        {inspectedWebsite.visitCount} · {formatDuration(inspectedWebsite.averageVisitDuration)}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-950/60 p-2">
                      <div className="text-[10px] text-slate-400">Longest Visit</div>
                      <div className="font-mono font-bold text-white">
                        {formatDuration(inspectedWebsite.longestVisit)}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                    {inspectedWebsite.sessions.map((sess) => (
                      <div
                        key={sess.id}
                        className="flex items-center justify-between gap-2 text-[11px] bg-slate-950/50 rounded-lg px-2.5 py-1.5"
                      >
                        <div className="min-w-0 truncate text-slate-300">
                          <span className="font-mono text-sky-300 mr-1.5">
                            {formatTimeShort(sess.startTime)}–{formatTimeShort(sess.endTime)}
                          </span>
                          <span className="truncate">{sess.pageTitle}</span>
                        </div>
                        <span className="font-mono font-bold text-white shrink-0">
                          {formatDuration(sess.duration)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => onInspectSiteAcrossMonth(inspectedWebsite.domain)}
                    className="w-full py-1.5 px-3 rounded-lg bg-slate-950/80 hover:bg-slate-900 border border-slate-700 text-xs font-semibold text-[#4EECD3] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Highlight {inspectedWebsite.websiteName} Across Month</span>
                  </button>
                </div>
              )}

              {/* Scrollable Website List */}
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {websiteRows.map((site) => {
                  const isSiteActive = selectedSiteDomain === site.domain;
                  const sharePct = Math.max(
                    3,
                    Math.round((site.totalTime / Math.max(summary.totalActiveTime, 1)) * 100)
                  );
                  return (
                    <button
                      key={site.domain}
                      type="button"
                      onClick={() =>
                        setSelectedSiteDomain(isSiteActive ? null : site.domain)
                      }
                      className={`w-full text-left rounded-xl border p-3 transition-all cursor-pointer ${
                        isSiteActive
                          ? 'bg-sky-500/10 border-sky-400/60'
                          : 'bg-slate-950/55 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-slate-800/90 border border-slate-700/50 flex items-center justify-center shrink-0">
                            <img
                              src={getDomainFavicon(site.domain)}
                              alt={site.websiteName}
                              className="w-4 h-4 rounded-xs"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-bold text-white truncate">
                                {site.websiteName}
                              </span>
                              <Badge category={site.category} size="sm" />
                              {site.customTag && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-500/15 border border-orange-500/30 text-orange-300 font-mono">
                                  {site.customTag}
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] font-mono text-slate-400 truncate">
                              {site.domain}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-xs font-extrabold font-mono text-white">
                            {formatDuration(site.totalTime)}
                          </div>
                          <div className="text-[10px] font-mono text-slate-400">
                            {site.visitCount} {site.visitCount === 1 ? 'visit' : 'visits'}
                          </div>
                        </div>
                      </div>

                      <div className="mt-2 h-1 w-full rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            site.category === 'productive'
                              ? 'bg-emerald-500'
                              : site.category === 'distracting'
                              ? 'bg-rose-500'
                              : 'bg-sky-500'
                          }`}
                          style={{ width: `${sharePct}%` }}
                        />
                      </div>

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
                        <span>Avg: {formatDuration(site.averageVisitDuration)}</span>
                        <span>
                          {site.firstVisitTime ? formatTimeShort(site.firstVisitTime) : '—'} →{' '}
                          {site.lastVisitTime ? formatTimeShort(site.lastVisitTime) : '—'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: DAILY TIMELINE & SESSION DETAILS */}
          {activeTab === 'timeline' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-slate-400">
                  Click any session block for full context
                </span>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={groupConsecutive}
                    onChange={(e) => setGroupConsecutive(e.target.checked)}
                    className="accent-[#4EECD3] rounded cursor-pointer"
                  />
                  <span>Merge rapid switches (&lt;3m)</span>
                </label>
              </div>

              {/* Selected Session Details Drawer */}
              {activeSessionDetail && (
                <div className="rounded-xl bg-slate-950/90 border border-[#4EECD3]/40 p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Sparkles className="w-4 h-4 text-[#4EECD3] shrink-0" />
                      <span className="text-xs font-bold text-white truncate">
                        Session Details · Visit #{activeSessionDetail.visitNumber}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedSession(null)}
                      className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                      aria-label="Close session details"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <img
                      src={getDomainFavicon(activeSessionDetail.domain)}
                      alt={activeSessionDetail.websiteName}
                      className="w-5 h-5 rounded"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white flex items-center gap-2">
                        <span>{activeSessionDetail.websiteName}</span>
                        <Badge category={activeSessionDetail.category} size="sm" />
                      </div>
                      <div className="text-[11px] text-slate-300 truncate">
                        {activeSessionDetail.pageTitle}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
                    <div className="rounded-lg bg-slate-900/70 p-2">
                      <div className="text-[10px] text-slate-400">Start</div>
                      <div className="text-white font-bold">
                        {formatTimeShort(activeSessionDetail.startTime)}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-900/70 p-2">
                      <div className="text-[10px] text-slate-400">End</div>
                      <div className="text-white font-bold">
                        {formatTimeShort(activeSessionDetail.endTime)}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-900/70 p-2">
                      <div className="text-[10px] text-slate-400">Duration</div>
                      <div className="text-[#4EECD3] font-bold">
                        {formatDuration(activeSessionDetail.duration)}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
                    <span>
                      Prev:{' '}
                      <strong className="text-slate-200">
                        {activeSessionDetail.previousDomain
                          ? getSiteDisplayName(activeSessionDetail.previousDomain)
                          : 'Start of day'}
                      </strong>
                    </span>
                    <ArrowRight className="w-3 h-3 text-slate-600 hidden sm:inline" />
                    <span>
                      Next:{' '}
                      <strong className="text-slate-200">
                        {activeSessionDetail.nextDomain
                          ? getSiteDisplayName(activeSessionDetail.nextDomain)
                          : 'End of day'}
                      </strong>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onReplayDay(summary.date, activeSessionDetail.startTime)}
                    className="w-full py-1.5 px-3 rounded-lg bg-[#4EECD3] hover:bg-[#38dcc2] text-[#0c2420] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>Replay From {formatTimeShort(activeSessionDetail.startTime)}</span>
                  </button>
                </div>
              )}

              {/* Chronological Vertical Timeline */}
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {displayedSessions.map((sess) => {
                  const isSelected = activeSessionDetail?.id === sess.id;
                  const mergedCount = (sess as BrowsingSession & { mergedCount?: number }).mergedCount;

                  return (
                    <button
                      key={sess.id}
                      type="button"
                      onClick={() => setSelectedSession(isSelected ? null : sess)}
                      className={`w-full text-left rounded-xl border border-l-4 ${getCategoryBorderColor(
                        sess.category
                      )} p-3 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-sky-500/12 border-sky-400/70'
                          : 'bg-slate-950/55 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={getDomainFavicon(sess.domain)}
                            alt={sess.websiteName}
                            className="w-4 h-4 rounded-xs shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white flex items-center gap-1.5 flex-wrap">
                              <span>{sess.websiteName}</span>
                              {mergedCount && mergedCount > 1 && (
                                <span className="text-[10px] font-mono px-1.5 py-0.2 bg-slate-800 rounded text-slate-300">
                                  {mergedCount} visits merged
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate max-w-[230px]">
                              {sess.pageTitle}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-xs font-mono font-bold text-white">
                            {formatDuration(sess.duration)}
                          </div>
                          <div className="text-[10px] font-mono text-slate-400">
                            {formatTimeShort(sess.startTime)} – {formatTimeShort(sess.endTime)}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
