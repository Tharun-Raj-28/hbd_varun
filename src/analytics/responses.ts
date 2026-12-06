import { NormalizedMessage } from '../types/chat';

function formatSeconds(sec: number): string {
  if (sec < 60) return `${Math.round(sec)} sec`;
  const minutes = Math.floor(sec / 60);
  const remainingSec = Math.round(sec % 60);
  if (minutes < 60) {
    return remainingSec > 0 ? `${minutes}m ${remainingSec}s` : `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMin = minutes % 60;
  return `${hours}h ${remainingMin}m`;
}

function calculateMedian(arr: number[]): number {
  if (arr.length === 0) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function calculateResponseTimes(
  messages: NormalizedMessage[],
  myName: string,
  friendName: string
): {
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
} {
  const humanMessages = messages.filter(m => !m.isSystemMessage);
  if (humanMessages.length < 10) {
    return {
      available: false,
      medianResponseMeSec: 0,
      medianResponseFriendSec: 0,
      medianResponseMeFormatted: 'N/A',
      medianResponseFriendFormatted: 'N/A',
      avgResponseMeFormatted: 'N/A',
      avgResponseFriendFormatted: 'N/A',
      fastestResponseSec: 0,
      quickRepliesMe: 0,
      quickRepliesFriend: 0,
      longDelaysMe: 0,
      longDelaysFriend: 0,
      quickReplier: 'Not enough data',
    };
  }

  const responsesMe: number[] = [];
  const responsesFriend: number[] = [];
  let fastestResponseSec = Infinity;
  let quickRepliesMe = 0;
  let quickRepliesFriend = 0;
  let longDelaysMe = 0;
  let longDelaysFriend = 0;

  // Max threshold for active conversation reply (e.g. 6 hours). Anything longer is treated as new conversation starter, not reply latency.
  const MAX_REPLY_MS = 6 * 60 * 60 * 1000;

  for (let i = 1; i < humanMessages.length; i++) {
    const prev = humanMessages[i - 1];
    const curr = humanMessages[i];

    // Sender change = reply
    if (curr.isMe !== prev.isMe) {
      const diffMs = curr.timestamp - prev.timestamp;
      if (diffMs > 0 && diffMs <= MAX_REPLY_MS) {
        const diffSec = diffMs / 1000;
        if (diffSec < fastestResponseSec && diffSec >= 2) {
          fastestResponseSec = diffSec;
        }

        if (curr.isMe) {
          responsesMe.push(diffSec);
          if (diffSec <= 120) quickRepliesMe++;
          if (diffSec >= 7200) longDelaysMe++;
        } else {
          responsesFriend.push(diffSec);
          if (diffSec <= 120) quickRepliesFriend++;
          if (diffSec >= 7200) longDelaysFriend++;
        }
      }
    }
  }

  if (responsesMe.length < 3 && responsesFriend.length < 3) {
    return {
      available: false,
      medianResponseMeSec: 0,
      medianResponseFriendSec: 0,
      medianResponseMeFormatted: 'N/A',
      medianResponseFriendFormatted: 'N/A',
      avgResponseMeFormatted: 'N/A',
      avgResponseFriendFormatted: 'N/A',
      fastestResponseSec: 0,
      quickRepliesMe: 0,
      quickRepliesFriend: 0,
      longDelaysMe: 0,
      longDelaysFriend: 0,
      quickReplier: 'Not enough data',
    };
  }

  const medianMe = calculateMedian(responsesMe);
  const medianFriend = calculateMedian(responsesFriend);

  const avgMe = responsesMe.length > 0 ? responsesMe.reduce((a, b) => a + b, 0) / responsesMe.length : 0;
  const avgFriend = responsesFriend.length > 0 ? responsesFriend.reduce((a, b) => a + b, 0) / responsesFriend.length : 0;

  const quickReplier =
    medianMe === medianFriend
      ? 'Tied'
      : medianMe < medianFriend
        ? myName
        : friendName;

  return {
    available: true,
    medianResponseMeSec: medianMe,
    medianResponseFriendSec: medianFriend,
    medianResponseMeFormatted: formatSeconds(medianMe),
    medianResponseFriendFormatted: formatSeconds(medianFriend),
    avgResponseMeFormatted: formatSeconds(avgMe),
    avgResponseFriendFormatted: formatSeconds(avgFriend),
    fastestResponseSec: fastestResponseSec === Infinity ? 0 : fastestResponseSec,
    quickRepliesMe,
    quickRepliesFriend,
    longDelaysMe,
    longDelaysFriend,
    quickReplier,
  };
}