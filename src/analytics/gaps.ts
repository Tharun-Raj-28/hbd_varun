import { NormalizedMessage, ConversationGap } from '../types/chat';

export function calculateConversationGaps(
  messages: NormalizedMessage[],
  myName: string,
  friendName: string
): { gaps: ConversationGap[]; longestGap: ConversationGap | null } {
  if (messages.length < 2) {
    return { gaps: [], longestGap: null };
  }

  // Filter out system messages when calculating gaps between human conversation
  const humanMessages = messages.filter(m => !m.isSystemMessage);
  if (humanMessages.length < 2) {
    return { gaps: [], longestGap: null };
  }

  const gaps: ConversationGap[] = [];
  const MS_PER_DAY = 1000 * 60 * 60 * 24;

  for (let i = 0; i < humanMessages.length - 1; i++) {
    const current = humanMessages[i];
    const next = humanMessages[i + 1];

    const diffMs = next.timestamp - current.timestamp;
    const diffDays = Math.floor(diffMs / MS_PER_DAY);

    // Primary rule: ONLY highlight gaps strictly greater than 20 days (> 20 days)
    if (diffDays > 20) {
      // Find reconnection quote: first non-empty text message or clean representation
      let reconnectionQuote = next.text;
      if (next.isMedia) {
        reconnectionQuote = `[Sent a ${next.type}]`;
      } else if (next.isDeleted) {
        reconnectionQuote = '[Deleted message]';
      }

      // Count messages in first day & first week after reconnection
      const firstDayEnd = next.timestamp + MS_PER_DAY;
      const firstWeekEnd = next.timestamp + (7 * MS_PER_DAY);

      let messagesInFirstDay = 0;
      let messagesInFirstWeek = 0;

      for (let j = i + 1; j < humanMessages.length; j++) {
        const m = humanMessages[j];
        if (m.timestamp <= firstDayEnd) {
          messagesInFirstDay++;
        }
        if (m.timestamp <= firstWeekEnd) {
          messagesInFirstWeek++;
        } else {
          break;
        }
      }

      const reconnectedBy = next.sender || (next.isMe ? myName : friendName);

      gaps.push({
        id: `gap-${current.timestamp}-${next.timestamp}`,
        startDate: current.date,
        lastMessageBefore: current,
        endDate: next.date,
        firstMessageAfter: next,
        durationDays: diffDays,
        reconnectedBy,
        reconnectedByMe: next.isMe,
        reconnectionQuote: reconnectionQuote.slice(0, 120),
        messagesInFirstDay,
        messagesInFirstWeek,
      });
    }
  }

  // Sort by start date chronologically by default
  let longestGap: ConversationGap | null = null;
  if (gaps.length > 0) {
    longestGap = [...gaps].sort((a, b) => b.durationDays - a.durationDays)[0];
  }

  return { gaps, longestGap };
}