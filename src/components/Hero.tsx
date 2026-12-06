import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, MessageCircle, ArrowDown } from 'lucide-react';
import { FriendshipStats } from '../types/chat';

interface HeroProps {
  stats: FriendshipStats;
}

const MONTH_FULL_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

function formatDateFriendly(dateStr: string): string {
  try {
    const dt = new Date(dateStr);
    if (isNaN(dt.getTime())) return dateStr;
    return `${MONTH_FULL_NAMES[dt.getMonth()]} ${dt.getFullYear()}`;
  } catch {
    return dateStr;
  }
}

export const Hero: React.FC<HeroProps> = ({ stats }) => {
  const startFormatted = formatDateFriendly(stats.firstDate);
  const endFormatted = formatDateFriendly(stats.lastDate);

  return (
    <section id="hero" className="relative pt-16 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center overflow-hidden">
      {/* Background ambient light rings */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-gradient-to-tr from-rose-500/10 via-purple-500/5 to-indigo-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Top Category Label */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-mono uppercase tracking-widest text-accent-rose mb-8">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Your Friendship Wrapped</span>
        </div>

        <p className="text-xs sm:text-sm font-mono uppercase tracking-[0.25em] text-white/50 mb-3">
          Your Friendship With
        </p>

        {/* Large Cinematic Serif Name */}
        <h1 className="font-serif text-5xl sm:text-7xl md:text-8xl font-bold tracking-tight text-white mb-8">
          {stats.friendName}
        </h1>

        {/* Date Timeline Span */}
        <div className="flex flex-col items-center justify-center gap-1.5 text-xs sm:text-sm text-white/60 font-mono tracking-wider mb-8">
          <span>{startFormatted}</span>
          <ArrowDown className="w-3.5 h-3.5 text-accent-rose animate-bounce" />
          <span>{endFormatted}</span>
        </div>

        {/* Archetype Tagline */}
        <div className="max-w-xl mx-auto mb-10">
          <p className="font-editorial text-2xl sm:text-3xl italic text-accent-cream leading-relaxed font-normal">
            "{stats.tagline || stats.archetype}"
          </p>
        </div>

        {/* Highlight Pill: Total Messages */}
        <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full glass-card border border-white/15 text-sm sm:text-base font-medium text-white shadow-2xl">
          <MessageCircle className="w-4 h-4 text-accent-rose" />
          <span>
            <strong className="font-bold text-accent-roseLight">{stats.totalMessages.toLocaleString()}</strong> messages exchanged
          </span>
        </div>
      </motion.div>
    </section>
  );
};