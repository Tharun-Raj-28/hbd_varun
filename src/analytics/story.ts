import { NormalizedMessage } from '../types/chat';

export function generateStoryOfTwoIdiots(
  messages: NormalizedMessage[],
  friendName: string,
  totalEmojis: number,
  gapCount: number
): {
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
} {
  const humanMessages = messages.filter(m => !m.isSystemMessage);
  const firstMessage = humanMessages.length > 0 ? humanMessages[0] : null;

  let opening = 'It started with a simple exchange.';
  if (firstMessage && firstMessage.text.length > 0 && firstMessage.text.length < 50) {
    opening = `It started with "${firstMessage.text}".`;
  }

  const lateNightCount = humanMessages.filter(m => m.hour >= 22 || m.hour <= 5).length;
  const disappearancesCount = gapCount;
  const comebacksCount = gapCount;

  const closing = 'And somehow, through busy weeks, sudden silences, and chaotic 2 AM messages, this friendship stayed alive.';

  // Find the most heartfelt or iconic genuine quote for the closing
  let closingQuote: { text: string; sender: string; date: string } | null = null;

  if (humanMessages.length > 0) {
    // Look for genuine quotes with punchy text
    const quoteCandidates = humanMessages.filter(
      m => !m.isMedia && !m.isDeleted && !m.isSystemMessage &&
      m.text.length >= 8 && m.text.length <= 70 &&
      !m.text.includes('http') &&
      !m.text.includes('<') &&
      !m.text.toLowerCase().includes('omitted')
    );

    if (quoteCandidates.length > 0) {
      // Pick a quote from the latter half of friendship
      const latterHalf = quoteCandidates.slice(Math.floor(quoteCandidates.length / 2));
      const picked = latterHalf[Math.floor(latterHalf.length / 2)] || quoteCandidates[quoteCandidates.length - 1];
      closingQuote = {
        text: picked.text,
        sender: picked.sender,
        date: picked.date,
      };
    }
  }

  return {
    story: {
      opening,
      totalMessages: humanMessages.length,
      totalEmojis,
      lateNightCount,
      disappearancesCount,
      comebacksCount,
      closing,
    },
    closingQuote,
  };
}