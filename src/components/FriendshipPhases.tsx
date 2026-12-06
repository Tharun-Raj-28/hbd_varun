import React from 'react';
import { motion } from 'framer-motion';
import { Layers, Quote, Sparkles, Moon, MessageCircle } from 'lucide-react';
import { FriendshipPhase } from '../types/chat';

interface FriendshipPhasesProps {
  phases: FriendshipPhase[];
  friendName: string;
}

export const FriendshipPhases: React.FC<FriendshipPhasesProps> = ({ phases, friendName }) => {
  if (phases.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-white/[0.06]">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-mono uppercase tracking-widest text-accent-lavender mb-3">
          <Layers className="w-3.5 h-3.5" />
          <span>Chapters & Eras</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white tracking-tight">
          The Friendship Eras
        </h2>
        <p className="text-xs sm:text-sm text-white/50 mt-1">
          How your conversations shifted and evolved over the years.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        {phases.map((phase, idx) => (
          <motion.div
            key={phase.id}
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: idx * 0.1 }}
            className="p-8 rounded-3xl glass-card relative overflow-hidden flex flex-col justify-between group hover:border-white/20 transition-all shadow-xl"
          >
            <div>
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-[11px] font-mono text-accent-lavender font-semibold">
                  ERA {idx + 1}
                </span>
                <span className="text-xs font-mono text-white/40">
                  {phase.dateRange}
                </span>
              </div>

              {/* Title */}
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-tight mb-3">
                {phase.title.toUpperCase()}
              </h3>

              {/* Description */}
              <p className="text-xs sm:text-sm text-white/70 leading-relaxed mb-6">
                {phase.description}
              </p>

              {/* Phase Stats */}
              <div className="grid grid-cols-3 gap-2 py-3 px-4 rounded-xl bg-white/[0.02] border border-white/[0.04] mb-6 text-center">
                <div>
                  <span className="text-[10px] uppercase font-mono text-white/40 block">Volume</span>
                  <span className="text-xs sm:text-sm font-bold text-white">
                    {phase.totalMessages.toLocaleString()} msgs
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-mono text-white/40 block">Nighttime</span>
                  <span className="text-xs sm:text-sm font-bold text-accent-lavender">
                    {phase.nighttimePercentage}% late
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-mono text-white/40 block">Threads</span>
                  <span className="text-xs sm:text-sm font-bold text-accent-cream">
                    {phase.conversationThreads} sessions
                  </span>
                </div>
              </div>
            </div>

            {/* Genuine Quote from Era */}
            {phase.genuineQuote && (
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] relative">
                <Quote className="w-4 h-4 text-accent-rose/60 mb-1" />
                <p className="font-editorial text-base sm:text-lg italic text-accent-cream">
                  "{phase.genuineQuote}"
                </p>
                {phase.quoteSender && (
                  <span className="text-[10px] font-mono text-white/40 block text-right mt-1">
                    — {phase.quoteSender}
                  </span>
                )}
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </section>
  );
};