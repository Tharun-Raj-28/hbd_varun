import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Award, Sparkles, CheckCircle } from 'lucide-react';
import { FriendshipAward } from '../types/chat';

interface FriendshipAwardsProps {
  awards: FriendshipAward[];
  friendName: string;
}

export const FriendshipAwards: React.FC<FriendshipAwardsProps> = ({ awards, friendName }) => {
  if (awards.length === 0) return null;

  return (
    <section id="awards" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-white/[0.06]">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-mono uppercase tracking-widest text-accent-amber mb-3">
          <Trophy className="w-3.5 h-3.5" />
          <span>Accolades & Honors</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white tracking-tight">
          The Friendship Superlatives
        </h2>
        <p className="text-xs sm:text-sm text-white/50 mt-1">
          Measurable, mathematically verified honors calculated straight from the chat logs.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {awards.map((award, idx) => {
          const isWinnerMe = award.isMe;
          return (
            <motion.div
              key={award.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="p-6 sm:p-7 rounded-3xl glass-card border border-white/[0.06] hover:border-white/20 transition-all flex flex-col justify-between shadow-xl relative overflow-hidden group"
            >
              {/* Subtle background glow */}
              <div className="absolute top-0 right-0 -mr-10 -mt-10 w-32 h-32 rounded-full bg-accent-amber/5 group-hover:bg-accent-amber/10 blur-2xl transition-all" />

              <div>
                {/* Header Trophy & Winner Badge */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl p-2.5 rounded-2xl bg-white/[0.04] border border-white/10 group-hover:scale-110 transition-transform">
                    {award.icon}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                      isWinnerMe
                        ? 'bg-accent-rose/15 text-accent-rose border-accent-rose/30'
                        : 'bg-accent-slate/15 text-accent-slate border-accent-slate/30'
                    }`}
                  >
                    🏆 {award.winner}
                  </span>
                </div>

                {/* Award Title */}
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-white tracking-tight mb-2">
                  {award.title}
                </h3>

                {/* Subtext */}
                <p className="text-xs text-white/60 leading-relaxed mb-6">
                  {award.subtext}
                </p>
              </div>

              {/* Verified Stat Value */}
              <div className="pt-4 border-t border-white/[0.06]">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-base sm:text-lg font-bold text-accent-cream">
                    {award.statValue}
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-white/40">
                    Verified Stat
                  </span>
                </div>
                <p className="text-[11px] text-white/40 mt-0.5">
                  {award.statDescription}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};