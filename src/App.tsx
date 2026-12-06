import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ParsedChatResult } from './types/chat';
import { parseChat } from './parsers';

// Components
import { Navigation } from './components/Navigation';
import { FriendSelector } from './components/FriendSelector';
import { FriendComparison } from './components/FriendComparison';
import { Hero } from './components/Hero';
import { StatCard } from './components/StatCard';
import { MonthlyActivityChart } from './components/MonthlyActivityChart';
import { TimeOfDayChart } from './components/TimeOfDayChart';
import { ConversationTimeline } from './components/ConversationTimeline';
import { SilenceTimeline } from './components/SilenceTimeline';
import { FriendshipPhases } from './components/FriendshipPhases';
import { PhraseAnalysis } from './components/PhraseAnalysis';
import { EmojiAnalysis } from './components/EmojiAnalysis';
import { ConversationStarters } from './components/ConversationStarters';
import { ResponseAnalysis } from './components/ResponseAnalysis';
import { FriendshipAwards } from './components/FriendshipAwards';
import { StoryOfTwoIdiots } from './components/StoryOfTwoIdiots';
import { ClosingSection } from './components/ClosingSection';
import { LoadingExperience } from './components/LoadingExperience';

const STORAGE_KEY = 'chat_wrapped_uploaded_chats_v1';
const LEGACY_SAMPLE_IDS = new Set([
  'friend-arun',
  'friend-vijay',
  'friend-varun',
  'friend-deepak',
  'friend-karthik',
]);

