import { ParsedChatResult, FriendComparisonMetric } from '../types/chat';

export function buildComparisonMetrics(friends: ParsedChatResult[]): FriendComparisonMetric[] {
  return friends.map(f => {
    const s = f.stats;
    const broGroup = s.phrases.find(p => p.family.includes('Bro'));
    const broCount = broGroup ? broGroup.totalCount : 0;
    const totalEmojiCount = s.emojis.reduce((acc, curr) => acc + curr.total, 0);
    const lateNightStat = s.timeOfDayStats.find(t => t.period === 'Midnight' || t.period === 'Early Morning');
    const lateNightTotal = s.timeOfDayStats
      .filter(t => t.period === 'Midnight' || t.period === 'Early Morning')
      .reduce((acc, curr) => acc + curr.total, 0);
    const lateNightPct = s.totalMessages > 0 ? Math.round((lateNightTotal / s.totalMessages) * 100) : 0;

    return {
      friendId: f.id,
      friendName: s.friendName,
      totalMessages: s.totalMessages,
      activeMonths: s.activeMonthsCount,
      durationDays: s.durationDays,
      durationFormatted: s.durationFormatted,
      lateNightPercentage: lateNightPct,
      startersPercentage: s.starterStats.percentMe,
      emojiCount: totalEmojiCount,
      broCount,
      longestSilenceDays: s.longestGap ? s.longestGap.durationDays : 0,
      archetype: s.archetype,
    };
  });
}