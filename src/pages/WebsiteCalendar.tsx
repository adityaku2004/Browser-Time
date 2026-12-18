import React, { useMemo, useState } from 'react';
import {
  CalendarDisplayTab,
  CalendarViewMode,
} from '../types';
import { useTimeTracking } from '../hooks/useTimeTracking';
import { toLocalDateKey } from '../services/websiteReturnService';
import {
  getDailyBrowsingSummary,
  getMonthlyBrowsingSummary,
  getMonthlyPatterns,
  getReplayEvents,
  getSampleDataset,
  parseDateKey,
} from '../services/calendarReplayService';
import { MonthlyCalendarGrid } from '../components/calendar/MonthlyCalendarGrid';
import { CalendarHeatmapView } from '../components/calendar/CalendarHeatmapView';
import { DailyDetailsPanel } from '../components/calendar/DailyDetailsPanel';
import { DayComparisonPanel } from '../components/calendar/DayComparisonPanel';
import { MonthlyPatternsAndSiteTracker } from '../components/calendar/MonthlyPatternsAndSiteTracker';
import { BrowsingReplayView } from '../components/replay/BrowsingReplayView';
import {
  ArrowLeftRight,
  BarChart3,
  Calendar,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Flame,
  Play,
} from 'lucide-react';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const WebsiteCalendar: React.FC = () => {
  const service = useTimeTracking();
  const realVisits = service.getVisitHistory();
  const trackedWebsites = service.getWebsites();
  const realCustomTags = service.getCustomCategoryTags();

  const now = useMemo(() => new Date(), []);
  const todayDateKey = useMemo(() => toLocalDateKey(now.getTime()), [now]);

  // Use real tracking data automatically whenever recorded sessions exist;
  // fall back to deterministic sample dataset only if real data isn't connected yet.
  const hasRealVisits = realVisits.length > 0;
  const [forceSamplePreview, setForceSamplePreview] = useState(false);
  const usingSampleData = !hasRealVisits || forceSamplePreview;

  const sampleBundle = useMemo(() => getSampleDataset(now), [now]);

  const activeVisits = usingSampleData ? sampleBundle.visits : realVisits;
  const activeCustomCategories = usingSampleData
    ? { ...sampleBundle.customCategories, ...realCustomTags }
    : realCustomTags;
  const activeStatusIntervals = usingSampleData ? sampleBundle.statusIntervals : [];

  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const [displayTab, setDisplayTab] = useState<CalendarDisplayTab>('calendar');
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayDateKey);
  const [highlightedDomain, setHighlightedDomain] = useState<string>('');

  // Browsing Replay state
  const [isReplayOpen, setIsReplayOpen] = useState(false);
  const [replayDateKey, setReplayDateKey] = useState<string>(todayDateKey);
  const [replayInitialSeekMs, setReplayInitialSeekMs] = useState<number | null>(null);

  const daySummaries = useMemo(
    () =>
      getMonthlyBrowsingSummary(viewYear, viewMonth, activeVisits, activeCustomCategories),
    [viewYear, viewMonth, activeVisits, activeCustomCategories]
  );

  const monthlyPatterns = useMemo(
    () => getMonthlyPatterns(viewYear, viewMonth, daySummaries),
    [viewYear, viewMonth, daySummaries]
  );

  const selectedDaySummary = useMemo(() => {
    return (
      daySummaries.get(selectedDateKey) ||
      getDailyBrowsingSummary(selectedDateKey, activeVisits, activeCustomCategories)
    );
  }, [daySummaries, selectedDateKey, activeVisits, activeCustomCategories]);

  // Available dates list (most recent first) for Day Comparison dropdowns
  const availableDates = useMemo(() => {
    const set = new Set<string>();
    daySummaries.forEach((d, key) => {
      if (d.totalActiveTime > 0) set.add(key);
    });
    set.add(todayDateKey);
    set.add(selectedDateKey);
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [daySummaries, todayDateKey, selectedDateKey]);

  const yearOptions = useMemo(() => {
    const currentYear = now.getFullYear();
    return [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];
  }, [now]);

  // Month & Day navigation helpers
  const handlePrevMonth = () => {
    const d = new Date(viewYear, viewMonth - 1, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setSelectedDateKey(toLocalDateKey(d.getTime()));
  };

  const handleNextMonth = () => {
    const d = new Date(viewYear, viewMonth + 1, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setSelectedDateKey(toLocalDateKey(d.getTime()));
  };

  const handleToday = () => {
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDateKey(todayDateKey);
  };

  const handleSelectDate = (dateKey: string) => {
    const parsed = parseDateKey(dateKey);
    setSelectedDateKey(dateKey);
    if (parsed.getFullYear() !== viewYear || parsed.getMonth() !== viewMonth) {
      setViewYear(parsed.getFullYear());
      setViewMonth(parsed.getMonth());
    }
  };

  const handleOpenReplay = (dateKey: string, seekStartMs?: number) => {
    setReplayDateKey(dateKey);
    setReplayInitialSeekMs(typeof seekStartMs === 'number' ? seekStartMs : null);
    setIsReplayOpen(true);
  };

  const handleShiftReplayDate = (deltaDays: number) => {
    const current = parseDateKey(replayDateKey);
    const shifted = new Date(
      current.getFullYear(),
      current.getMonth(),
      current.getDate() + deltaDays
    );
    const shiftedKey = toLocalDateKey(shifted.getTime());
    setReplayDateKey(shiftedKey);
    setReplayInitialSeekMs(null);
    setSelectedDateKey(shiftedKey);
    setViewYear(shifted.getFullYear());
    setViewMonth(shifted.getMonth());
  };

  // Replay Events + Sessions for active replayDateKey
  const replaySummary = useMemo(
    () => getDailyBrowsingSummary(replayDateKey, activeVisits, activeCustomCategories),
    [replayDateKey, activeVisits, activeCustomCategories]
  );

  const replayEvents = useMemo(
    () =>
      getReplayEvents(
        replayDateKey,
        activeVisits,
        activeCustomCategories,
        activeStatusIntervals
      ),
    [replayDateKey, activeVisits, activeCustomCategories, activeStatusIntervals]
  );

  if (isReplayOpen) {
    return (
      <BrowsingReplayView
        dateKey={replayDateKey}
        events={replayEvents}
        sessions={replaySummary.sessions}
        initialSeekMs={replayInitialSeekMs}
        onBackToCalendar={() => setIsReplayOpen(false)}
        onShiftDate={handleShiftReplayDate}
      />
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header & Calendar Navigation Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="p-2 rounded-xl bg-[#4EECD3]/15 border border-[#4EECD3]/30 text-[#4EECD3]">
              <CalendarDays className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Website Calendar
            </h1>
            {usingSampleData && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-amber-500/15 text-amber-300 border border-amber-500/30">
                Sample History Preview
              </span>
            )}
            {hasRealVisits && (
              <button
                type="button"
                onClick={() => setForceSamplePreview((v) => !v)}
                className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
              >
                {forceSamplePreview ? 'Switch to Live Data' : 'Preview Sample Data'}
              </button>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Explore daily browsing volume, website sessions, focus patterns, day comparisons, and chronological day replays.
          </p>
        </div>

        {/* Right Controls: Month/Year Selectors, Today, View Mode (Day/Week/Month) */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Prev / Month / Year / Next / Today */}
          <div className="flex items-center gap-1 rounded-xl bg-[#111318] border border-slate-800 p-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <select
              value={viewMonth}
              onChange={(e) => {
                const m = Number(e.target.value);
                setViewMonth(m);
                setSelectedDateKey(toLocalDateKey(new Date(viewYear, m, 1).getTime()));
              }}
              aria-label="Select month"
              className="bg-transparent text-white text-xs font-bold px-1.5 py-1 focus:outline-hidden cursor-pointer"
            >
              {MONTH_NAMES.map((name, idx) => (
                <option key={name} value={idx} className="bg-slate-900">
                  {name}
                </option>
              ))}
            </select>

            <select
              value={viewYear}
              onChange={(e) => {
                const y = Number(e.target.value);
                setViewYear(y);
                setSelectedDateKey(toLocalDateKey(new Date(y, viewMonth, 1).getTime()));
              }}
              aria-label="Select year"
              className="bg-transparent text-white text-xs font-mono font-bold px-1.5 py-1 focus:outline-hidden cursor-pointer"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y} className="bg-slate-900">
                  {y}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleToday}
            className="px-3 py-2 rounded-xl bg-[#111318] hover:bg-slate-800 border border-slate-800 text-xs font-bold text-[#4EECD3] cursor-pointer"
          >
            Today
          </button>

          {/* Day / Week / Month View Mode Selector */}
          <div className="flex items-center rounded-xl bg-[#111318] border border-slate-800 p-1 text-xs">
            {(
              [
                { id: 'day', label: 'Day' },
                { id: 'week', label: 'Week' },
                { id: 'month', label: 'Month' },
              ] as { id: CalendarViewMode; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setViewMode(opt.id);
                  if (displayTab !== 'calendar') setDisplayTab('calendar');
                }}
                className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                  viewMode === opt.id
                    ? 'bg-[#4EECD3] text-[#0c2420]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {selectedDaySummary.totalVisits > 0 && (
            <button
              type="button"
              onClick={() => handleOpenReplay(selectedDateKey)}
              className="px-3.5 py-2 rounded-xl bg-[#4EECD3] hover:bg-[#38dcc2] text-[#0c2420] text-xs font-extrabold flex items-center gap-1.5 shadow-md shadow-[#4EECD3]/20 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Replay Selected Day</span>
            </button>
          )}
        </div>
      </div>

      {/* Sub-navigation Tabs: Calendar Grid / Heatmap / Compare Days / Monthly Patterns & Site Activity */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'calendar', label: 'Calendar Grid', icon: Calendar },
              { id: 'heatmap', label: 'Calendar Heatmap', icon: Flame },
              { id: 'compare', label: 'Compare Days', icon: ArrowLeftRight },
              { id: 'patterns', label: 'Monthly Patterns & Site Activity', icon: BarChart3 },
            ] as { id: CalendarDisplayTab; label: string; icon: React.ComponentType<{ className?: string }> }[]
          ).map((tab) => {
            const Icon = tab.icon;
            const active = displayTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDisplayTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-500/15 border-sky-400/60 text-sky-300'
                    : 'bg-slate-900/55 border-slate-800/80 text-slate-400 hover:text-white hover:border-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {highlightedDomain && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#4EECD3]/12 border border-[#4EECD3]/40 text-xs text-[#4EECD3] font-mono">
            <span>Highlighting: {highlightedDomain}</span>
            <button
              type="button"
              onClick={() => setHighlightedDomain('')}
              className="underline hover:text-white cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Main Content Views */}
      {(displayTab === 'calendar' || displayTab === 'heatmap') && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Monthly Calendar or Heatmap */}
          <div className="xl:col-span-7">
            {displayTab === 'calendar' ? (
              <MonthlyCalendarGrid
                year={viewYear}
                month={viewMonth}
                viewMode={viewMode}
                daySummaries={daySummaries}
                selectedDateKey={selectedDateKey}
                todayDateKey={todayDateKey}
                highlightedDomain={highlightedDomain}
                onSelectDate={handleSelectDate}
                onReplayDate={(key) => handleOpenReplay(key)}
              />
            ) : (
              <CalendarHeatmapView
                year={viewYear}
                month={viewMonth}
                daySummaries={daySummaries}
                selectedDateKey={selectedDateKey}
                todayDateKey={todayDateKey}
                onSelectDate={handleSelectDate}
                onPrevMonth={handlePrevMonth}
                onNextMonth={handleNextMonth}
                onToday={handleToday}
              />
            )}
          </div>

          {/* Right: Daily Activity Summary + Website List + Daily Timeline */}
          <div className="xl:col-span-5">
            <DailyDetailsPanel
              summary={selectedDaySummary}
              onReplayDay={handleOpenReplay}
              onInspectSiteAcrossMonth={(domain) => {
                setHighlightedDomain(domain);
                setDisplayTab('patterns');
              }}
            />
          </div>
        </div>
      )}

      {displayTab === 'compare' && (
        <DayComparisonPanel
          availableDates={availableDates}
          defaultDateA={availableDates[0] || todayDateKey}
          defaultDateB={availableDates[1] || availableDates[0] || todayDateKey}
          visits={activeVisits}
          customCategories={activeCustomCategories}
          daySummaries={daySummaries}
        />
      )}

      {displayTab === 'patterns' && (
        <MonthlyPatternsAndSiteTracker
          year={viewYear}
          month={viewMonth}
          daySummaries={daySummaries}
          patterns={monthlyPatterns}
          trackedWebsites={trackedWebsites}
          highlightedDomain={highlightedDomain}
          onSelectHighlightedDomain={setHighlightedDomain}
          onOpenDateTimeline={(dateKey) => {
            handleSelectDate(dateKey);
            setDisplayTab('calendar');
          }}
        />
      )}
    </div>
  );
};
