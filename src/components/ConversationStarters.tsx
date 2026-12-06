import React from 'react';
import { motion } from 'framer-motion';
import { Send, Zap, Clock, Users } from 'lucide-react';
import { FriendshipStats } from '../types/chat';

interface ConversationStartersProps {
  stats: FriendshipStats;
}

export const ConversationStarters: React.FC<ConversationStartersProps> = ({ stats }) => {
  const { starterStats, friendName } = stats;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-white/[0.06]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Explanation */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-mono uppercase tracking-widest text-accent-rose">
            <Send className="w-3.5 h-3.5" />
            <span>Initiation Dynamics</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Who Reaches Out First?
          </h2>

          <p className="text-xs sm:text-sm text-white/60 leading-relaxed">
            A new conversation thread is measured whenever communication pauses for at least 6 hours. Across <strong className="text-white">{starterStats.totalConversations.toLocaleString()} total conversation threads</strong>, here is how you both divided the spark.
          </p>

          {/* Commentary callout */}
          <div className="p-5 rounded-2xl glass-card border border-white/[0.08]">
            <p className="font-editorial text-lg italic text-accent-cream">
              "{starterStats.commentary}"
            </p>
          </div>
        </div>

        {/* Right Initiation Visualizer */}
        <div className="lg:col-span-6 p-6 sm:p-8 rounded-3xl glass-card border border-white/[0.06] shadow-2xl space-y-6">
          <h3 className="text-xs font-mono uppercase tracking-widest text-white/40">
            Initiation Distribution
          </h3>

          {/* Dual Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-accent-rose font-medium">You ({starterStats.percentMe}%)</span>
              <span className="text-accent-slate font-medium">{friendName} ({starterStats.percentFriend}%)</span>
            </div>

            <div className="w-full h-4 bg-white/[0.05] rounded-full overflow-hidden flex p-0.5">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${starterStats.percentMe}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-rose-400 to-accent-rose rounded-full"
              />
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${starterStats.percentFriend}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-slate-500 to-accent-slate rounded-full ml-1"
              />
            </div>
          </div>

          {/* Metrics summary */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/[0.06]">
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
              <span className="text-[10px] font-mono text-white/40 uppercase block">Started By You</span>
              <span className="text-xl font-serif font-bold text-white">
                {starterStats.startedByMe.toLocaleString()}
              </span>
              <span className="text-[11px] text-white/40 block mt-0.5">
                {starterStats.followUpsByMe} follow-up streaks
              </span>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
              <span className="text-[10px] font-mono text-white/40 uppercase block">Started By {friendName}</span>
              <span className="text-xl font-serif font-bold text-white">
                {starterStats.startedByFriend.toLocaleString()}
              </span>
              <span className="text-[11px] text-white/40 block mt-0.5">
                {starterStats.followUpsByFriend} follow-up streaks
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};