import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { TrendingUp, Award } from 'lucide-react';
import { DailyActivity } from '../../types';
import { formatDuration } from '../../utils/formatters';

interface WeeklyTrendsChartProps {
  history: DailyActivity[];
}

interface TrendPoint {
  date: string;
  shortDay: string;
  dayLabel: string;
  score: number;
  totalTime: number;
  productiveTime: number;
  distractingTime: number;
}

export const WeeklyTrendsChart: React.FC<WeeklyTrendsChartProps> = ({ history }) => {
  const trendData: TrendPoint[] = useMemo(() => {
    const last7 = history.slice(-7);
    return last7.map((day) => {
      // Parse YYYY-MM-DD in local time for crisp weekday + short date display
      const parts = day.date.split('-').map(Number);
      const localDate =
        parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date();
      const weekday = localDate.toLocaleDateString('en-US', { weekday: 'short' });
      const monthDay = localDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      return {
        date: day.date,
        shortDay: `${weekday} (${localDate.getDate()})`,
        dayLabel: day.dayLabel || `${weekday}, ${monthDay}`,
        score: Math.min(100, Math.max(0, day.productivityScore || 0)),
        totalTime: day.totalTime || 0,
        productiveTime: day.productiveTime || 0,
        distractingTime: day.distractingTime || 0,
      };
    });
  }, [history]);

  const activeDays = useMemo(
    () => trendData.filter((d) => d.totalTime > 0 || d.score > 0),
    [trendData]
  );

  const averageScore = useMemo(() => {
    if (activeDays.length === 0) return 0;
    const sum = activeDays.reduce((acc, d) => acc + d.score, 0);
    return Math.round(sum / activeDays.length);
  }, [activeDays]);

  const bestDay = useMemo(() => {
    if (activeDays.length === 0) return null;
    return activeDays.reduce((best, curr) => (curr.score > best.score ? curr : best), activeDays[0]);
  }, [activeDays]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length > 0) {
      const point: TrendPoint = payload[0].payload;
      return (
        <div className="bg-slate-950/95 border border-slate-700/80 rounded-xl p-3 shadow-2xl backdrop-blur-md min-w-[180px]">
          <div className="text-xs font-bold text-white border-b border-slate-800 pb-1.5 mb-2 flex items-center justify-between gap-3">
            <span>{point.dayLabel}</span>
            <span className="font-mono text-[#4EECD3]">{point.score} / 100</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-400">Total Browsing:</span>
              <span className="font-mono font-semibold text-white">
                {formatDuration(point.totalTime)}
              </span>
            </div>
            <div className="flex items-center justify-between text-emerald-400">
              <span>Productive:</span>
              <span className="font-mono font-medium">
                {formatDuration(point.productiveTime)}
              </span>
            </div>
            <div className="flex items-center justify-between text-rose-400">
              <span>Distracting:</span>
              <span className="font-mono font-medium">
                {formatDuration(point.distractingTime)}
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <section
      aria-label="Weekly Trends"
      className="p-5 lg:p-6 rounded-3xl bg-[#1A1C23] border border-[#2B2F3A] shadow-lg"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center shrink-0">
            <TrendingUp className="w-4.5 h-4.5 text-[#4EECD3]" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">
              Weekly Trends
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Daily productivity scores over the last 7 days
            </p>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div className="px-3 py-1.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center gap-2">
            <span className="text-slate-400">7-Day Avg:</span>
            <span className="font-mono font-bold text-[#4EECD3]">
              {averageScore} / 100
            </span>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-400">Peak:</span>
            <span className="font-mono font-bold text-white">
              {bestDay ? `${bestDay.score} (${bestDay.shortDay})` : 'No data yet'}
            </span>
          </div>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trendData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
            <XAxis
              dataKey="shortDay"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: 'var(--chart-axis)' }}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: 'var(--chart-axis)' }}
            />
            <ReferenceLine
              y={70}
              stroke="#10b981"
              strokeDasharray="4 4"
              strokeOpacity={0.45}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="score"
              name="Productivity Score"
              stroke="#4EECD3"
              strokeWidth={3}
              dot={{
                r: 4,
                fill: '#4EECD3',
                stroke: '#0f172a',
                strokeWidth: 2,
              }}
              activeDot={{
                r: 6,
                fill: '#38bdf8',
                stroke: '#ffffff',
                strokeWidth: 2,
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};
