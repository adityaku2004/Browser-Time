import React from 'react';
import {
  ProductivityCategory,
  ReturnSortOption,
  WebsiteOverviewRow,
} from '../../types';
import { formatDuration, getDomainFavicon } from '../../utils/formatters';
import { formatShortDate } from '../../services/websiteReturnService';
import { Badge } from '../common/Badge';
import {
  Search,
  ArrowUpDown,
  Globe,
  CheckSquare,
  Square,
  ChevronRight,
  Tag,
} from 'lucide-react';

interface WebsiteOverviewListProps {
  websites: WebsiteOverviewRow[];
  selectedDomain: string;
  onSelectDomain: (domain: string) => void;
  compareDomains: string[];
  onToggleCompareDomain: (domain: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (cat: string) => void;
  customCategories: Record<string, string>;
  availableCustomTags: string[];
  sortBy: ReturnSortOption;
  onSortChange: (sort: ReturnSortOption) => void;
}

export const WebsiteOverviewList: React.FC<WebsiteOverviewListProps> = ({
  websites,
  selectedDomain,
  onSelectDomain,
  compareDomains,
  onToggleCompareDomain,
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  customCategories,
  availableCustomTags,
  sortBy,
  onSortChange,
}) => {
  const maxTime = websites.length > 0 ? Math.max(...websites.map((w) => w.totalTime), 1) : 1;

  const baseFilters: { id: 'all' | ProductivityCategory; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'productive', label: 'Productive' },
    { id: 'neutral', label: 'Neutral' },
    { id: 'distracting', label: 'Distracting' },
  ];

  return (
    <div className="rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-5 shadow-lg shadow-black/20">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="text-base font-bold text-white tracking-tight">
            Website Usage Overview
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Click any website to inspect its monthly heatmap, 24-hour return timeline, and visit frequency.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search websites..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-sky-500"
            />
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-sky-400" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as ReturnSortOption)}
              aria-label="Sort websites"
              className="bg-transparent text-slate-200 text-xs font-medium focus:outline-hidden cursor-pointer"
            >
              <option value="time" className="bg-slate-900">Most time spent</option>
              <option value="visits" className="bg-slate-900">Most visits</option>
              <option value="avgDuration" className="bg-slate-900">Average visit duration</option>
              <option value="recent" className="bg-slate-900">Recently visited</option>
              <option value="name" className="bg-slate-900">Website name</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category & Custom Filters */}
      <div className="flex flex-wrap items-center gap-1.5 pb-4 mb-4 border-b border-slate-800/80">
        {baseFilters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => onCategoryFilterChange(f.id)}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              categoryFilter === f.id
                ? 'bg-sky-500 text-slate-950 font-bold'
                : 'bg-slate-950/60 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}

        {availableCustomTags.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => onCategoryFilterChange(tag)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer ${
              categoryFilter === tag
                ? 'bg-emerald-500 text-slate-950 font-bold'
                : 'bg-slate-950/60 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Tag className="w-3 h-3" />
            <span>{tag}</span>
          </button>
        ))}
      </div>

      {/* Table */}
      {websites.length === 0 ? (
        <div className="py-10 text-center rounded-xl bg-slate-950/40 border border-slate-800/60">
          <Globe className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <div className="text-sm font-semibold text-slate-300">No matching websites</div>
          <div className="text-xs text-slate-500 mt-1">
            Try clearing your search query or switching category filters.
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-2.5 px-2 w-10">Cmp</th>
                <th className="py-2.5 px-3">Website</th>
                <th className="py-2.5 px-3 text-right">Total Time</th>
                <th className="py-2.5 px-3 text-right">Visits</th>
                <th className="py-2.5 px-3 text-right">Avg / Visit</th>
                <th className="py-2.5 px-3 text-right">Active Days</th>
                <th className="py-2.5 px-3">Last Visited</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-2 w-8" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 text-xs">
              {websites.map((site, idx) => {
                const isSelected = site.domain === selectedDomain;
                const isCompared = compareDomains.includes(site.domain);
                const barWidth = site.totalTime > 0 ? Math.max(4, Math.round((site.totalTime / maxTime) * 100)) : 0;
                const customTag = customCategories[site.domain];

                return (
                  <tr
                    key={site.domain}
                    onClick={() => onSelectDomain(site.domain)}
                    className={`group cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-sky-500/10 hover:bg-sky-500/15'
                        : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <td
                      className="py-3 px-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleCompareDomain(site.domain);
                      }}
                    >
                      <button
                        type="button"
                        aria-label={`Compare ${site.name}`}
                        className={`p-1 rounded transition-colors ${
                          isCompared ? 'text-sky-400' : 'text-slate-600 hover:text-slate-300'
                        }`}
                      >
                        {isCompared ? (
                          <CheckSquare className="w-4 h-4" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </td>

                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] font-mono text-slate-500 w-4">
                          {idx + 1}
                        </span>
                        <div className="w-8 h-8 rounded-lg bg-slate-800/90 border border-slate-700/60 flex items-center justify-center shrink-0 overflow-hidden">
                          <img
                            src={getDomainFavicon(site.domain)}
                            alt={site.name}
                            className="w-4 h-4 rounded-xs"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-white flex items-center gap-2">
                            <span>{site.name}</span>
                            {isSelected && (
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                                Inspecting
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono text-slate-400">{site.domain}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-3 text-right">
                      <div className="font-mono font-bold text-white">
                        {formatDuration(site.totalTime)}
                      </div>
                      <div className="mt-1 h-1 w-20 ml-auto bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            site.category === 'productive'
                              ? 'bg-emerald-400'
                              : site.category === 'distracting'
                              ? 'bg-rose-400'
                              : 'bg-amber-400'
                          }`}
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </td>

                    <td className="py-3 px-3 text-right font-mono font-semibold text-slate-200">
                      {site.visitCount}
                    </td>

                    <td className="py-3 px-3 text-right font-mono text-slate-300">
                      {formatDuration(site.averageVisitDuration)}
                    </td>

                    <td className="py-3 px-3 text-right font-mono text-slate-300">
                      {site.activeDays}d
                    </td>

                    <td className="py-3 px-3 text-slate-300 font-mono text-[11px]">
                      {site.lastVisited ? formatShortDate(site.lastVisited) : 'No visits'}
                    </td>

                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5">
                        <Badge category={site.category} size="sm" />
                        {customTag && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono">
                            {customTag}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-2 text-right">
                      <ChevronRight
                        className={`w-4 h-4 transition-transform ${
                          isSelected
                            ? 'text-sky-400 translate-x-0.5'
                            : 'text-slate-600 group-hover:text-slate-300'
                        }`}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
