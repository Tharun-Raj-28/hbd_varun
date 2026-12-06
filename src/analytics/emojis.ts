import { NormalizedMessage, EmojiStat } from '../types/chat';

export function calculateEmojiStats(
  messages: NormalizedMessage[],
  myName: string,
  friendName: string
): {
  emojis: EmojiStat[];
  emojiImbalanceCommentary: string;
  totalEmojis: number;
} {
  const emojiMap: Record<string, { total: number; me: number; friend: number }> = {};
  let totalEmojis = 0;

  messages.forEach(msg => {
    if (msg.emojis && msg.emojis.length > 0) {
      msg.emojis.forEach(e => {
        totalEmojis++;
        if (!emojiMap[e]) {
          emojiMap[e] = { total: 0, me: 0, friend: 0 };
        }
        emojiMap[e].total++;
        if (msg.isMe) {
          emojiMap[e].me++;
        } else {
          emojiMap[e].friend++;
        }
      });
    }
  });

  const sortedEmojis: EmojiStat[] = Object.entries(emojiMap)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 15)
    .map(([emoji, counts]) => ({
      emoji,
      total: counts.total,
      me: counts.me,
      friend: counts.friend,
    }));

  // Calculate top emoji imbalance
  let commentary = 'You both shared a balanced visual language.';
  if (sortedEmojis.length > 0) {
    const top = sortedEmojis[0];
    const topEmoji = top.emoji;

    if (top.me > 0 && top.friend > 0) {
      if (top.me >= top.friend * 1.5) {
        const ratio = (top.me / top.friend).toFixed(1);
        commentary = `You used ${topEmoji} ${ratio}× more than ${friendName}. We may have found the comedian.`;
      } else if (top.friend >= top.me * 1.5) {
        const ratio = (top.friend / top.me).toFixed(1);
        commentary = `${friendName} used ${topEmoji} ${ratio}× more than you. Looks like they carried the laughs.`;
      } else {
        commentary = `You both practically synchronized your ${topEmoji} usage.`;
      }
    } else if (top.me > top.friend) {
      commentary = `You completely monopolized ${topEmoji} (${top.me} times).`;
    } else if (top.friend > top.me) {
      commentary = `${friendName} completely monopolized ${topEmoji} (${top.friend} times).`;
    }
  }

  return {
    emojis: sortedEmojis,
    emojiImbalanceCommentary: commentary,
    totalEmojis,
  };
}