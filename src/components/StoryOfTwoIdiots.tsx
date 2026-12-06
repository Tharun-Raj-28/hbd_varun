import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Sparkles, Heart } from 'lucide-react';
import { FriendshipStats } from '../types/chat';

interface StoryOfTwoIdiotsProps {
  stats: FriendshipStats;
}

export const StoryOfTwoIdiots: React.FC<StoryOfTwoIdiotsProps> = ({ stats }) => {
  const { story, friendName } = stats;

  return (
    <section id="story" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-white/[0.06]">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="p-8 sm:p-14 rounded-3xl glass-card border border-white/10 relative overflow-hidden text-center shadow-2xl bg-gradient-to-b from-[#151522] to-[#0D0D14]"
      >
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-mono uppercase tracking-widest text-accent-rose mb-8">
          <BookOpen className="w-3.5 h-3.5" />
          <span>The Narrative</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-5xl font-bold text-white tracking-tight mb-8">
          The Story of Two Idiots
        </h2>

        <div className="space-y-6 max-w-2xl mx-auto text-left sm:text-center text-sm sm:text-base text-white/80 leading-relaxed font-sans">
          <p className="font-editorial text-2xl sm:text-3xl italic text-accent-cream leading-snug">
            {story.opening}
          </p>

          <p className="text-white/60">
            Neither of you knew that casual greeting would eventually turn into...
          </p>

          {/* Key Milestone Counters */}
          <div className="py-6 my-6 border-y border-white/[0.08] grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="p-3">
              <span className="font-serif text-2xl sm:text-3xl font-bold text-white block">
                {story.totalMessages.toLocaleString()}
              </span>
              <span className="text-[11px] font-mono text-white/40 uppercase tracking-wider">
                Messages
              </span>
            </div>

            <div className="p-3">
              <span className="font-serif text-2xl sm:text-3xl font-bold text-accent-amber block">
                {story.totalEmojis.toLocaleString()}
              </span>
              <span className="text-[11px] font-mono text-white/40 uppercase tracking-wider">
                Emojis Sent
              </span>
            </div>

            <div className="p-3">
              <span className="font-serif text-2xl sm:text-3xl font-bold text-accent-lavender block">
                {story.lateNightCount.toLocaleString()}
              </span>
              <span className="text-[11px] font-mono text-white/40 uppercase tracking-wider">
                Late-Night Texts
              </span>
            </div>

            <div className="p-3">
              <span className="font-serif text-2xl sm:text-3xl font-bold text-accent-slate block">
                {story.disappearancesCount}
              </span>
              <span className="text-[11px] font-mono text-white/40 uppercase tracking-wider">
                Disappearing Acts
              </span>
            </div>
          </div>

          <p className="font-editorial text-xl sm:text-2xl text-accent-roseLight italic">
            ...and one surprisingly persistent friendship.
          </p>

          <p className="text-xs sm:text-sm text-white/50 pt-2">
            {story.closing}
          </p>
        </div>
      </motion.div>
    </section>
  );
};