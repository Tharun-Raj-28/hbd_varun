import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, MessageSquare, Moon, Calendar, Sparkles, Trash2 } from 'lucide-react';
import { ParsedChatResult } from '../types/chat';

interface FriendCardProps {
  friend: ParsedChatResult;
  onSelect: () => void;
  onDelete: () => void;
  index: number;
}

export const FriendCard: React.FC<FriendCardProps> = ({ friend, onSelect, onDelete, index }) => {
  const { stats } = friend;
  const firstYear = new Date(stats.firstDate).getFullYear();
  const lastYear = new Date(stats.lastDate).getFullYear();
  const yearRange = isNaN(firstYear) || isNaN(lastYear) ? 'Recent' : (firstYear === lastYear ? `${firstYear}` : `${firstYear} → ${lastYear}`);

  const avatars = ['👤', '🌟', '⚡', '☕', '🚀', '🔥', '🌙'];
  const avatar = avatars[index % avatars.length];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className="group relative flex flex-col justify-between p-7 rounded-2xl glass-card hover:border-white/20 transition-all duration-300 shadow-xl overflow-hidden cursor-pointer"
      onClick={onSelect}
    >
      {/* Subtle background gradient glow */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-gradient-to-br from-rose-500/10 via-purple-500/5 to-transparent blur-3xl group-hover:from-rose-500/20 transition-all" />

      <div>
        {/* Header Avatar & Date Range */}
        <div className="flex items-center justify-between mb-6">
          <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300">
            {avatar}
          </div>
          <span className="text-xs font-mono uppercase tracking-widest text-white/40 group-hover:text-accent-rose transition-colors">
            {yearRange}
          </span>
        </div>

        {/* Friend Name */}
        <h3 className="font-serif text-3xl font-bold tracking-tight text-white mb-2 group-hover:text-accent-roseLight transition-colors">
          {stats.friendName}
        </h3>

        {/* Archetype Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-xs text-accent-lavender mb-6">
          <Sparkles className="w-3.5 h-3.5 text-accent-lavender" />
          <span className="font-medium italic">"{stats.archetype}"</span>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-2 py-4 border-y border-white/[0.06] mb-6">
          <div className="text-left">
            <span className="text-[11px] text-white/40 block">Messages</span>
            <span className="text-sm font-semibold text-white">
              {stats.totalMessages.toLocaleString()}
            </span>
          </div>
          <div className="text-left">
            <span className="text-[11px] text-white/40 block">Active Days</span>
            <span className="text-sm font-semibold text-white">
              {stats.activeDaysCount.toLocaleString()}
            </span>
          </div>
          <div className="text-left">
            <span className="text-[11px] text-white/40 block">Duration</span>
            <span className="text-sm font-semibold text-accent-cream">
              {stats.durationFormatted}
            </span>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex items-center gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          className="flex-1 py-3 px-4 rounded-xl bg-white/[0.04] group-hover:bg-white/10 border border-white/[0.08] group-hover:border-white/25 flex items-center justify-between text-sm font-medium text-white transition-all duration-200"
        >
          <span>View Friendship</span>
          <ArrowRight className="w-4 h-4 text-white/50 group-hover:text-white group-hover:translate-x-1 transition-all" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="py-3 px-3 rounded-xl bg-white/[0.04] hover:bg-rose-500/20 border border-white/[0.08] hover:border-rose-500/30 text-white/40 hover:text-rose-400 transition-all duration-200"
          title={`Delete ${stats.friendName}'s chat`}
          aria-label={`Delete ${stats.friendName}'s chat`}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
};