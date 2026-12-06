import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart2, Award, Flame, Moon, Send, Smile, PauseCircle, ArrowRight } from 'lucide-react';
import { ParsedChatResult, FriendComparisonMetric } from '../types/chat';
import { buildComparisonMetrics } from '../analytics/comparison';

interface FriendComparisonProps {
  friends: ParsedChatResult[];
  onSelectFriend: (friend: ParsedChatResult) => void;
  onBack: () => void;
}

export const FriendComparison: React.FC<FriendComparisonProps> = ({
  friends,
  onSelectFriend,
  onBack,
}) => {
  const [metricKey, setMetricKey] = useState<keyof FriendComparisonMetric>('totalMessages');

  const metrics = buildComparisonMetrics(friends);

  const categories: { key: keyof FriendComparisonMetric; label: string; icon: any; unit: string }[] = [
    { key: 'totalMessages', label: 'Total Messages', icon: Flame, unit: 'msgs' },
    { key: 'activeMonths', label: 'Active Months', icon: Award, unit: 'months' },
    { key: 'lateNightPercentage', label: 'Late-Night %', icon: Moon, unit: '%' },
    { key: 'startersPercentage', label: 'You Started %', icon: Send, unit: '%' },
    { key: 'emojiCount', label: 'Total Emojis', icon: Smile, unit: 'emojis' },
    { key: 'broCount', label: '"Bro" Usages', icon: Flame, unit: 'times' },
    { key: 'longestSilenceDays', label: 'Longest Silence', icon: PauseCircle, unit: 'days' },
  ];

  // Sort by selected metric descending
  const sorted = [...metrics].sort((a, b) => Number(b[metricKey]) - Number(a[metricKey]));
  const maxValue = Math.max(1, ...sorted.map(m => Number(m[metricKey]) || 0));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-10 gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-accent-slate block mb-1">
            Side-by-Side Analysis
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white tracking-tight">
            Friendship Leaderboard
          </h1>
          <p className="text-xs sm:text-sm text-white/50 mt-1">
            Comparing communication patterns across all {friends.length} friends.
          </p>
        </div>

        <button
          onClick={onBack}
          className="px-4 py-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white text-xs font-medium border border-white/10 w-fit transition-all"
        >
          ← Back to Friends Grid
        </button>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
        {categories.map(cat => {
          const Icon = cat.icon;
          const isActive = metricKey === cat.key;
          return (
            <button
              key={cat.key}
              onClick={() => setMetricKey(cat.key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-accent-slate/30 text-white border border-accent-slate/50 shadow-md'
                  : 'bg-white/[0.03] hover:bg-white/[0.08] text-white/60 border border-white/[0.06]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Ranked Leaderboard Bars */}
      <div className="p-6 sm:p-8 rounded-3xl glass-card border border-white/[0.08] shadow-2xl space-y-5">
        {sorted.map((item, idx) => {
          const val = Number(item[metricKey]);
          const pct = Math.round((val / maxValue) * 100);
          const currentCat = categories.find(c => c.key === metricKey);
          const friendObj = friends.find(f => f.id === item.friendId);

          return (
            <motion.div
              key={item.friendId}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              onClick={() => friendObj && onSelectFriend(friendObj)}
              className="p-4 rounded-2xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.04] hover:border-white/20 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <span className="w-6 font-mono text-sm text-white/40 font-bold">
                    #{idx + 1}
                  </span>
                  <span className="font-serif text-lg font-bold text-white group-hover:text-accent-roseLight transition-colors">
                    {item.friendName}
                  </span>
                  <span className="text-xs text-white/40 italic hidden sm:inline font-editorial">
                    "{item.archetype}"
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm sm:text-base font-bold text-accent-cream">
                    {val.toLocaleString()} {currentCat?.unit}
                  </span>
                  <ArrowRight className="w-4 h-4 text-white/30 group-hover:text-white group-hover:translate-x-1 transition-all" />
                </div>
              </div>

              {/* Bar Fill */}
              <div className="w-full h-2.5 bg-white/[0.04] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(4, pct)}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  className={`h-full rounded-full ${
                    idx === 0
                      ? 'bg-gradient-to-r from-amber-400 to-accent-rose'
                      : 'bg-gradient-to-r from-slate-500 to-accent-slate'
                  }`}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};