import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PauseCircle, ArrowDown, UserCheck, MessageSquare, Sparkles, SlidersHorizontal } from 'lucide-react';
import { ConversationGap } from '../types/chat';

interface SilenceTimelineProps {
  gaps: ConversationGap[];
  longestGap: ConversationGap | null;
  friendName: string;
}

export const SilenceTimeline: React.FC<SilenceTimelineProps> = ({ gaps, longestGap, friendName }) => {
  const [sortBy, setSortBy] = useState<'longest' | 'chrono'>('longest');

  const sortedGaps = [...gaps].sort((a, b) => {
    if (sortBy === 'longest') {
      return b.durationDays - a.durationDays;
    }
    return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
  });

  if (gaps.length === 0) {
    return (
      <section id="silences" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-white/[0.06] text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-mono uppercase tracking-widest text-accent-slate mb-3">
          <PauseCircle className="w-3.5 h-3.5" />
          <span>Silence Timelines</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white tracking-tight mb-3">
          Unbroken Connection
        </h2>
        <p className="text-xs sm:text-sm text-white/50 max-w-md mx-auto">
          No communication gaps greater than 20 days were detected. You two stayed consistently in touch!
        </p>
      </section>
    );
  }

  return (
    <section id="silences" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-white/[0.06]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-mono uppercase tracking-widest text-accent-slate mb-3">
            <PauseCircle className="w-3.5 h-3.5" />
            <span>The Quiet Chapters</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Conversation Silences ({gaps.length})
          </h2>
          <p className="text-xs sm:text-sm text-white/50 mt-1 max-w-xl">
            Only silences strictly greater than 20 days. Notice how each time the silence broke, conversations resumed without skipping a beat.
          </p>
        </div>

        {/* Sort Toggle */}
        <div className="flex p-1 bg-white/[0.04] border border-white/[0.08] rounded-xl text-xs w-fit">
          <button
            onClick={() => setSortBy('longest')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              sortBy === 'longest' ? 'bg-white/20 text-white font-medium' : 'text-white/50 hover:text-white'
            }`}
          >
            Longest First
          </button>
          <button
            onClick={() => setSortBy('chrono')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              sortBy === 'chrono' ? 'bg-white/20 text-white font-medium' : 'text-white/50 hover:text-white'
            }`}
          >
            Chronological
          </button>
        </div>
      </div>

      {/* Hero Highlight: Longest Silence Reconnection */}
      {longestGap && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-10 p-8 rounded-3xl glass-card border border-accent-slate/30 relative overflow-hidden bg-gradient-to-br from-slate-900/40 via-[#12121B] to-transparent shadow-2xl"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase tracking-widest text-accent-slate block">
                Longest Disappearance Recorded
              </span>
              <div className="font-serif text-4xl sm:text-5xl font-bold text-white tracking-tight">
                {longestGap.durationDays} DAYS LATER...
              </div>
              <p className="text-xs sm:text-sm text-white/60">
                {longestGap.startDate} &nbsp;→&nbsp; {longestGap.endDate}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 max-w-md w-full">
              <span className="text-[10px] font-mono text-white/40 block mb-1">
                Reconnected by {longestGap.reconnectedBy}:
              </span>
              <blockquote className="font-editorial text-lg sm:text-xl italic text-accent-cream mb-3">
                "{longestGap.reconnectionQuote}"
              </blockquote>
              <div className="text-xs text-accent-slate font-mono flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>And {longestGap.messagesInFirstWeek.toLocaleString()} messages followed that week.</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Grid of Silences */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {sortedGaps.map((gap, idx) => (
          <motion.div
            key={gap.id}
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: idx * 0.05 }}
            className="p-6 rounded-2xl glass-card relative overflow-hidden group hover:border-white/20 transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-xs font-mono text-accent-slate font-semibold">
                <span>🌫️ {gap.durationDays} DAY SILENCE</span>
              </div>
              <span className="text-[11px] font-mono text-white/40">
                {gap.startDate}
              </span>
            </div>

            {/* Silence step visualizer */}
            <div className="space-y-3 my-4 text-xs">
              <div className="flex items-center justify-between text-white/60">
                <span>Last message before silence:</span>
                <span className="font-mono text-white/80">{gap.startDate}</span>
              </div>

              <div className="flex items-center gap-3 py-1">
                <div className="h-6 w-0.5 bg-accent-slate/40 ml-4" />
                <span className="text-[11px] font-mono text-accent-slate/80 italic">
                  {gap.durationDays} days of radio silence
                </span>
              </div>

              <div className="flex items-center justify-between text-white/60">
                <span>Conversation returned:</span>
                <span className="font-mono text-white/80">{gap.endDate}</span>
              </div>
            </div>

            {/* Reconnection footer */}
            <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <UserCheck className="w-3.5 h-3.5 text-accent-rose" />
                <span className="text-white/70">
                  Broken by: <strong className="text-white">{gap.reconnectedBy}</strong>
                </span>
              </div>
              <span className="font-mono text-[11px] text-accent-cream">
                +{gap.messagesInFirstDay} msgs day 1
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};