import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquareCode, Moon, Sparkles, ChevronDown, ChevronUp, Tag } from 'lucide-react';
import { NormalizedPhraseGroup } from '../types/chat';

interface PhraseAnalysisProps {
  phrases: NormalizedPhraseGroup[];
  topFriendPhrases: { phrase: string; count: number }[];
  goodNightCount: number;
  friendName: string;
}

export const PhraseAnalysis: React.FC<PhraseAnalysisProps> = ({
  phrases,
  topFriendPhrases,
  goodNightCount,
  friendName,
}) => {
  const [expandedFamily, setExpandedFamily] = useState<string | null>(null);
  const [showAllFriendPhrases, setShowAllFriendPhrases] = useState<boolean>(false);

  const visibleFriendPhrases = showAllFriendPhrases
    ? topFriendPhrases
    : topFriendPhrases.slice(0, 6);

  return (
    <section id="patterns" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-white/[0.06]">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-mono uppercase tracking-widest text-accent-rose mb-3">
          <MessageSquareCode className="w-3.5 h-3.5" />
          <span>Linguistic DNA</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white tracking-tight">
          Things You Always Say
        </h2>
        <p className="text-xs sm:text-sm text-white/50 mt-1">
          Normalized semantic patterns, recurring slang, and signature catchphrases.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Normalized Families */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-xs font-mono uppercase tracking-widest text-white/40 mb-3">
            Semantic Phrase Families
          </h3>

          {phrases.map((group) => {
            const isExpanded = expandedFamily === group.family;
            return (
              <div
                key={group.family}
                className="p-5 sm:p-6 rounded-2xl glass-card border border-white/[0.06] hover:border-white/15 transition-all"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Tag className="w-3.5 h-3.5 text-accent-rose" />
                      <h4 className="font-serif text-lg sm:text-xl font-bold text-white">
                        {group.family}
                      </h4>
                    </div>
                    <span className="text-xs text-white/50 block mt-0.5 font-mono">
                      {group.totalCount.toLocaleString()} total occurrences ({group.meCount} you · {group.friendCount} {friendName})
                    </span>
                  </div>

                  <button
                    onClick={() => setExpandedFamily(isExpanded ? null : group.family)}
                    className="px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs text-white/70 flex items-center gap-1 transition-all"
                  >
                    <span>{isExpanded ? 'Hide' : 'Variations'}</span>
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {/* Progress ratio bar */}
                <div className="w-full h-1.5 bg-white/[0.05] rounded-full overflow-hidden my-3 flex">
                  <div
                    className="h-full bg-accent-rose"
                    style={{ width: `${Math.round((group.meCount / Math.max(1, group.totalCount)) * 100)}%` }}
                    title={`You: ${group.meCount}`}
                  />
                  <div
                    className="h-full bg-accent-slate"
                    style={{ width: `${Math.round((group.friendCount / Math.max(1, group.totalCount)) * 100)}%` }}
                    title={`${friendName}: ${group.friendCount}`}
                  />
                </div>

                {/* Expanded Variations Breakdown */}
                <AnimatePresence>
                  {isExpanded && group.variations.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="pt-3 mt-3 border-t border-white/[0.06] flex flex-wrap gap-2"
                    >
                      {group.variations.map((v) => (
                        <span
                          key={v.phrase}
                          className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs font-mono text-white/80"
                        >
                          "{v.phrase}" &nbsp;
                          <span className="text-accent-rose text-[10px]">{v.count}</span>
                        </span>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Right Column: Friend's Signature Expressions & Good Night Card */}
        <div className="lg:col-span-5 space-y-6">
          {/* Good Night Count Feature Card */}
          {goodNightCount > 0 && (
            <div className="p-6 rounded-3xl glass-card border border-accent-lavender/30 bg-gradient-to-br from-purple-950/20 via-[#12121B] to-transparent shadow-xl">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-accent-lavender mb-2">
                <Moon className="w-4 h-4" />
                <span>Good Night Count</span>
              </div>
              <div className="font-serif text-4xl sm:text-5xl font-bold text-white mb-2">
                {goodNightCount.toLocaleString()} times
              </div>
              <p className="text-xs text-white/60">
                Recognized normalized variations: <code className="text-accent-lavender bg-white/5 px-1 py-0.5 rounded">gn</code>, <code className="text-accent-lavender bg-white/5 px-1 py-0.5 rounded">good night</code>, <code className="text-accent-lavender bg-white/5 px-1 py-0.5 rounded">sleep well</code>.
              </p>
            </div>
          )}

          {/* Things Friend Said Too Many Times */}
          <div className="p-6 rounded-3xl glass-card border border-white/[0.06]">
            <h3 className="text-xs font-mono uppercase tracking-widest text-white/40 mb-4">
              Things {friendName} Said Way Too Many Times
            </h3>

            {visibleFriendPhrases.length > 0 ? (
              <div className="space-y-2.5">
                {visibleFriendPhrases.map((item, idx) => (
                  <div
                    key={item.phrase}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.04] transition-all text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-white/30 text-[10px] w-4">#{idx + 1}</span>
                      <span className="font-medium text-white">"{item.phrase}"</span>
                    </div>
                    <span className="font-mono font-bold text-accent-rose">
                      {item.count.toLocaleString()}
                    </span>
                  </div>
                ))}

                {topFriendPhrases.length > 6 && (
                  <button
                    onClick={() => setShowAllFriendPhrases(!showAllFriendPhrases)}
                    className="w-full mt-3 py-2 text-xs text-center text-white/50 hover:text-white transition-colors"
                  >
                    {showAllFriendPhrases ? 'Show Less' : `+ Show ${topFriendPhrases.length - 6} more`}
                  </button>
                )}
              </div>
            ) : (
              <p className="text-xs text-white/40 py-4 text-center">
                Not enough repeated phrases isolated for this chat.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};