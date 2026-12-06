import React from 'react';
import { ArrowLeft, Trash2, BarChart2 } from 'lucide-react';
import { ParsedChatResult } from '../types/chat';

interface NavigationProps {
  friends: ParsedChatResult[];
  selectedFriend: ParsedChatResult | null;
  onSelectFriend: (friend: ParsedChatResult | null) => void;
  onDeleteFriend?: (friendId: string) => void;
  onClearAll?: () => void;
  onClearData?: () => void;
  isComparing: boolean;
  onToggleCompare: () => void;
  activeSection: string;
}

export const Navigation: React.FC<NavigationProps> = ({
  friends,
  selectedFriend,
  onSelectFriend,
  onDeleteFriend,
  onClearAll,
  onClearData,
  isComparing,
  onToggleCompare,
  activeSection,
}) => {
  const sections = [
    { id: 'hero', label: 'Overview' },
    { id: 'activity', label: 'Activity' },
    { id: 'timeline', label: 'Timeline' },
    { id: 'silences', label: 'Silences' },
    { id: 'patterns', label: 'Patterns' },
    { id: 'awards', label: 'Awards' },
    { id: 'story', label: 'Story' },
  ];

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const headerOffset = 132;
      const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-[#0B0B10]/80 border-b border-white/[0.08] transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo / Back Button */}
          <div className="flex items-center gap-3">
            {selectedFriend && !isComparing ? (
              <button
                onClick={() => onSelectFriend(null)}
                className="group flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium text-white/80 bg-white/[0.06] hover:bg-white/[0.12] hover:text-white border border-white/[0.08] transition-all duration-200"
                aria-label="Back to all friends"
              >
                <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
                <span>Back to Friends</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSelectFriend(null)}
                className="flex items-center gap-2.5 text-left hover:opacity-90 transition-opacity"
              >
                <img
                  src="/icon/cute_cat.jpeg"
                  alt="Chat Wrapped"
                  className="w-9 h-9 rounded-lg object-cover border border-white/15 shadow-sm"
                />
                <div>
                  <span className="font-serif text-lg sm:text-xl tracking-tight text-white font-semibold block leading-none">
                    Chat Wrapped
                  </span>
                  <span className="text-[10px] text-white/40 tracking-wider uppercase font-mono">
                    Friendship Archive
                  </span>
                </div>
              </button>
            )}
          </div>

          {/* Center: Friend Switcher */}
          {friends.length > 0 && (
            <div className="hidden md:flex items-center gap-1.5 p-1 bg-white/[0.03] border border-white/[0.06] rounded-full">
              {friends.slice(0, 5).map(f => {
                const isSelected = selectedFriend?.id === f.id && !isComparing;
                return (
                  <button
                    key={f.id}
                    onClick={() => {
                      if (isComparing) onToggleCompare();
                      onSelectFriend(f);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`px-3.5 py-1 text-xs font-medium rounded-full transition-all duration-200 ${
                      isSelected
                        ? 'bg-white/15 text-white shadow-sm border border-white/20'
                        : 'text-white/60 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    {f.stats.friendName}
                  </button>
                );
              })}
            </div>
          )}

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Compare button */}
            {friends.length > 1 && (
              <button
                onClick={onToggleCompare}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  isComparing
                    ? 'bg-accent-slate/20 text-accent-slate border-accent-slate/40'
                    : 'bg-white/[0.04] text-white/70 border-white/[0.08] hover:text-white hover:bg-white/[0.08]'
                }`}
                title="Compare all friends leaderboard"
              >
                <BarChart2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Compare ({friends.length})</span>
              </button>
            )}
            {/* If viewing a selected friend, offer Delete Chat */}
            {selectedFriend && !isComparing && (
              <button
                onClick={() => {
                  if (onDeleteFriend) onDeleteFriend(selectedFriend.id);
                  else if (onClearData) onClearData();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-white/50 hover:text-rose-400 bg-white/[0.04] hover:bg-rose-500/10 border border-white/[0.08] hover:border-rose-500/30 transition-all"
                title={`Delete ${selectedFriend.stats.friendName}'s chat`}
                aria-label="Delete this conversation"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Delete Chat</span>
              </button>
            )}

            {/* If on friend selection or comparison, offer Clear All */}
            {(!selectedFriend || isComparing) && friends.length > 0 && (
              <button
                onClick={onClearAll || onClearData}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-white/40 hover:text-rose-400 bg-white/[0.04] hover:bg-rose-500/10 border border-white/[0.08] hover:border-rose-500/30 transition-all"
                title="Clear all chat data"
                aria-label="Clear all chat data"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Clear All</span>
              </button>
            )}
          </div>
        </div>

        {/* Level 2 Sub-Navigation Bar (when a friend is selected) */}
        {selectedFriend && !isComparing && (
          <div className="flex items-center gap-2 overflow-x-auto py-2.5 scrollbar-none border-t border-white/[0.04]">
            {sections.map(sec => (
              <button
                key={sec.id}
                onClick={() => scrollToSection(sec.id)}
                className={`px-3 py-1 text-xs whitespace-nowrap rounded-full transition-all ${
                  activeSection === sec.id
                    ? 'bg-rose-500/15 text-accent-rose border border-rose-500/30'
                    : 'text-white/50 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                {sec.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
};