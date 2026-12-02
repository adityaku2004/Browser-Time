import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { WebsiteDailyStats, WebsiteMonthlyStats } from '../../types';
import { formatDuration } from '../../utils/formatters';
import { formatHourLabel } from '../../services/websiteReturnService';
import { Repeat, Clock, CalendarRange, TrendingUp, Info } from 'lucide-react';

interface ReturnFrequencySectionProps {
  stats: WebsiteMonthlyStats;
  dailyStats: WebsiteDailyStats[];
}

export const ReturnFrequencySection: React.FC<ReturnFrequencySectionProps> = ({
  stats,
  dailyStats,
}) => {
  const visitsPerActiveDay =
    stats.activeDays > 0 ? (stats.visitCount / stats.activeDays).toFixed(1) : '0.0';

  const freqSeries = dailyStats.map((d) => ({
    dayLabel: String(d.dayNumber),
    date: d.dayLabel,
    visits: d.visitCount,
  }));

  return (
    <div className="rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-5 shadow-lg shadow-black/20 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Repeat className="w-4 h-4 text-sky-400" />
            <h3 className="text-base font-bold text-white tracking-tight">
              Website Return Frequency — {stats.name}
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Measures how often you return to {stats.domain}, typical cooldown between visits, and recurring habit cadence.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-sky-500/10 border border-sky-500/25 text-[11px] text-sky-300">
          <Info className="w-3.5 h-3.5 shrink-0" />
          <span>Tab switches within 5 min are merged into one visit</span>
        </div>
      </div>

      {/* Return Cadence Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-950/55 border border-slate-800/80">
          <div className="text-[11px] text-slate-400 font-medium flex items-center justify-between">
            <span>Return Count</span>
            <Repeat className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-extrabold font-mono text-white mt-1">
            {stats.returnCount}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Revisits after 1st session</div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/55 border border-slate-800/80">
          <div className="text-[11px] text-slate-400 font-medium flex items-center justify-between">
            <span>Avg Time Between Visits</span>
            <Clock className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="text-xl font-extrabold font-mono text-white mt-1">
            {stats.avgTimeBetweenVisits > 0 ? formatDuration(stats.avgTimeBetweenVisits) : '—'}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Mean return interval</div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/55 border border-slate-800/80">
          <div className="text-[11px] text-slate-400 font-medium flex items-center justify-between">
            <span>Visits / Active Day</span>
            <CalendarRange className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl font-extrabold font-mono text-white mt-1">
            {visitsPerActiveDay}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">On days visited</div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/55 border border-slate-800/80">
          <div className="text-[11px] text-slate-400 font-medium flex items-center justify-between">
            <span>Most Frequent Time</span>
            <Clock className="w-3.5 h-3.5 text-[#4EECD3]" />
          </div>
          <div className="text-lg font-extrabold font-mono text-white mt-1">
            {stats.mostFrequentHour !== null ? formatHourLabel(stats.mostFrequentHour) : '—'}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Top revisit window</div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/55 border border-slate-800/80">
          <div className="text-[11px] text-slate-400 font-medium flex items-center justify-between">
            <span>Avg Visits / Week</span>
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-extrabold font-mono text-white mt-1">
            {stats.avgVisitsPerWeek}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Weekly return cadence</div>
        </div>
      </div>

      {/* Daily Visit Frequency Graph */}
      <div>
        <div className="text-xs font-semibold text-slate-300 mb-2">
          Daily Return Visit Frequency
        </div>
        <div className="h-44">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={freqSeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
              <XAxis dataKey="dayLabel" stroke="#64748b" fontSize={10} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={10} tickLine={false} allowDecimals={false} width={28} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--chart-tooltip-bg)',
                  borderColor: 'var(--chart-tooltip-border)',
                  color: 'var(--chart-tooltip-text)',
                  borderRadius: '10px',
                  fontSize: '12px',
                }}
                formatter={(value: number) => [`${value} visits`, 'Return Frequency']}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.date || ''}
              />
              <Bar dataKey="visits" fill="#38bdf8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
