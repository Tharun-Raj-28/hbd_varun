import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, Plus, Sparkles, Shield, FileText, CheckCircle } from 'lucide-react';
import { ParsedChatResult } from '../types/chat';
import { FriendCard } from './FriendCard';

interface FriendSelectorProps {
  friends: ParsedChatResult[];
  onSelectFriend: (friend: ParsedChatResult) => void;
  onDeleteFriend: (friendId: string) => void;
  onFileUpload: (files: FileList) => void;
  isProcessing: boolean;
  uploadNotice?: string | null;
  onDismissNotice?: () => void;
}

export const FriendSelector: React.FC<FriendSelectorProps> = ({
  friends,
  onSelectFriend,
  onDeleteFriend,
  onFileUpload,
  isProcessing,
  uploadNotice,
  onDismissNotice,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileUpload(e.dataTransfer.files);
    }
  };

  return (
    <div className="min-h-screen pb-24">
      {/* Hero Header */}
      <section className="pt-12 pb-14 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs uppercase tracking-widest text-accent-rose mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive Friendship Recap</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-white mb-6 leading-[1.1]">
            Your Friendship, <br />
            <span className="italic font-editorial gradient-text-rose">but make it data.</span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-white/60 leading-relaxed mb-8">
            {friends.length > 0
              ? 'Conversations analyzed! Choose a friend card below to explore their personalized Chat Wrapped recap, or add up to 5 friends.'
              : 'Upload your exported WhatsApp, Telegram, or Instagram chat histories to uncover inside jokes, 3 AM conversations, friendship eras, silence timelines, and authentic awards.'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              className="px-6 py-3.5 rounded-full bg-white text-[#0B0B10] font-semibold text-sm hover:bg-accent-cream transition-all shadow-lg hover:shadow-white/10 flex items-center gap-2 disabled:opacity-50"
            >
              <Upload className="w-4 h-4" />
              <span>{isProcessing ? 'Analyzing Chats...' : friends.length > 0 ? 'Upload Another Chat' : 'Upload Chat Exports'}</span>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".txt,.json"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onFileUpload(e.target.files);
                e.target.value = '';
              }
            }}
          />

          {uploadNotice && (
            <div className="mt-6 max-w-xl mx-auto p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200 flex items-center justify-between gap-3">
              <span className="text-left">{uploadNotice}</span>
              {onDismissNotice && (
                <button
                  type="button"
                  onClick={onDismissNotice}
                  className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-100 shrink-0"
                >
                  Dismiss
                </button>
              )}
            </div>
          )}
        </motion.div>
      </section>

      {/* Level 1 Grid of Friends */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {friends.length > 0 ? (
          <div>
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/[0.06]">
              <div>
                <h2 className="text-xl font-serif font-bold text-white">
                  Your Friendships ({friends.length}/5)
                </h2>
                <p className="text-xs text-white/40 mt-0.5">
                  Select any friend to open their complete Chat Wrapped
                </p>
              </div>

              {friends.length < 5 && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 rounded-full text-xs font-medium text-white/80 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] flex items-center gap-1.5 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Friend</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {friends.slice(0, 5).map((friend, idx) => (
                <FriendCard
                  key={friend.id}
                  friend={friend}
                  index={idx}
                  onSelect={() => onSelectFriend(friend)}
                  onDelete={() => onDeleteFriend(friend.id)}
                />
              ))}

              {/* Empty placeholder card if < 5 friends */}
              {friends.length < 5 && (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  className="flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed border-white/10 hover:border-white/25 bg-white/[0.01] hover:bg-white/[0.03] transition-all cursor-pointer min-h-[340px] text-center group"
                >
                  <div className="w-12 h-12 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Plus className="w-5 h-5 text-white/40 group-hover:text-white" />
                  </div>
                  <h4 className="text-sm font-semibold text-white mb-1">
                    Add Another Friendship
                  </h4>
                  <p className="text-xs text-white/40 max-w-xs">
                    Drop a WhatsApp export (.txt) or Telegram (.json) file here
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Large Drag & Drop Upload Zone */
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="max-w-3xl mx-auto p-12 sm:p-16 rounded-3xl border-2 border-dashed border-white/10 hover:border-white/30 bg-white/[0.02] hover:bg-white/[0.04] transition-all cursor-pointer text-center group shadow-2xl"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
              <Upload className="w-8 h-8 text-accent-rose group-hover:text-white transition-colors" />
            </div>

            <h3 className="text-xl sm:text-2xl font-serif font-bold text-white mb-2">
              Drop your chat export files here
            </h3>
            <p className="text-xs sm:text-sm text-white/50 max-w-md mx-auto mb-6">
              Supports WhatsApp exported <code className="text-accent-rose bg-white/5 px-1.5 py-0.5 rounded">.txt</code> chats or Telegram <code className="text-accent-lavender bg-white/5 px-1.5 py-0.5 rounded">.json</code> exports (up to 5 friends).
            </p>

            <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/15 transition-all">
              <FileText className="w-4 h-4" />
              <span>Browse Files on Computer</span>
            </span>
          </div>
        )}

        {/* Privacy Note */}
        <div className="max-w-md mx-auto mt-16 text-center">
          <div className="inline-flex items-center gap-2 text-xs text-white/40">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>100% Client-Side Privacy — Chats are parsed entirely inside your browser.</span>
          </div>
        </div>
      </section>
    </div>
  );
};