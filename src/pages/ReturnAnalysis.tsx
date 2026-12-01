import React, { useMemo, useState } from 'react';
import {
  ReturnSortOption,
  ReturnTimeframe,
  TimelineSessionSegment,
  WebsiteDailyStats,
} from '../types';
import { useTimeTracking } from '../hooks/useTimeTracking';
import {
  getMonthlyUsageStatistics,
  getMultiWebsiteComparison,
  getRangeBounds,
  getWebsiteMonthlyDailyStats,
  getWebsiteMonthlyStats,
  getWebsiteOverviewList,
  normalizeAndMergeVisits,
  toLocalDateKey,
} from '../services/websiteReturnService';
import { WebsiteOverviewList } from '../components/returnAnalysis/WebsiteOverviewList';
import { WebsiteDetailHeader } from '../components/returnAnalysis/WebsiteDetailHeader';
import { MonthlyWebsiteHeatmap } from '../components/returnAnalysis/MonthlyWebsiteHeatmap';
import { MonthlyUsageTimeline } from '../components/returnAnalysis/MonthlyUsageTimeline';
import { MonthlyUsageStatsCharts } from '../components/returnAnalysis/MonthlyUsageStatsCharts';
import { ReturnFrequencySection } from '../components/returnAnalysis/ReturnFrequencySection';
import { MultiWebsiteComparison } from '../components/returnAnalysis/MultiWebsiteComparison';
import { VisitDetailModal } from '../components/returnAnalysis/VisitDetailModal';
import { Calendar, ChevronLeft, ChevronRight, Globe, Repeat } from 'lucide-react';

