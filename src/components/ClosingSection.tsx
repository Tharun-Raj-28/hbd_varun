import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles, ArrowLeft, RotateCcw, Share2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { FriendshipStats } from '../types/chat';

interface ClosingSectionProps {
  stats: FriendshipStats;
  onBackToFriends: () => void;
}

export const ClosingSection: React.FC<ClosingSectionProps> = ({ stats, onBackToFriends }) => {
  const { closingQuote, friendName } = stats;

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.8 },
        colors: ['#E0A899', '#C4B5FD', '#FCD34D', '#7E99B7', '#FFFFFF'],
      });
    } catch {
      // safe fallback
    }
  };

  useEffect(() => {
    // Fire subtle celebration on mount
    const timer = setTimeout(() => {
      triggerConfetti();
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="p-10 sm:p-16 rounded-3xl glass-card border border-white/10 relative overflow-hidden shadow-2xl bg-gradient-to-t from-[#141420] via-[#101018] to-transparent"
      >
        <button
          onClick={triggerConfetti}
          className="w-16 h-16 rounded-full bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 flex items-center justify-center mx-auto mb-8 transition-transform hover:scale-110 active:scale-95 group cursor-pointer"
          title="Click for celebration confetti!"
        >
          <Heart className="w-8 h-8 text-accent-rose group-hover:fill-accent-rose transition-colors" />
        </button>

        <span className="text-xs font-mono uppercase tracking-[0.3em] text-white/40 block mb-3">
          And After All of That...
        </span>

        <h2 className="font-serif text-3xl sm:text-5xl font-bold text-white tracking-tight mb-8">
          Somehow, you two are still here.
        </h2>

        <div className="max-w-xl mx-auto space-y-3 text-xs sm:text-sm text-white/60 leading-relaxed font-sans mb-10">
          <p>Thousands of messages.</p>
          <p>Countless random 2 AM conversations.</p>
          <p>A few radio-silent disappearances.</p>
          <p>Several effortless comebacks.</p>
        </div>

        {/* Genuine Chat Quote Highlight */}
        {closingQuote && (
          <div className="max-w-lg mx-auto p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] mb-10 text-left sm:text-center shadow-lg">
            <span className="text-[10px] font-mono text-accent-rose uppercase tracking-widest block mb-2">
              Genuine Quote from the Archive
            </span>
            <blockquote className="font-editorial text-xl sm:text-2xl italic text-accent-cream leading-snug">
              "{closingQuote.text}"
            </blockquote>
            <span className="text-xs font-mono text-white/40 block mt-2">
              — {closingQuote.sender} ({closingQuote.date})
            </span>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4 border-t border-white/[0.06]">
          <button
            onClick={onBackToFriends}
            className="px-6 py-3 rounded-full bg-white text-[#0B0B10] font-semibold text-xs sm:text-sm hover:bg-accent-cream transition-all flex items-center gap-2 shadow-lg"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Friends</span>
          </button>

          <button
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-6 py-3 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white font-medium text-xs sm:text-sm border border-white/10 transition-all flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Replay Wrapped</span>
          </button>
        </div>
      </motion.div>
    </section>
  );
};