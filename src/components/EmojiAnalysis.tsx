import React from 'react';
import { motion } from 'framer-motion';
import { Smile, Sparkles } from 'lucide-react';
import { EmojiStat } from '../types/chat';

interface EmojiAnalysisProps {
  emojis: EmojiStat[];
  imbalanceCommentary: string;
  friendName: string;
}

export const EmojiAnalysis: React.FC<EmojiAnalysisProps> = ({
  emojis,
  imbalanceCommentary,
  friendName,
}) => {
  if (emojis.length === 0) return null;

  const topEmoji = emojis[0];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-white/[0.06]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Insight Card */}
        <div className="lg:col-span-5 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-mono uppercase tracking-widest text-accent-amber">
            <Smile className="w-3.5 h-3.5" />
            <span>Visual Vocabulary</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white tracking-tight">
            The Emoji Hierarchy
          </h2>

          {/* Imbalance Commentary Card */}
          <div className="p-6 rounded-3xl glass-card border border-accent-amber/25 bg-gradient-to-br from-amber-950/20 via-[#12121B] to-transparent shadow-xl">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-4xl">{topEmoji.emoji}</span>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-accent-amber block">
                  Top Overall Reaction
                </span>
                <span className="font-serif text-xl font-bold text-white">
                  {topEmoji.total.toLocaleString()} uses
                </span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-white/70 leading-relaxed italic">
              "{imbalanceCommentary}"
            </p>
          </div>
        </div>

        {/* Right Ranked Grid */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl glass-card border border-white/[0.06] shadow-2xl">
          <h3 className="text-xs font-mono uppercase tracking-widest text-white/40 mb-6">
            Ranked Emoji Frequencies
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {emojis.slice(0, 9).map((item, idx) => (
              <motion.div
                key={item.emoji}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                className="p-3.5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.05] transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl sm:text-3xl">{item.emoji}</span>
                  <span className="text-[10px] font-mono text-white/30">#{idx + 1}</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-white block font-mono">
                    {item.total.toLocaleString()}
                  </span>
                  <span className="text-[9px] text-white/40 block font-mono">
                    {item.me} you · {item.friend} {friendName.split(' ')[0]}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};