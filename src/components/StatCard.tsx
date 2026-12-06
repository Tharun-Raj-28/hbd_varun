import React from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Moon, Calendar, PauseCircle, Clock, Award } from 'lucide-react';
import { FriendshipStats } from '../types/chat';

interface StatGridProps {
  stats: FriendshipStats;
}

export const StatCard: React.FC<StatGridProps> = ({ stats }) => {
  const cards = [
    {
      label: 'Messages',
      value: stats.totalMessages.toLocaleString(),
      subtext: `${stats.percentByMe}% You · ${stats.percentByFriend}% ${stats.friendName}`,
      icon: MessageSquare,
      accent: 'text-accent-rose',
    },
    {
      label: 'Good Nights',
      value: stats.signOffStats.goodNightTotal.toLocaleString(),
      subtext: `${stats.signOffStats.goodNightMe} by you · ${stats.signOffStats.goodNightFriend} by ${stats.friendName}`,
      icon: Moon,
      accent: 'text-accent-lavender',
    },
    {
      label: 'Active Days',
      value: stats.activeDaysCount.toLocaleString(),
      subtext: `${stats.longestStreakDays}-day streak record`,
      icon: Calendar,
      accent: 'text-accent-amber',
    },
    {
      label: 'Long Silences',
      value: `${stats.gaps.length}`,
      subtext: stats.longestGap ? `Longest: ${stats.longestGap.durationDays} days` : 'No gaps > 20 days',
      icon: PauseCircle,
      accent: 'text-accent-slate',
    },
    {
      label: 'Friendship Duration',
      value: stats.durationFormatted,
      subtext: `${stats.activeMonthsCount} active / ${stats.totalPossibleMonths} total mos`,
      icon: Clock,
      accent: 'text-accent-mint',
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="p-5 sm:p-6 rounded-2xl glass-card relative overflow-hidden group hover:border-white/20 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-white/40">
                  {card.label}
                </span>
                <Icon className={`w-4 h-4 ${card.accent} opacity-70 group-hover:opacity-100 transition-opacity`} />
              </div>

              <div className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight mb-2">
                {card.value}
              </div>

              <p className="text-[11px] sm:text-xs text-white/50 leading-tight">
                {card.subtext}
              </p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};