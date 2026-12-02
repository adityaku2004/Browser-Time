import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { WebsiteComparisonRow, WebsiteOverviewRow } from '../../types';
import { formatDuration, getDomainFavicon } from '../../utils/formatters';
import { Badge } from '../common/Badge';
import { GitCompare, TrendingDown, TrendingUp } from 'lucide-react';

interface MultiWebsiteComparisonProps {
  availableSites: WebsiteOverviewRow[];
  selectedDomains: string[];
  onToggleDomain: (domain: string) => void;
  comparisonRows: WebsiteComparisonRow[];
  onInspectDomain: (domain: string) => void;
}

export const MultiWebsiteComparison: React.FC<MultiWebsiteComparisonProps> = ({
  availableSites,
  selectedDomains,
  onToggleDomain,
  comparisonRows,
  onInspectDomain,
}) => {
  const chartData = comparisonRows.map((row) => ({
    name: row.name,
    currentHours: Number((row.totalTime / 3600).toFixed(2)),
    prevHours: Number((row.prevMonthTotalTime / 3600).toFixed(2)),
    visits: row.visitCount,
  }));

  return (
    <div className="rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-5 shadow-lg shadow-black/20 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <GitCompare className="w-4 h-4 text-[#4EECD3]" />
            <h3 className="text-base font-bold text-white tracking-tight">
              All Websites Monthly Comparison
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Select multiple websites below to compare time spent, visits, active days, and month-over-month deltas.
          </p>
        </div>

        <span className="text-xs font-mono text-slate-400">
          {selectedDomains.length} websites selected
        </span>
      </div>

      {/* Multi-Select Website Chips */}
      <div className="flex flex-wrap gap-2">
        {availableSites.map((site) => {
          const active = selectedDomains.includes(site.domain);
          return (
            <button
              key={site.domain}
              type="button"
              onClick={() => onToggleDomain(site.domain)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-2 border transition-colors cursor-pointer ${
                active
                  ? 'bg-sky-500/15 border-sky-500/40 text-sky-200'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <img
                src={getDomainFavicon(site.domain)}
                alt={site.name}
                className="w-3.5 h-3.5 rounded-xs"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <span>{site.name}</span>
            </button>
          );
        })}
      </div>

      {comparisonRows.length === 0 ? (
        <div className="py-8 text-center rounded-xl bg-slate-950/40 border border-slate-800/60 text-xs text-slate-400">
          Select at least one website above to compare monthly metrics.
        </div>
      ) : (
        <>
          {/* Comparative Bar Chart */}
          <div className="h-60 rounded-xl bg-slate-950/40 border border-slate-800/60 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} unit="h" width={36} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--chart-tooltip-bg)',
                    borderColor: 'var(--chart-tooltip-border)',
                    color: 'var(--chart-tooltip-text)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                  formatter={(value: number, name: string) => [
                    `${value}h`,
                    name === 'currentHours' ? 'Selected Period' : 'Previous Month',
                  ]}
                />
                <Legend
                  formatter={(val) =>
                    val === 'currentHours' ? 'Selected Period (hrs)' : 'Previous Month (hrs)'
                  }
                />
                <Bar dataKey="currentHours" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="prevHours" fill="#475569" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Comparison Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 px-3">Website</th>
                  <th className="py-2.5 px-3 text-right">Total Time</th>
                  <th className="py-2.5 px-3 text-right">Visits</th>
                  <th className="py-2.5 px-3 text-right">Avg Visit Duration</th>
                  <th className="py-2.5 px-3 text-right">Active Days</th>
                  <th className="py-2.5 px-3 text-right">Previous Month</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 text-xs">
                {comparisonRows.map((row) => (
                  <tr
                    key={row.domain}
                    onClick={() => onInspectDomain(row.domain)}
                    className="hover:bg-slate-800/40 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={getDomainFavicon(row.domain)}
                          alt={row.name}
                          className="w-4 h-4 rounded-xs"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                        <div>
                          <div className="font-semibold text-white">{row.name}</div>
                          <div className="text-[11px] font-mono text-slate-500">{row.domain}</div>
                        </div>
                        <Badge category={row.category} size="sm" />
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-white">
                      {formatDuration(row.totalTime)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-200">
                      {row.visitCount}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-300">
                      {formatDuration(row.averageVisitDuration)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-300">
                      {row.activeDays}d
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-2 font-mono">
                        <span className="text-slate-400">
                          {formatDuration(row.prevMonthTotalTime)}
                        </span>
                        {row.deltaPercent !== null && (
                          <span
                            className={`inline-flex items-center gap-0.5 text-[11px] font-semibold ${
                              row.deltaPercent >= 0 ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {row.deltaPercent >= 0 ? (
                              <TrendingUp className="w-3 h-3" />
                            ) : (
                              <TrendingDown className="w-3 h-3" />
                            )}
                            {row.deltaPercent >= 0 ? `+${row.deltaPercent}%` : `${row.deltaPercent}%`}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};
