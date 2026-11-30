import React, { useMemo, useState } from 'react';
import {
  ReturnSortOption,
  ReturnTimeframe,
  TimelineSessionSegment,
  WebsiteDailyStats,
} from '../types';
import {
  RETURN_ANALYSIS_SITES,
  generateRealisticMonthlyVisits,
} from '../data/websiteReturnMockData';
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
import { Calendar, ChevronLeft, ChevronRight, Repeat } from 'lucide-react';

export const ReturnAnalysis: React.FC = () => {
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

  const [customCategories, setCustomCategories] = useState<Record<string, string>>({
    'github.com': 'Engineering',
    'figma.com': 'Design',
    'linear.app': 'Engineering',
  });

  const [selectedDomain, setSelectedDomain] = useState<string>('github.com');
  const [compareDomains, setCompareDomains] = useState<string[]>([
    'github.com',
    'youtube.com',
    'figma.com',
    'reddit.com',
  ]);

  // Modal inspection state
  const [modalDay, setModalDay] = useState<WebsiteDailyStats | null>(null);
  const [modalSession, setModalSession] = useState<TimelineSessionSegment | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Build normalized & merged visits once (5-min session-merge rule applied)
  const mergedVisits = useMemo(() => {
    const raw = generateRealisticMonthlyVisits();
    return normalizeAndMergeVisits(raw);
  }, []);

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

  // 1. Overview table rows (respects timeframe, category/custom filter, search, sort)
  const overviewList = useMemo(() => {
    return getWebsiteOverviewList(
      mergedVisits,
      rangeBounds,
      categoryFilter,
      customCategories,
      searchQuery,
      sortBy
    );
  }, [mergedVisits, rangeBounds, categoryFilter, customCategories, searchQuery, sortBy]);

  // Keep selected domain synchronized if category filter excludes it (unless user manually picked one in list)
  const effectiveSelectedDomain = useMemo(() => {
    if (overviewList.some((w) => w.domain === selectedDomain)) {
      return selectedDomain;
    }
    if (overviewList.length > 0) {
      return overviewList[0].domain;
    }
    return selectedDomain;
  }, [overviewList, selectedDomain]);

  // 2. Individual website KPI stats for active range
  const siteStats = useMemo(() => {
    return getWebsiteMonthlyStats(
      mergedVisits,
      effectiveSelectedDomain,
      viewYear,
      viewMonth,
      rangeBounds
    );
  }, [mergedVisits, effectiveSelectedDomain, viewYear, viewMonth, rangeBounds]);

  // 3. Full month daily breakdown for heatmap & timeline
  const monthlyDailyStats = useMemo(() => {
    return getWebsiteMonthlyDailyStats(
      mergedVisits,
      effectiveSelectedDomain,
      viewYear,
      viewMonth
    );
  }, [mergedVisits, effectiveSelectedDomain, viewYear, viewMonth]);

  // 4. Filter daily stats by timeframe bounds so timeline, charts, and frequency dynamically reflect Daily/Weekly/Custom selection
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

  // 6. Multi-website comparison (respects active category/custom filter when filtering available list)
  const allSitesInFilter = useMemo(() => {
    return getWebsiteOverviewList(
      mergedVisits,
      rangeBounds,
      categoryFilter,
      customCategories,
      '',
      'time'
    );
  }, [mergedVisits, rangeBounds, categoryFilter, customCategories]);

  const activeCompareDomains = useMemo(() => {
    if (categoryFilter === 'all') return compareDomains;
    const allowed = new Set(allSitesInFilter.map((s) => s.domain));
    return compareDomains.filter((d) => allowed.has(d));
  }, [categoryFilter, compareDomains, allSitesInFilter]);

  const comparisonRows = useMemo(() => {
    return getMultiWebsiteComparison(
      mergedVisits,
      activeCompareDomains,
      viewYear,
      viewMonth,
      rangeBounds
    );
  }, [mergedVisits, activeCompareDomains, viewYear, viewMonth, rangeBounds]);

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
    setCompareDomains((prev) =>
      prev.includes(domain) ? prev.filter((d) => d !== domain) : [...prev, domain]
    );
  };

  const handleAssignCustomTag = (domain: string, tag: string) => {
    setCustomCategories((prev) => {
      const next = { ...prev };
      if (!tag) {
        delete next[domain];
      } else {
        next[domain] = tag;
      }
      return next;
    });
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
            Deep inspection of revisit habits, 24-hour session timelines, monthly calendar heatmaps, and cross-site comparisons across {RETURN_ANALYSIS_SITES.length} tracked domains.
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
        compareDomains={compareDomains}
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
