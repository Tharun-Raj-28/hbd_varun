import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Sparkles, Flame, Moon, MessageSquare, ChevronDown, ChevronUp, Zap, Clock } from 'lucide-react';
import { TimelineEvent } from '../types/chat';

interface ConversationTimelineProps {
  events: TimelineEvent[];
  friendName: string;
}

export const ConversationTimeline: React.FC<ConversationTimelineProps> = ({ events, friendName }) => {
  const [expandedId, setExpandedId] = useState<string | null>(events.length > 0 ? events[0].id : null);

  const getEventIcon = (type: TimelineEvent['type']) => {
    switch (type) {
      case 'start':
        return <Sparkles className="w-4 h-4 text-accent-rose" />;
      case 'spike':
        return <Flame className="w-4 h-4 text-accent-amber" />;
      case 'comeback':
        return <Zap className="w-4 h-4 text-emerald-400" />;
      case 'rare':
        return <Moon className="w-4 h-4 text-purple-400" />;
      case 'silence':
        return <Clock className="w-4 h-4 text-accent-slate" />;
      default:
        return <MessageSquare className="w-4 h-4 text-accent-lavender" />;
    }
  };

  const getBadgeStyle = (type: TimelineEvent['type']) => {
    switch (type) {
      case 'comeback':
        return 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30';
      case 'rare':
        return 'bg-purple-500/15 text-purple-300 border border-purple-500/30';
      case 'spike':
        return 'bg-amber-500/15 text-accent-amber border border-amber-500/30';
      case 'start':
        return 'bg-rose-500/15 text-accent-rose border border-rose-500/30';
      default:
        return 'bg-white/[0.06] text-accent-cream';
    }
  };

  return (
    <section id="timeline" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-white/[0.06]">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-mono uppercase tracking-widest text-accent-rose mb-3">
          <Calendar className="w-3.5 h-3.5" />
          <span>Chronicles</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white tracking-tight">
          Friendship Milestones
        </h2>
        <p className="text-xs sm:text-sm text-white/50 mt-1">
          The defining moments and turning points of your archive.
        </p>
      </div>

      <div className="relative border-l border-white/10 ml-4 sm:ml-8 space-y-8">
        {events.map((evt, idx) => {
          const isExpanded = expandedId === evt.id;
          return (
            <motion.div
              key={evt.id}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="relative pl-8 sm:pl-10"
            >
              {/* Timeline Marker Dot */}
              <div
                className="absolute -left-[17px] top-1.5 w-8 h-8 rounded-full bg-[#12121B] border border-white/20 flex items-center justify-center shadow-lg cursor-pointer hover:scale-110 transition-transform"
                onClick={() => setExpandedId(isExpanded ? null : evt.id)}
              >
                {getEventIcon(evt.type)}
              </div>

              {/* Event Card */}
              <div
                onClick={() => setExpandedId(isExpanded ? null : evt.id)}
                className={`p-5 sm:p-6 rounded-2xl glass-card border transition-all duration-300 cursor-pointer ${
                  isExpanded ? 'border-white/25 bg-[#171725]' : 'hover:border-white/15'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-white/40 uppercase tracking-widest">
                      {evt.month} {evt.year}
                    </span>
                    {evt.stats && (
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono ${getBadgeStyle(evt.type)}`}>
                        {evt.stats}
                      </span>
                    )}
                  </div>
                  <button className="text-white/40 hover:text-white transition-colors">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>

                <h3 className="font-serif text-lg sm:text-xl font-bold text-white mt-1 mb-1">
                  {evt.title}
                </h3>
                <p className="text-xs sm:text-sm text-white/60">
                  {evt.description}
                </p>

                {/* Expandable Quote / Context */}
                <AnimatePresence>
                  {isExpanded && evt.quote && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="mt-4 pt-4 border-t border-white/[0.06]"
                    >
                      <blockquote className="font-editorial text-base sm:text-lg italic text-accent-cream border-l-2 border-accent-rose pl-3 py-0.5">
                        "{evt.quote}"
                      </blockquote>
                      {evt.quoteSender && (
                        <span className="text-[11px] font-mono text-white/40 block mt-1 pl-3">
                          — {evt.quoteSender}
                        </span>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};