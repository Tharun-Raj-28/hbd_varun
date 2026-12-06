import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Clock, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { FriendshipStats } from '../types/chat';

interface ResponseAnalysisProps {
  stats: FriendshipStats;
}

export const ResponseAnalysis: React.FC<ResponseAnalysisProps> = ({ stats }) => {
  const { responseStats, friendName } = stats;

  if (!responseStats.available) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-white/[0.06] text-center">
        <div className="p-6 rounded-2xl glass-card max-w-lg mx-auto text-xs text-white/50 flex items-center justify-center gap-2">
          <ShieldAlert className="w-4 h-4 text-accent-amber" />
          <span>Response timing cannot be reliably calculated from this export format.</span>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-white/[0.06]">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-mono uppercase tracking-widest text-accent-rose mb-3">
          <Zap className="w-3.5 h-3.5" />
          <span>Reaction Velocity</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white tracking-tight">
          Response Times & Turnaround
        </h2>
        <p className="text-xs sm:text-sm text-white/50 mt-1">
          Median turnaround latency during active back-and-forth threads.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Speed Card: You */}
        <div className="p-6 sm:p-8 rounded-3xl glass-card border border-white/[0.06] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono uppercase tracking-widest text-accent-rose">
                Your Median Speed
              </span>
              {(responseStats.quickReplier === stats.myName || responseStats.quickReplier === 'You') && (
                <span className="px-2.5 py-0.5 rounded-full bg-accent-rose/20 text-accent-rose text-[10px] font-mono">
                  ⚡ Fastest
                </span>
              )}
            </div>
            <div className="font-serif text-3xl sm:text-4xl font-bold text-white mb-2">
              {responseStats.medianResponseMeFormatted}
            </div>
            <p className="text-xs text-white/50">
              Average reply: {responseStats.avgResponseMeFormatted}
            </p>
          </div>

          <div className="pt-4 mt-6 border-t border-white/[0.06] flex items-center justify-between text-xs text-white/60">
            <span>Quick replies (&lt;2m):</span>
            <span className="font-mono text-white font-bold">{responseStats.quickRepliesMe}</span>
          </div>
        </div>

        {/* Speed Card: Friend */}
        <div className="p-6 sm:p-8 rounded-3xl glass-card border border-white/[0.06] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono uppercase tracking-widest text-accent-slate">
                {friendName}'s Speed
              </span>
              {responseStats.quickReplier === friendName && (
                <span className="px-2.5 py-0.5 rounded-full bg-accent-slate/20 text-accent-slate text-[10px] font-mono">
                  ⚡ Fastest
                </span>
              )}
            </div>
            <div className="font-serif text-3xl sm:text-4xl font-bold text-white mb-2">
              {responseStats.medianResponseFriendFormatted}
            </div>
            <p className="text-xs text-white/50">
              Average reply: {responseStats.avgResponseFriendFormatted}
            </p>
          </div>

          <div className="pt-4 mt-6 border-t border-white/[0.06] flex items-center justify-between text-xs text-white/60">
            <span>Quick replies (&lt;2m):</span>
            <span className="font-mono text-white font-bold">{responseStats.quickRepliesFriend}</span>
          </div>
        </div>

        {/* Speed Summary Card */}
        <div className="p-6 sm:p-8 rounded-3xl glass-card border border-white/[0.08] bg-gradient-to-br from-indigo-950/20 via-[#12121B] to-transparent flex flex-col justify-between">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-accent-lavender block mb-4">
              Lightning Reflexes
            </span>
            <div className="font-serif text-2xl font-bold text-white mb-2">
              {responseStats.quickReplier === 'Tied'
                ? 'Dead heat — equal speed!'
                : `${responseStats.quickReplier === stats.myName ? 'You' : responseStats.quickReplier} took the speed crown`}
            </div>
            <p className="text-xs text-white/60 leading-relaxed">
              Consistently responded with faster median latency across thousands of message exchanges.
            </p>
          </div>

          <div className="pt-4 mt-6 border-t border-white/[0.06] flex items-center gap-2 text-xs text-accent-lavender">
            <CheckCircle2 className="w-4 h-4" />
            <span>Fastest reply recorded: ~{Math.round(responseStats.fastestResponseSec)} seconds</span>
          </div>
        </div>
      </div>
    </section>
  );
};