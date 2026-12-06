export type MessageType = 
  | 'text' 
  | 'image' 
  | 'video' 
  | 'audio' 
  | 'document' 
  | 'sticker' 
  | 'gif' 
  | 'deleted' 
  | 'system' 
  | 'unknown';

export interface NormalizedMessage {
  id: string;
  sender: string;
  isMe: boolean;
  timestamp: number; // epoch ms
  date: string; // YYYY-MM-DD
  year: number;
  month: string; // 'Jan 2024'
  monthIndex: number; // 0-11
  dayOfWeek: number; // 0 (Sun) - 6 (Sat)
  hour: number; // 0-23
  text: string;
  type: MessageType;
  isMedia: boolean;
  isDeleted: boolean;
  isSystemMessage: boolean;
  emojis: string[];
  wordCount: number;
  reactions?: string[];
}

export type TimeOfDayPeriod = 
  | 'Morning'       // 6:00 AM – 11:59 AM
  | 'Afternoon'     // 12:00 PM – 3:59 PM
  | 'Evening'       // 4:00 PM – 5:59 PM
  | 'Night'         // 6:00 PM – 9:59 PM
  | 'Midnight'      // 10:00 PM – 12:59 AM
  | 'Early Morning'; // 1:00 AM – 5:59 AM

export interface TimeOfDayStat {
  period: TimeOfDayPeriod;
  timeRange: string;
  total: number;
  percentage: number;
  meCount: number;
  friendCount: number;
  mePercentage: number;
  friendPercentage: number;
}

export interface MonthlyActivity {
  monthKey: string; // 'Jan 24'
  year: number;
  monthName: string;
  total: number;
  me: number;
  friend: number;
  isHighest?: boolean;
}

export interface ConversationGap {
  id: string;
  startDate: string;
  lastMessageBefore: NormalizedMessage;
  endDate: string;
  firstMessageAfter: NormalizedMessage;
  durationDays: number;
  reconnectedBy: string;
  reconnectedByMe: boolean;
  reconnectionQuote: string;
  messagesInFirstWeek: number;
  messagesInFirstDay: number;
}

export interface FriendshipPhase {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  dateRange: string;
  description: string;
  totalMessages: number;
  nighttimePercentage: number;
  conversationThreads: number;
  genuineQuote: string;
  quoteSender: string;
}

export interface NormalizedPhraseGroup {
  family: string;
  totalCount: number;
  meCount: number;
  friendCount: number;
  variations: { phrase: string; count: number }[];
}

export interface EmojiStat {
  emoji: string;
  total: number;
  me: number;
  friend: number;
}

export interface FriendshipAward {
  id: string;
  title: string;
  icon: string;
  winner: string;
  isMe: boolean;
  statValue: string;
  statDescription: string;
  subtext: string;
}

export interface TimelineEvent {
  id: string;
  date: string;
  year: number;
  month: string;
  title: string;
  description: string;
  type: 'start' | 'spike' | 'silence' | 'comeback' | 'era' | 'phrase' | 'milestone' | 'rare';
  stats?: string;
  quote?: string;
  quoteSender?: string;
}


export interface FriendshipStats {
  friendName: string;
  myName: string;
  archetype: string; // e.g. 'The Chaos Connector'
  tagline: string;
  totalMessages: number;
  messagesByMe: number;
  messagesByFriend: number;
  percentByMe: number;
  percentByFriend: number;
  firstDate: string;
  lastDate: string;
  durationFormatted: string; // '2 years 8 months'
  durationDays: number;
  activeDaysCount: number;
  activeMonthsCount: number;
  totalPossibleMonths: number;
  activeMonthPercentage: number;
  longestStreakDays: number;
  
  // Most active periods
  mostActiveMonth: {
    month: string;
    count: number;
    description: string;
  } | null;
  mostActiveWeek: {
    weekRange: string;
    count: number;
  } | null;
  mostActiveDay: {
    date: string;
    count: number;
    quote?: string;
  } | null;
  mostActiveYear: {
    year: number;
    count: number;
  } | null;

  // Media
  mediaStats: {
    available: boolean;
    total: number;
    photos: number;
    videos: number;
    audio: number;
    documents: number;
    stickers: number;
    gifs: number;
    meTotal: number;
    friendTotal: number;
  };

  // Deleted
  deletedStats: {
    available: boolean;
    total: number;
    byMe: number;
    byFriend: number;
    commentary: string;
  };

  // Conversation Starters & Response Behavior
  starterStats: {
    totalConversations: number;
    startedByMe: number;
    startedByFriend: number;
    percentMe: number;
    percentFriend: number;
    avgHoursBetween: number;
    followUpsByMe: number;
    followUpsByFriend: number;
    commentary: string;
  };

  responseStats: {
    available: boolean;
    medianResponseMeSec: number;
    medianResponseFriendSec: number;
    medianResponseMeFormatted: string;
    medianResponseFriendFormatted: string;
    avgResponseMeFormatted: string;
    avgResponseFriendFormatted: string;
    fastestResponseSec: number;
    quickRepliesMe: number;
    quickRepliesFriend: number;
    longDelaysMe: number;
    longDelaysFriend: number;
    quickReplier: string;
  };

  // Sign-offs
  signOffStats: {
    goodNightTotal: number;
    goodNightMe: number;
    goodNightFriend: number;
    goodMorningTotal: number;
    byeTotal: number;
  };

  // Time of Day
  timeOfDayStats: TimeOfDayStat[];
  naturalHabitat: {
    period: TimeOfDayPeriod;
    percentage: number;
    commentary: string;
  };

  // Activity breakdown
  monthlyActivity: MonthlyActivity[];
  
  // Gaps & Silences
  gaps: ConversationGap[];
  longestGap: ConversationGap | null;

  // Phases & Timeline
  phases: FriendshipPhase[];
  timeline: TimelineEvent[];

  // Phrases & Emojis
  phrases: NormalizedPhraseGroup[];
  topFriendPhrases: { phrase: string; count: number }[];
  emojis: EmojiStat[];
  emojiImbalanceCommentary: string;

  // Awards
  awards: FriendshipAward[];

  // Story & Final Quote
  story: {
    opening: string;
    totalMessages: number;
    totalEmojis: number;
    lateNightCount: number;
    disappearancesCount: number;
    comebacksCount: number;
    closing: string;
  };
  closingQuote: {
    text: string;
    sender: string;
    date: string;
  } | null;
}

export interface ParsedChatResult {
  id: string;
  fileName: string;
  friendName: string;
  myName: string;
  messages: NormalizedMessage[];
  stats: FriendshipStats;
}

export interface FriendComparisonMetric {
  friendId: string;
  friendName: string;
  totalMessages: number;
  activeMonths: number;
  durationDays: number;
  durationFormatted: string;
  lateNightPercentage: number;
  startersPercentage: number;
  emojiCount: number;
  broCount: number;
  longestSilenceDays: number;
  archetype: string;
}