export const ReturnAnalysis: React.FC = () => {
  const service = useTimeTracking();
  const trackedWebsites = service.getWebsites();
  const rawVisitHistory = service.getVisitHistory();
  const customCategories = service.getCustomCategoryTags();

  const now = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const [timeframe, setTimeframe] = useState<ReturnTimeframe>('monthly');
  const [focusedDateKey, setFocusedDateKey] = useState<string>(() => toLocalDateKey(now.getTime()));
  const [customStart, setCustomStart] = useState<string>(() => {
    const d = new Date(now.getFullYear(), now.getMonth(), 1);
    return toLocalDateKey(d.getTime());
  });
  const [customEnd, setCustomEnd] = useState<string>(() => toLocalDateKey(now.getTime()));

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<ReturnSortOption>('time');

  const [selectedDomain, setSelectedDomain] = useState<string>('');
  const [customCompareDomains, setCustomCompareDomains] = useState<string[] | null>(null);

  // Modal inspection state
  const [modalDay, setModalDay] = useState<WebsiteDailyStats | null>(null);
  const [modalSession, setModalSession] = useState<TimelineSessionSegment | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Normalize & merge real persisted visit history (5-min session-merge rule applied)
  const mergedVisits = useMemo(() => {
    return normalizeAndMergeVisits(rawVisitHistory);
  }, [rawVisitHistory]);

  const availableCustomTags = useMemo(() => {
    const set = new Set<string>();
    Object.keys(customCategories).forEach((domain) => {
      const t = customCategories[domain];
      if (t && t.trim()) set.add(t.trim());
    });
    return Array.from(set).sort();
  }, [customCategories]);

  // Active timeframe bounds
  const rangeBounds = useMemo(() => {
    return getRangeBounds(
      timeframe,
      viewYear,
      viewMonth,
      focusedDateKey,
      customStart,
      customEnd
    );
  }, [timeframe, viewYear, viewMonth, focusedDateKey, customStart, customEnd]);

  // 1. Overview table rows from real tracked websites & visits
  const overviewList = useMemo(() => {
    return getWebsiteOverviewList(
      mergedVisits,
      rangeBounds,
      categoryFilter,
      customCategories,
      searchQuery,
      sortBy,
      trackedWebsites
    );
  }, [
    mergedVisits,
    rangeBounds,
    categoryFilter,
    customCategories,
    searchQuery,
    sortBy,
    trackedWebsites,
  ]);

  // Keep selected domain synchronized with available real tracked domains
  const effectiveSelectedDomain = useMemo(() => {
    if (selectedDomain && overviewList.some((w) => w.domain === selectedDomain)) {
      return selectedDomain;
    }
    if (overviewList.length > 0) {
      return overviewList[0].domain;
    }
    return '';
  }, [overviewList, selectedDomain]);

  // 2. Individual website KPI stats for active range
  const siteStats = useMemo(() => {
    if (!effectiveSelectedDomain) return null;
    return getWebsiteMonthlyStats(
      mergedVisits,
      effectiveSelectedDomain,
      viewYear,
      viewMonth,
      rangeBounds,
      trackedWebsites
    );
  }, [mergedVisits, effectiveSelectedDomain, viewYear, viewMonth, rangeBounds, trackedWebsites]);

  // 3. Full month daily breakdown for heatmap & timeline
  const monthlyDailyStats = useMemo(() => {
    if (!effectiveSelectedDomain) return [];
    return getWebsiteMonthlyDailyStats(
      mergedVisits,
      effectiveSelectedDomain,
      viewYear,
      viewMonth
    );
  }, [mergedVisits, effectiveSelectedDomain, viewYear, viewMonth]);

  // 4. Filter daily stats by timeframe bounds so timeline, charts, and frequency reflect Daily/Weekly/Custom selection
  const scopedDailyStats = useMemo(() => {
    if (timeframe === 'monthly') return monthlyDailyStats;
    const startKey = toLocalDateKey(rangeBounds.startMs);
    const endKey = toLocalDateKey(rangeBounds.endMs);
    const filtered = monthlyDailyStats.filter(
      (d) => d.date >= startKey && d.date <= endKey
    );
    return filtered.length > 0 ? filtered : monthlyDailyStats;
  }, [timeframe, monthlyDailyStats, rangeBounds]);

  // 5. Charts bundle
  const chartBundle = useMemo(() => {
    return getMonthlyUsageStatistics(scopedDailyStats);
  }, [scopedDailyStats]);

  // 6. Multi-website comparison using real websites only
  const allSitesInFilter = useMemo(() => {
    return getWebsiteOverviewList(
      mergedVisits,
      rangeBounds,
      categoryFilter,
      customCategories,
      '',
      'time',
      trackedWebsites
    );
  }, [mergedVisits, rangeBounds, categoryFilter, customCategories, trackedWebsites]);

  const compareDomains = useMemo(() => {
    if (customCompareDomains !== null) {
      return customCompareDomains;
    }
    return allSitesInFilter.slice(0, 4).map((s) => s.domain);
  }, [customCompareDomains, allSitesInFilter]);

  const activeCompareDomains = useMemo(() => {
    const allowed = new Set(allSitesInFilter.map((s) => s.domain));
    return compareDomains.filter((d) => allowed.has(d));
  }, [compareDomains, allSitesInFilter]);

  const comparisonRows = useMemo(() => {
    return getMultiWebsiteComparison(
      mergedVisits,
      activeCompareDomains,
      viewYear,
      viewMonth,
      rangeBounds,
      trackedWebsites
    );
  }, [mergedVisits, activeCompareDomains, viewYear, viewMonth, rangeBounds, trackedWebsites]);

  const monthLabel = useMemo(() => {
    return new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [viewYear, viewMonth]);

  const canGoNextMonth =
    viewYear < now.getFullYear() ||
    (viewYear === now.getFullYear() && viewMonth < now.getMonth());

  const handlePrevMonth = () => {
    const d = new Date(viewYear, viewMonth - 1, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setFocusedDateKey(toLocalDateKey(d.getTime()));
  };

  const handleNextMonth = () => {
    if (!canGoNextMonth) return;
    const d = new Date(viewYear, viewMonth + 1, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setFocusedDateKey(toLocalDateKey(d.getTime()));
  };

  const handleCurrentMonth = () => {
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setFocusedDateKey(toLocalDateKey(now.getTime()));
  };

  const handleToggleCompareDomain = (domain: string) => {
    const base = customCompareDomains !== null ? customCompareDomains : compareDomains;
    setCustomCompareDomains(
      base.includes(domain) ? base.filter((d) => d !== domain) : [...base, domain]
    );
  };

  const handleAssignCustomTag = (domain: string, tag: string) => {
    service.setCustomCategoryTag(domain, tag);
  };

  const handleSelectDay = (day: WebsiteDailyStats) => {
    setFocusedDateKey(day.date);
    setModalDay(day);
    setModalSession(day.sessions[0] || null);
    setIsModalOpen(true);
  };

  const handleSelectSession = (segment: TimelineSessionSegment, day: WebsiteDailyStats) => {
    setFocusedDateKey(day.date);
    setModalDay(day);
    setModalSession(segment);
    setIsModalOpen(true);
  };

  const activeTrackedCount = trackedWebsites.filter((w) => !w.excluded).length;

  return (
    <div className="space-y-6 pb-10">
      {/* Page Header + Timeframe & Month Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#4EECD3]/15 border border-[#4EECD3]/30 text-[#4EECD3]">
              <Repeat className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Website Return Analysis
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Inspect revisit habits, 24-hour session timelines, monthly calendar heatmaps, and cross-site comparisons across{' '}
            {activeTrackedCount} tracked {activeTrackedCount === 1 ? 'domain' : 'domains'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Timeframe Selector */}
          <div className="flex items-center rounded-xl bg-[#111318] border border-slate-800 p-1 text-xs">
            {(
              [
                { id: 'daily', label: 'Daily' },
                { id: 'weekly', label: 'Weekly' },
                { id: 'monthly', label: 'Monthly' },
                { id: 'custom', label: 'Custom' },
              ] as { id: ReturnTimeframe; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTimeframe(opt.id)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                  timeframe === opt.id
                    ? 'bg-[#4EECD3] text-[#0c2420]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Month Navigator */}
          <div className="flex items-center gap-1 rounded-xl bg-[#111318] border border-slate-800 p-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleCurrentMonth}
              className="px-2.5 py-1 text-xs font-semibold text-white hover:text-[#4EECD3] flex items-center gap-1.5 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-[#4EECD3]" />
              <span>{monthLabel}</span>
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              disabled={!canGoNextMonth}
              className={`p-1.5 rounded-lg transition-colors ${
                canGoNextMonth
                  ? 'text-slate-300 hover:bg-slate-800 cursor-pointer'
                  : 'text-slate-600 cursor-not-allowed'
              }`}
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Custom Date Range Pickers (when Custom timeframe is active) */}
      {timeframe === 'custom' && (
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 rounded-2xl bg-slate-900/70 border border-slate-800/80 text-xs">
          <span className="font-semibold text-slate-300">Custom Range:</span>
          <label className="flex items-center gap-2 text-slate-400">
            <span>From</span>
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-xs focus:outline-hidden focus:border-sky-400"
            />
          </label>
          <label className="flex items-center gap-2 text-slate-400">
            <span>To</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-xs focus:outline-hidden focus:border-sky-400"
            />
          </label>
        </div>
      )}

      {/* 1. Website Usage Overview */}
      <WebsiteOverviewList
        websites={overviewList}
        selectedDomain={effectiveSelectedDomain}
        onSelectDomain={setSelectedDomain}
        compareDomains={activeCompareDomains}
        onToggleCompareDomain={handleToggleCompareDomain}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        customCategories={customCategories}
        availableCustomTags={availableCustomTags}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      {effectiveSelectedDomain && siteStats ? (
        <>
          {/* 2. Individual Website Analytics KPI Header */}
          <WebsiteDetailHeader
            stats={siteStats}
            monthLabel={monthLabel}
            customTag={customCategories[effectiveSelectedDomain]}
            onAssignCustomTag={handleAssignCustomTag}
          />

          {/* 3. Monthly Website Activity Heatmap */}
          <MonthlyWebsiteHeatmap
            domain={effectiveSelectedDomain}
            year={viewYear}
            month={viewMonth}
            dailyStats={monthlyDailyStats}
            selectedDateKey={focusedDateKey}
            onSelectDay={handleSelectDay}
            onPrevMonth={handlePrevMonth}
            onCurrentMonth={handleCurrentMonth}
            onNextMonth={handleNextMonth}
            canGoNextMonth={canGoNextMonth}
          />

          {/* 4. Monthly Usage Timeline (24-Hour Daily Rows) */}
          <MonthlyUsageTimeline
            domain={effectiveSelectedDomain}
            year={viewYear}
            month={viewMonth}
            dailyStats={scopedDailyStats}
            selectedDateKey={focusedDateKey}
            onSelectSession={handleSelectSession}
            onSelectDay={handleSelectDay}
          />

          {/* 5. Monthly Website Usage Statistics Charts */}
          <MonthlyUsageStatsCharts bundle={chartBundle} domain={effectiveSelectedDomain} />

          {/* 6. Website Return Frequency */}
          <ReturnFrequencySection stats={siteStats} dailyStats={scopedDailyStats} />

          {/* 7. All Websites Monthly Comparison */}
          <MultiWebsiteComparison
            availableSites={allSitesInFilter}
            selectedDomains={activeCompareDomains}
            onToggleDomain={handleToggleCompareDomain}
            comparisonRows={comparisonRows}
            onInspectDomain={setSelectedDomain}
          />
        </>
      ) : (
        <div className="rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-10 text-center">
          <Globe className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white">No Website Visits Recorded Yet</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto mt-1.5">
            Browse websites in active browser tabs to automatically record visit sessions, build your 24-hour return timeline, and populate monthly calendar heatmaps.
          </p>
        </div>
      )}

      {/* Session / Day Drilldown Modal */}
      <VisitDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        day={modalDay}
        selectedSession={modalSession}
        onSelectSession={setModalSession}
      />
    </div>
  );
};
