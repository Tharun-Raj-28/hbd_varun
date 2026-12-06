import { NormalizedMessage, FriendshipStats } from '../types/chat';
import { formatDuration, calculateStreak, determineArchetype } from './statistics';
import { calculateMonthlyActivity, calculateTimeOfDayStats, findMostActivePeriods } from './activity';
import { calculateConversationGaps } from './gaps';
import { calculatePhraseAnalysis } from './phrases';
import { calculateEmojiStats } from './emojis';
import { calculateConversationStarters } from './starters';
import { calculateResponseTimes } from './responses';
import { detectFriendshipPhases, generateTimelineEvents } from './phases';
import { calculateFriendshipAwards } from './awards';
import { generateStoryOfTwoIdiots } from './story';

export function calculateAllStats(
  messages: NormalizedMessage[],
  friendName: string,
  myName: string
): FriendshipStats {
  const humanMessages = messages.filter(m => !m.isSystemMessage);
  const statsMessages = humanMessages.length > 0 ? humanMessages : messages;

  const meMessages = statsMessages.filter(m => m.isMe);
  const friendMessages = statsMessages.filter(m => !m.isMe);

  const totalMessages = statsMessages.length;
  const messagesByMe = meMessages.length;
  const messagesByFriend = friendMessages.length;
  const percentByMe = totalMessages > 0 ? Math.round((messagesByMe / totalMessages) * 100) : 50;
  const percentByFriend = 100 - percentByMe;

  // Dates & Duration
  const sortedByTime = [...statsMessages].sort((a, b) => a.timestamp - b.timestamp);
  const firstMsg = sortedByTime[0];
  const lastMsg = sortedByTime[sortedByTime.length - 1];

  const firstDate = firstMsg ? firstMsg.date : 'Unknown';
  const lastDate = lastMsg ? lastMsg.date : 'Unknown';

  const firstDt = firstMsg ? new Date(firstMsg.timestamp) : new Date();
  const lastDt = lastMsg ? new Date(lastMsg.timestamp) : new Date();
  const durationInfo = formatDuration(firstDt, lastDt);

  // Active days & active months
  const activeDaysSet = new Set(statsMessages.map(m => m.date));
  const activeMonthsSet = new Set(statsMessages.map(m => m.month));
  const activeDaysCount = activeDaysSet.size;
  const activeMonthsCount = activeMonthsSet.size;
  const totalPossibleMonths = durationInfo.totalMonths;
  const activeMonthPercentage = Math.min(100, Math.round((activeMonthsCount / Math.max(1, totalPossibleMonths)) * 100));

  const longestStreakDays = calculateStreak(humanMessages);

  // Activity & Time of Day
  const monthlyActivity = calculateMonthlyActivity(humanMessages);
  const { stats: timeOfDayStats, naturalHabitat } = calculateTimeOfDayStats(humanMessages);
  const { mostActiveMonth, mostActiveWeek, mostActiveDay, mostActiveYear } = findMostActivePeriods(humanMessages);

  // Media stats
  let photos = 0, videos = 0, audio = 0, documents = 0, stickers = 0, gifs = 0;
  let mediaMe = 0, mediaFriend = 0;
  messages.forEach(m => {
    if (m.isMedia) {
      if (m.type === 'image') photos++;
      else if (m.type === 'video') videos++;
      else if (m.type === 'audio') audio++;
      else if (m.type === 'document') documents++;
      else if (m.type === 'sticker') stickers++;
      else if (m.type === 'gif') gifs++;

      if (m.isMe) mediaMe++;
      else mediaFriend++;
    }
  });
  const mediaTotal = photos + videos + audio + documents + stickers + gifs;

  // Deleted messages
  let deletedByMe = 0;
  let deletedByFriend = 0;
  messages.forEach(m => {
    if (m.isDeleted) {
      if (m.isMe) deletedByMe++;
      else deletedByFriend++;
    }
  });
  const deletedTotal = deletedByMe + deletedByFriend;
  let deletedCommentary = 'No deleted messages found — total honesty zone!';
  if (deletedTotal > 20) {
    deletedCommentary = 'Someone definitely had things to hide 👀';
  } else if (deletedTotal > 0) {
    deletedCommentary = 'A few regrets sent to the digital void.';
  }

  // Conversation Starters & Responses
  const starterStats = calculateConversationStarters(humanMessages, myName, friendName);
  const responseStats = calculateResponseTimes(humanMessages, myName, friendName);

  // Gaps & Silences (> 20 days)
  const { gaps, longestGap } = calculateConversationGaps(humanMessages, myName, friendName);

  // Phrases & Emojis
  const { phrases, topFriendPhrases, signOffStats } = calculatePhraseAnalysis(humanMessages);
  const { emojis, emojiImbalanceCommentary, totalEmojis } = calculateEmojiStats(humanMessages, myName, friendName);

  // Phases & Timeline
  const phases = detectFriendshipPhases(humanMessages);
  const timeline = generateTimelineEvents(humanMessages, gaps);

  // Awards
  const awards = calculateFriendshipAwards(
    humanMessages,
    myName,
    friendName,
    starterStats,
    responseStats,
    phrases,
    signOffStats
  );

  // Story & Closing Quote
  const { story, closingQuote } = generateStoryOfTwoIdiots(humanMessages, friendName, totalEmojis, gaps.length);

  // Archetype
  const broGroup = phrases.find(p => p.family.includes('Bro'));
  const broCount = broGroup ? broGroup.totalCount : 0;
  const topEmoji = emojis.length > 0 ? emojis[0].emoji : '';
  const { archetype, tagline } = determineArchetype(
    totalMessages,
    naturalHabitat.percentage,
    gaps.length,
    broCount,
    topEmoji
  );

  return {
    friendName,
    myName,
    archetype,
    tagline,
    totalMessages,
    messagesByMe,
    messagesByFriend,
    percentByMe,
    percentByFriend,
    firstDate,
    lastDate,
    durationFormatted: durationInfo.formatted,
    durationDays: durationInfo.days,
    activeDaysCount,
    activeMonthsCount,
    totalPossibleMonths,
    activeMonthPercentage,
    longestStreakDays,

    mostActiveMonth,
    mostActiveWeek,
    mostActiveDay,
    mostActiveYear,

    mediaStats: {
      available: mediaTotal > 0,
      total: mediaTotal,
      photos,
      videos,
      audio,
      documents,
      stickers,
      gifs,
      meTotal: mediaMe,
      friendTotal: mediaFriend,
    },

    deletedStats: {
      available: deletedTotal > 0,
      total: deletedTotal,
      byMe: deletedByMe,
      byFriend: deletedByFriend,
      commentary: deletedCommentary,
    },

    starterStats,
    responseStats,
    signOffStats,

    timeOfDayStats,
    naturalHabitat,

    monthlyActivity,
    gaps,
    longestGap,

    phases,
    timeline,

    phrases,
    topFriendPhrases,
    emojis,
    emojiImbalanceCommentary,

    awards,
    story,
    closingQuote,
  };
}

export * from './statistics';
export * from './activity';
export * from './gaps';
export * from './phrases';
export * from './emojis';
export * from './starters';
export * from './responses';
export * from './phases';
export * from './awards';
export * from './story';
export * from './comparison';