function App() {
  const [friends, setFriends] = useState<ParsedChatResult[]>([]);
  const [selectedFriend, setSelectedFriend] = useState<ParsedChatResult | null>(null);
  const [isComparing, setIsComparing] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>('hero');

  // Load saved uploaded chats from local storage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const realChats = parsed.filter(
            (f: any) => f && f.id && !LEGACY_SAMPLE_IDS.has(f.id) && Array.isArray(f.messages) && f.messages.length > 0
          );
          setFriends(realChats);
        }
      }
    } catch (e) {
      console.warn('Could not restore chats:', e);
    }
  }, []);

  const saveToStorage = (list: ParsedChatResult[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      console.warn('Could not persist chats:', e);
    }
  };

  const handleDeleteFriend = (friendId: string) => {
    setFriends(prev => {
      const updated = prev.filter(f => f.id !== friendId);
      saveToStorage(updated);
      if (updated.length <= 1) {
        setIsComparing(false);
      }
      return updated;
    });
    if (selectedFriend?.id === friendId) {
      setSelectedFriend(null);
    }
  };

  const handleClearAll = () => {
    setFriends([]);
    setSelectedFriend(null);
    setIsComparing(false);
    setUploadNotice(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.warn('Could not clear storage:', e);
    }
  };

  // Track scroll position to update active sub-navigation section in exact page order
  useEffect(() => {
    if (!selectedFriend || isComparing) return;

    const handleScroll = () => {
      const sectionIds = ['hero', 'activity', 'timeline', 'silences', 'patterns', 'awards', 'story'];
      const scrollMarker = window.scrollY + 180;

      // If scrolled near bottom of page, highlight final section
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80) {
        setActiveSection('story');
        return;
      }

      let current = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollMarker) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [selectedFriend, isComparing]);

  const handleFileUpload = async (files: FileList) => {
    setIsProcessing(true);
    setUploadNotice(null);
    const newFriends: ParsedChatResult[] = [];
    const failedFiles: string[] = [];

    const readPromises = Array.from(files).slice(0, 5).map((file) => {
      return new Promise<void>((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const content = e.target?.result as string;
          if (content) {
            try {
              const parsed = parseChat(content, file.name);
              if (parsed.messages.length > 0 && parsed.stats.totalMessages > 0) {
                newFriends.push(parsed);
              } else {
                failedFiles.push(file.name);
              }
            } catch (err) {
              console.error('Error parsing file:', file.name, err);
              failedFiles.push(file.name);
            }
          } else {
            failedFiles.push(file.name);
          }
          resolve();
        };
        reader.onerror = () => {
          failedFiles.push(file.name);
          resolve();
        };
        reader.readAsText(file);
      });
    });

    await Promise.all(readPromises);
    setIsProcessing(false);

    if (failedFiles.length > 0) {
      setUploadNotice(`Could not find valid chat messages in: ${failedFiles.join(', ')}. Make sure it is a WhatsApp (.txt) or Telegram (.json) export.`);
    }

    if (newFriends.length > 0) {
      setFriends(prev => {
        const realExisting = prev.filter(
          f => !LEGACY_SAMPLE_IDS.has(f.id) && !newFriends.some(nf => nf.fileName === f.fileName)
        );
        const combined = [...newFriends, ...realExisting].slice(0, 5);
        saveToStorage(combined);
        return combined;
      });
      // Keep on friend card selection screen so user can see and choose the friend card to visit
      setSelectedFriend(null);
      setIsComparing(false);
    }
  };

  const handleSelectFriend = (friend: ParsedChatResult | null) => {
    setIsComparing(false);
    setSelectedFriend(friend);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#0B0B10] text-[#F5EBE0] antialiased selection:bg-rose-500/30 selection:text-rose-200">
      {/* Top Main Navigation */}
      <Navigation
        friends={friends}
        selectedFriend={selectedFriend}
        onSelectFriend={handleSelectFriend}
        onDeleteFriend={handleDeleteFriend}
        onClearAll={handleClearAll}
        isComparing={isComparing}
        onToggleCompare={() => {
          setIsComparing(!isComparing);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        activeSection={activeSection}
      />

      {/* Loading Overlay */}
      {isProcessing && (
        <LoadingExperience onComplete={() => setIsProcessing(false)} />
      )}

      {/* Main Content Area */}
      <main className="w-full">
        <AnimatePresence mode="wait">
          {isComparing ? (
            <motion.div
              key="comparison"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <FriendComparison
                friends={friends}
                onSelectFriend={(f) => {
                  setIsComparing(false);
                  setSelectedFriend(f);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onBack={() => setIsComparing(false)}
              />
            </motion.div>
          ) : selectedFriend ? (
            <motion.div
              key={selectedFriend.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <Hero stats={selectedFriend.stats} />
              <StatCard stats={selectedFriend.stats} />
              <MonthlyActivityChart stats={selectedFriend.stats} />
              <TimeOfDayChart stats={selectedFriend.stats} />
              <ConversationTimeline
                events={selectedFriend.stats.timeline}
                friendName={selectedFriend.stats.friendName}
              />
              <SilenceTimeline
                gaps={selectedFriend.stats.gaps}
                longestGap={selectedFriend.stats.longestGap}
                friendName={selectedFriend.stats.friendName}
              />
              <FriendshipPhases
                phases={selectedFriend.stats.phases}
                friendName={selectedFriend.stats.friendName}
              />
              <PhraseAnalysis
                phrases={selectedFriend.stats.phrases}
                topFriendPhrases={selectedFriend.stats.topFriendPhrases}
                goodNightCount={selectedFriend.stats.signOffStats.goodNightTotal}
                friendName={selectedFriend.stats.friendName}
              />
              <EmojiAnalysis
                emojis={selectedFriend.stats.emojis}
                imbalanceCommentary={selectedFriend.stats.emojiImbalanceCommentary}
                friendName={selectedFriend.stats.friendName}
              />
              <ConversationStarters stats={selectedFriend.stats} />
              <ResponseAnalysis stats={selectedFriend.stats} />
              <FriendshipAwards
                awards={selectedFriend.stats.awards}
                friendName={selectedFriend.stats.friendName}
              />
              <StoryOfTwoIdiots stats={selectedFriend.stats} />
              <ClosingSection
                stats={selectedFriend.stats}
                onBackToFriends={() => handleSelectFriend(null)}
              />
            </motion.div>
          ) : (
            <motion.div
              key="selector"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <FriendSelector
                friends={friends}
                onSelectFriend={(f) => handleSelectFriend(f)}
                onDeleteFriend={handleDeleteFriend}
                onFileUpload={handleFileUpload}
                isProcessing={isProcessing}
                uploadNotice={uploadNotice}
                onDismissNotice={() => setUploadNotice(null)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
