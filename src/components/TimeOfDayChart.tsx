import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Moon, Sun, Sunrise, Sunset, Clock, Sparkles } from 'lucide-react';
import { FriendshipStats } from '../types/chat';

interface TimeOfDayChartProps {
  stats: FriendshipStats;
}

const COLORS = [
  '#FCD34D', // Morning (warm gold)
  '#F97316', // Afternoon (sun orange)
  '#E0A899', // Evening (dusty rose)
  '#818CF8', // Night (indigo)
  '#C084FC', // Midnight (purple)
  '#64748B', // Early morning (slate)
];

const PERIOD_ICONS: Record<string, any> = {
  'Morning': Sunrise,
  'Afternoon': Sun,
  'Evening': Sunset,
  'Night': Moon,
  'Midnight': Moon,
  'Early Morning': Clock,
};

export const TimeOfDayChart: React.FC<TimeOfDayChartProps> = ({ stats }) => {
  const [viewMode, setViewMode] = useState<'combined' | 'me' | 'friend'>('combined');

  const chartData = useMemo(() => {
    return stats.timeOfDayStats.map((item, idx) => {
      let value = item.total;
      let pct = item.percentage;
      if (viewMode === 'me') {
        value = item.meCount;
        pct = item.mePercentage;
      } else if (viewMode === 'friend') {
        value = item.friendCount;
        pct = item.friendPercentage;
      }

      return {
        name: item.period,
        timeRange: item.timeRange,
        value,
        percentage: pct,
        color: COLORS[idx % COLORS.length],
      };
    });
  }, [stats.timeOfDayStats, viewMode]);

  const dominantItem = useMemo(() => {
    if (!chartData || chartData.length === 0) {
      return { name: stats.naturalHabitat.period, percentage: stats.naturalHabitat.percentage, value: 0 };
    }
    return [...chartData].sort((a, b) => b.value - a.value)[0];
  }, [chartData, stats.naturalHabitat]);

  const habitatInfo = useMemo(() => {
    const period = dominantItem.name;
    const pct = dominantItem.percentage;

    if (viewMode === 'me') {
      return {
        badge: '🌙 Your Personal Natural Habitat',
        period: period,
        percentage: pct,
        commentary: `You were most talkative during the ${period.toLowerCase()} (${pct}% of your sent messages, ${dominantItem.value.toLocaleString()} msgs).`,
      };
    }

    if (viewMode === 'friend') {
      return {
        badge: `🌙 ${stats.friendName}'s Natural Habitat`,
        period: period,
        percentage: pct,
        commentary: `${stats.friendName} was most active during the ${period.toLowerCase()} (${pct}% of their sent messages, ${dominantItem.value.toLocaleString()} msgs).`,
      };
    }

    return {
      badge: '🌙 Shared Natural Habitat',
      period: stats.naturalHabitat.period,
      percentage: stats.naturalHabitat.percentage,
      commentary: stats.naturalHabitat.commentary,
    };
  }, [dominantItem, viewMode, stats]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="p-3 rounded-xl bg-[#151522] border border-white/15 shadow-2xl text-xs space-y-1">
          <p className="font-semibold text-white">{data.name}</p>
          <p className="text-white/50 text-[11px]">{data.timeRange}</p>
          <p className="text-accent-rose font-mono font-bold">
            {data.value.toLocaleString()} messages ({data.percentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-white/[0.06]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Editorial Text & Habitat Badge */}
        <div className="lg:col-span-5 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-mono uppercase tracking-widest text-accent-lavender">
            <Clock className="w-3.5 h-3.5" />
            <span>Circadian Rhythms</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white tracking-tight">
            When The Two of You Talked
          </h2>

          {/* Highlight Badge */}
          <div className="p-6 rounded-2xl glass-card border-l-4 border-l-accent-lavender relative overflow-hidden">
            <span className="text-[11px] font-mono uppercase tracking-widest text-accent-lavender block mb-1">
              {habitatInfo.badge}
            </span>
            <div className="font-serif text-3xl font-bold text-white mb-2">
              {habitatInfo.period.toUpperCase()} ({habitatInfo.percentage}%)
            </div>
            <p className="text-xs sm:text-sm text-white/60 leading-relaxed">
              {habitatInfo.commentary}
            </p>
          </div>

          {/* Toggle buttons */}
          <div className="flex p-1 bg-white/[0.04] border border-white/[0.08] rounded-xl text-xs w-fit">
            <button
              onClick={() => setViewMode('combined')}
              className={`px-3.5 py-1.5 rounded-lg transition-all ${
                viewMode === 'combined' ? 'bg-white/20 text-white font-medium' : 'text-white/50 hover:text-white'
              }`}
            >
              Combined
            </button>
            <button
              onClick={() => setViewMode('me')}
              className={`px-3.5 py-1.5 rounded-lg transition-all ${
                viewMode === 'me' ? 'bg-accent-rose/30 text-accent-rose font-medium' : 'text-white/50 hover:text-white'
              }`}
            >
              You
            </button>
            <button
              onClick={() => setViewMode('friend')}
              className={`px-3.5 py-1.5 rounded-lg transition-all ${
                viewMode === 'friend' ? 'bg-accent-slate/30 text-accent-slate font-medium' : 'text-white/50 hover:text-white'
              }`}
            >
              {stats.friendName}
            </button>
          </div>
        </div>

        {/* Right Donut Chart & Breakdown */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl glass-card shadow-2xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* Donut Chart */}
            <div className="w-full h-64 flex items-center justify-center relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    key={viewMode}
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={3}
                    dataKey="value"
                    animationDuration={800}
                    isAnimationActive={true}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(0,0,0,0.4)" />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                <span className="text-[10px] uppercase font-mono text-white/40">Dominant</span>
                <span className="font-serif text-lg font-bold text-white">
                  {habitatInfo.period}
                </span>
              </div>
            </div>

            {/* List breakdown */}
            <div className="space-y-2.5">
              {chartData.map((item) => {
                const IconComponent = PERIOD_ICONS[item.name] || Clock;
                return (
                  <div
                    key={item.name}
                    className="flex items-center justify-between p-2 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.04] transition-all text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <div>
                        <span className="text-white font-medium block">{item.name}</span>
                        <span className="text-[10px] text-white/40 block">{item.timeRange}</span>
                      </div>
                    </div>
                    <div className="text-right font-mono">
                      <span className="text-white font-bold">{item.percentage}%</span>
                      <span className="text-[10px] text-white/40 block">
                        {item.value.toLocaleString()} msgs
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};