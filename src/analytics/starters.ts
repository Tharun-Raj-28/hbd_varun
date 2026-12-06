import { NormalizedMessage } from '../types/chat';

export function calculateConversationStarters(
  messages: NormalizedMessage[],
  myName: string,
  friendName: string,
  sessionGapHours: number = 6
): {
  totalConversations: number;
  startedByMe: number;
  startedByFriend: number;
  percentMe: number;
  percentFriend: number;
  avgHoursBetween: number;
  followUpsByMe: number;
  followUpsByFriend: number;
  commentary: string;
} {
  const humanMessages = messages.filter(m => !m.isSystemMessage);
  if (humanMessages.length === 0) {
    return {
      totalConversations: 0,
      startedByMe: 0,
      startedByFriend: 0,
      percentMe: 50,
      percentFriend: 50,
      avgHoursBetween: 0,
      followUpsByMe: 0,
      followUpsByFriend: 0,
      commentary: 'Not enough conversation data.',
    };
  }

  const GAP_MS = sessionGapHours * 60 * 60 * 1000;
  let startedByMe = 0;
  let startedByFriend = 0;
  let totalConversations = 0;
  const gapDurations: number[] = [];

  // First message starts conversation 1
  totalConversations++;
  if (humanMessages[0].isMe) startedByMe++;
  else startedByFriend++;

  // Check follow-ups (consecutive messages by same person without reply)
  let followUpsByMe = 0;
  let followUpsByFriend = 0;

  for (let i = 1; i < humanMessages.length; i++) {
    const prev = humanMessages[i - 1];
    const curr = humanMessages[i];
    const diff = curr.timestamp - prev.timestamp;

    if (diff >= GAP_MS) {
      totalConversations++;
      gapDurations.push(diff);
      if (curr.isMe) startedByMe++;
      else startedByFriend++;
    } else {
      if (curr.isMe === prev.isMe) {
        if (curr.isMe) followUpsByMe++;
        else followUpsByFriend++;
      }
    }
  }

  const safeTotal = Math.max(1, totalConversations);
  const percentMe = Math.round((startedByMe / safeTotal) * 100);
  const percentFriend = 100 - percentMe;

  const avgGapMs = gapDurations.length > 0 ? gapDurations.reduce((a, b) => a + b, 0) / gapDurations.length : 0;
  const avgHoursBetween = Math.round((avgGapMs / (1000 * 60 * 60)) * 10) / 10;

  let commentary = '';
  if (percentMe >= 60) {
    commentary = `Looks like you initiated ${percentMe}% of conversations, frequently restarting threads when things went quiet.`;
  } else if (percentFriend >= 60) {
    commentary = `${friendName} initiated ${percentFriend}% of conversation threads, keeping the momentum going.`;
  } else {
    commentary = 'You both took turns initiating conversations with near-perfect conversational equilibrium.';
  }

  return {
    totalConversations,
    startedByMe,
    startedByFriend,
    percentMe,
    percentFriend,
    avgHoursBetween,
    followUpsByMe,
    followUpsByFriend,
    commentary,
  };
}