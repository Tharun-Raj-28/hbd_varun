import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
} from 'recharts';
import { BarChart3, Flame, Filter } from 'lucide-react';
import { FriendshipStats } from '../types/chat';

interface MonthlyActivityChartProps {
  stats: FriendshipStats;
}

export const MonthlyActivityChart: React.FC<MonthlyActivityChartProps> = ({ stats }) => {
  const [filterMode, setFilterMode] = useState<'all' | 'me' | 'friend'>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');

  const availableYears = useMemo(() => {
    const years = Array.from(new Set(stats.monthlyActivity.map(m => m.year)));
    return years.sort((a, b) => a - b);
  }, [stats.monthlyActivity]);

  const filteredData = useMemo(() => {
    let data = stats.monthlyActivity;
    if (selectedYear !== 'all') {
      const y = Number(selectedYear);
      data = data.filter(d => d.year === y);
    }
    return data;
  }, [stats.monthlyActivity, selectedYear]);

  // Find peak month in filtered view based on active filterMode
  const peakMonth = useMemo(() => {
    if (filteredData.length === 0) return null;
    const getVal = (d: typeof filteredData[number]) =>
      filterMode === 'me' ? d.me : filterMode === 'friend' ? d.friend : d.total;
    const best = [...filteredData].sort((a, b) => getVal(b) - getVal(a))[0];
    return best ? { monthName: best.monthName, count: getVal(best) } : null;
  }, [filteredData, filterMode]);

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="p-3.5 rounded-xl bg-[#151522] border border-white/15 shadow-2xl text-xs space-y-1.5 backdrop-blur-md">
          <p className="font-semibold text-white border-b border-white/10 pb-1 font-mono">
            {item.monthName}
          </p>
          <div className="flex items-center justify-between gap-4 text-white/80">
            <span>Total:</span>
            <span className="font-bold text-white">{item.total.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-accent-rose">
            <span>You:</span>
            <span className="font-semibold">{item.me.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-accent-slate">
            <span>{stats.friendName}:</span>
            <span className="font-semibold">{item.friend.toLocaleString()}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <section id="activity" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-white/[0.06]">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-mono uppercase tracking-widest text-accent-rose mb-3">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Volume & Velocity</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Monthly Message Flow
          </h2>
          <p className="text-xs sm:text-sm text-white/50 mt-1 max-w-xl">
            {stats.mostActiveMonth ? (
              <>
                Your peak chaos was in <strong className="text-white">{stats.mostActiveMonth.month}</strong> with{' '}
                <strong className="text-accent-roseLight">{stats.mostActiveMonth.count.toLocaleString()} messages</strong>.
              </>
            ) : (
              'Message activity tracked across the duration of your friendship.'
            )}
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Participant Filter */}
          <div className="flex p-1 bg-white/[0.04] border border-white/[0.08] rounded-xl text-xs">
            <button
              onClick={() => setFilterMode('all')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filterMode === 'all'
                  ? 'bg-white/20 text-white font-medium shadow-sm'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterMode('me')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filterMode === 'me'
                  ? 'bg-accent-rose/30 text-accent-rose font-medium shadow-sm'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              You
            </button>
            <button
              onClick={() => setFilterMode('friend')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filterMode === 'friend'
                  ? 'bg-accent-slate/30 text-accent-slate font-medium shadow-sm'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              {stats.friendName}
            </button>
          </div>

          {/* Year Filter */}
          {availableYears.length > 1 && (
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-white/[0.04] border border-white/[0.08] text-white/80 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-white/30"
            >
              <option value="all" className="bg-[#12121B] text-white">All Years</option>
              {availableYears.map(y => (
                <option key={y} value={y} className="bg-[#12121B] text-white">{y}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Chart Container */}
      <div className="p-6 sm:p-8 rounded-3xl glass-card overflow-hidden shadow-2xl">
        {filteredData.length > 0 ? (
          <div className="w-full h-72 sm:h-96">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={filteredData}
                margin={{ top: 20, right: 10, left: -15, bottom: 20 }}
              >
                <XAxis
                  dataKey="monthKey"
                  stroke="#ffffff30"
                  tick={{ fill: '#ffffff60', fontSize: 11 }}
                  tickLine={false}
                  interval={filteredData.length > 18 ? 2 : 0}
                  angle={filteredData.length > 12 ? -40 : 0}
                  textAnchor={filteredData.length > 12 ? 'end' : 'middle'}
                  height={filteredData.length > 12 ? 45 : 30}
                />
                <YAxis
                  stroke="#ffffff30"
                  tick={{ fill: '#ffffff60', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.03)' }} />
                
                {filterMode === 'all' ? (
                  <>
                    <Bar dataKey="me" name="You" stackId="a" fill="#E0A899" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="friend" name={stats.friendName} stackId="a" fill="#7E99B7" radius={[4, 4, 0, 0]} />
                  </>
                ) : filterMode === 'me' ? (
                  <Bar dataKey="me" fill="#E0A899" radius={[4, 4, 0, 0]} />
                ) : (
                  <Bar dataKey="friend" fill="#7E99B7" radius={[4, 4, 0, 0]} />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="text-center py-16 text-white/40 text-sm">
            No conversation activity in selected range.
          </div>
        )}

        {/* Legend / Insight note */}
        <div className="flex flex-wrap items-center justify-between gap-4 mt-6 pt-4 border-t border-white/[0.06] text-xs text-white/50">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-[#E0A899]" />
              <span>You ({stats.percentByMe}%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-[#7E99B7]" />
              <span>{stats.friendName} ({stats.percentByFriend}%)</span>
            </div>
          </div>

          {peakMonth && (
            <div className="flex items-center gap-1.5 text-accent-amber font-mono">
              <Flame className="w-4 h-4" />
              <span>Peak: {peakMonth.monthName} ({peakMonth.count.toLocaleString()} msgs)</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};