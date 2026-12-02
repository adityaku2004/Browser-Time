import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { MonthlyChartBundle, formatTimeOfDay } from '../../services/websiteReturnService';
import { formatDuration } from '../../utils/formatters';
import { CalendarCheck, Clock, Flame } from 'lucide-react';

interface MonthlyUsageStatsChartsProps {
  bundle: MonthlyChartBundle;
  domain: string;
}

export const MonthlyUsageStatsCharts: React.FC<MonthlyUsageStatsChartsProps> = ({
  bundle,
  domain,
}) => {
  const { dailySeries, weeklyComparison, mostActiveDay, mostActiveHourLabel, longestSession } =
    bundle;

  return (
    <div className="space-y-4">
      {/* Highlights Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Most Active Day
            </div>
            <div className="text-base font-bold text-white mt-0.5">
              {mostActiveDay ? `${mostActiveDay.dayLabel} (${mostActiveDay.weekdayLabel})` : 'No activity'}
            </div>
            <div className="text-xs font-mono text-emerald-400 mt-0.5">
              {mostActiveDay
                ? `${formatDuration(mostActiveDay.totalTime)} across ${mostActiveDay.visitCount} visits`
                : '0m'}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-400">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Most Active Time of Day
            </div>
            <div className="text-base font-bold text-white mt-0.5 font-mono">
              {mostActiveHourLabel}
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              Peak browsing hour on {domain}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
            <CalendarCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Longest Single Session
            </div>
            <div className="text-base font-bold text-white font-mono mt-0.5">
              {longestSession ? formatDuration(longestSession.duration) : '0m'}
            </div>
            <div className="text-xs text-slate-400 font-mono mt-0.5 truncate max-w-[220px]">
              {longestSession
                ? `${formatTimeOfDay(longestSession.startTime)} – ${formatTimeOfDay(
                    longestSession.endTime
                  )}`
                : 'No visits recorded'}
            </div>
          </div>
        </div>
      </div>

      {/* 4 Monthly Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 1. Total Monthly Usage Chart */}
        <div className="rounded-2xl bg-slate-900/60 border border-slate-800/80 p-5">
          <div className="mb-3">
            <h4 className="text-sm font-bold text-white">Total Monthly Usage (Daily Minutes)</h4>
            <p className="text-xs text-slate-400">Minutes spent per day across the month</p>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailySeries}>
                <defs>
                  <linearGradient id="returnUsageGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="dayLabel" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} unit="m" width={38} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--chart-tooltip-bg)',
                    borderColor: 'var(--chart-tooltip-border)',
                    color: 'var(--chart-tooltip-text)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => [`${value}m`, 'Total Usage']}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.date || ''}
                />
                <Area
                  type="monotone"
                  dataKey="minutes"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  fill="url(#returnUsageGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Daily Visit Count Chart */}
        <div className="rounded-2xl bg-slate-900/60 border border-slate-800/80 p-5">
          <div className="mb-3">
            <h4 className="text-sm font-bold text-white">Daily Visit Count</h4>
            <p className="text-xs text-slate-400">Merged return sessions per calendar day</p>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="dayLabel" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} allowDecimals={false} width={30} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--chart-tooltip-bg)',
                    borderColor: 'var(--chart-tooltip-border)',
                    color: 'var(--chart-tooltip-text)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => [`${value} visits`, 'Visits']}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.date || ''}
                />
                <Bar dataKey="visits" fill="#4eecd3" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Average Visit Duration Chart */}
        <div className="rounded-2xl bg-slate-900/60 border border-slate-800/80 p-5">
          <div className="mb-3">
            <h4 className="text-sm font-bold text-white">Average Visit Duration Trend</h4>
            <p className="text-xs text-slate-400">Average session length (minutes) per day</p>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="dayLabel" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} unit="m" width={38} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--chart-tooltip-bg)',
                    borderColor: 'var(--chart-tooltip-border)',
                    color: 'var(--chart-tooltip-text)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => [`${value}m`, 'Avg Visit']}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.date || ''}
                />
                <Line
                  type="monotone"
                  dataKey="avgMinutes"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={{ r: 2.5, fill: '#f59e0b' }}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Weekly Usage Comparison Chart */}
        <div className="rounded-2xl bg-slate-900/60 border border-slate-800/80 p-5">
          <div className="mb-3">
            <h4 className="text-sm font-bold text-white">Weekly Usage Comparison</h4>
            <p className="text-xs text-slate-400">Total minutes &amp; visits grouped by week</p>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyComparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="weekLabel" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} unit="m" width={40} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--chart-tooltip-bg)',
                    borderColor: 'var(--chart-tooltip-border)',
                    color: 'var(--chart-tooltip-text)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                  formatter={(value: number, name: string) => [
                    name === 'minutes' ? `${value}m` : `${value} visits`,
                    name === 'minutes' ? 'Total Time' : 'Visits',
                  ]}
                />
                <Bar dataKey="minutes" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
