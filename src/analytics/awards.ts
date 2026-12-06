import { NormalizedMessage, FriendshipAward, NormalizedPhraseGroup } from '../types/chat';

export function calculateFriendshipAwards(
  messages: NormalizedMessage[],
  myName: string,
  friendName: string,
  starterStats: { startedByMe: number; startedByFriend: number; totalConversations: number },
  responseStats: { available: boolean; medianResponseMeSec: number; medianResponseFriendSec: number },
  phrases: NormalizedPhraseGroup[],
  signOffStats: { goodNightMe: number; goodNightFriend: number }
): FriendshipAward[] {
  const awards: FriendshipAward[] = [];
  const humanMessages = messages.filter(m => !m.isSystemMessage);
  if (humanMessages.length < 5) return [];

  // 1. Message Machine (Most total messages)
  const meTotal = humanMessages.filter(m => m.isMe).length;
  const friendTotal = humanMessages.filter(m => !m.isMe).length;
  const mmWinnerIsMe = meTotal >= friendTotal;
  awards.push({
    id: 'award-message-machine',
    title: 'Message Machine',
    icon: '⚡',
    winner: mmWinnerIsMe ? myName : friendName,
    isMe: mmWinnerIsMe,
    statValue: `${(mmWinnerIsMe ? meTotal : friendTotal).toLocaleString()} messages`,
    statDescription: `${Math.round(((mmWinnerIsMe ? meTotal : friendTotal) / Math.max(1, humanMessages.length)) * 100)}% of all messages sent`,
    subtext: 'High-speed typist who never leaves a conversation empty.',
  });

  // 2. Conversation Starter
  if (starterStats.totalConversations > 2) {
    const csWinnerIsMe = starterStats.startedByMe >= starterStats.startedByFriend;
    awards.push({
      id: 'award-conversation-starter',
      title: 'Conversation Starter',
      icon: '🚀',
      winner: csWinnerIsMe ? myName : friendName,
      isMe: csWinnerIsMe,
      statValue: `${csWinnerIsMe ? starterStats.startedByMe : starterStats.startedByFriend} conversations`,
      statDescription: `Initiated ${Math.round(((csWinnerIsMe ? starterStats.startedByMe : starterStats.startedByFriend) / Math.max(1, starterStats.totalConversations)) * 100)}% of chat sessions`,
      subtext: 'The spark that kept the chat from dying.',
    });
  }

  // 3. Night Owl (Midnight + Early Morning messages)
  const meNight = humanMessages.filter(m => m.isMe && (m.hour >= 22 || m.hour <= 5)).length;
  const friendNight = humanMessages.filter(m => !m.isMe && (m.hour >= 22 || m.hour <= 5)).length;
  const meNightPct = meTotal > 0 ? (meNight / meTotal) * 100 : 0;
  const friendNightPct = friendTotal > 0 ? (friendNight / friendTotal) * 100 : 0;
  const noWinnerIsMe = meNightPct >= friendNightPct;

  awards.push({
    id: 'award-night-owl',
    title: 'Night Owl',
    icon: '🌙',
    winner: noWinnerIsMe ? myName : friendName,
    isMe: noWinnerIsMe,
    statValue: `${Math.round(noWinnerIsMe ? meNightPct : friendNightPct)}% late-night`,
    statDescription: `${(noWinnerIsMe ? meNight : friendNight).toLocaleString()} messages after 10 PM`,
    subtext: 'Thrives during prime vampire hours.',
  });

  // 4. Fastest Responder
  if (responseStats.available && responseStats.medianResponseMeSec > 0 && responseStats.medianResponseFriendSec > 0) {
    const frWinnerIsMe = responseStats.medianResponseMeSec <= responseStats.medianResponseFriendSec;
    const sec = frWinnerIsMe ? responseStats.medianResponseMeSec : responseStats.medianResponseFriendSec;
    const fmt = sec < 60 ? `${Math.round(sec)} sec` : `${Math.round(sec / 60)} min`;
    awards.push({
      id: 'award-fastest-responder',
      title: 'Fastest Responder',
      icon: '⚡',
      winner: frWinnerIsMe ? myName : friendName,
      isMe: frWinnerIsMe,
      statValue: fmt,
      statDescription: 'Median reply turnaround time',
      subtext: 'Basically lives in the notifications bar.',
    });
  }

  // 5. Most "Bro"
  const broGroup = phrases.find(p => p.family.includes('Bro'));
  if (broGroup && broGroup.totalCount >= 5) {
    const broWinnerIsMe = broGroup.meCount >= broGroup.friendCount;
    awards.push({
      id: 'award-most-bro',
      title: 'Most "Bro"',
      icon: '🤙',
      winner: broWinnerIsMe ? myName : friendName,
      isMe: broWinnerIsMe,
      statValue: `${broWinnerIsMe ? broGroup.meCount : broGroup.friendCount} times`,
      statDescription: 'Uses "bro" / "bruh" as punctuation',
      subtext: 'Certified honorary brother.',
    });
  }

  // 6. Most Sorry
  const sorryGroup = phrases.find(p => p.family.includes('Sorry'));
  if (sorryGroup && sorryGroup.totalCount >= 2) {
    const sorryWinnerIsMe = sorryGroup.meCount >= sorryGroup.friendCount;
    awards.push({
      id: 'award-most-sorry',
      title: 'Most Apologetic',
      icon: '🙏',
      winner: sorryWinnerIsMe ? myName : friendName,
      isMe: sorryWinnerIsMe,
      statValue: `${sorryWinnerIsMe ? sorryGroup.meCount : sorryGroup.friendCount} apologies`,
      statDescription: 'Highest "sorry" / "my bad" frequency',
      subtext: 'Polite to a fault.',
    });
  }

  // 7. Most Thanks
  const thanksGroup = phrases.find(p => p.family.includes('Thanks'));
  if (thanksGroup && thanksGroup.totalCount >= 2) {
    const thanksWinnerIsMe = thanksGroup.meCount >= thanksGroup.friendCount;
    awards.push({
      id: 'award-most-thanks',
      title: 'Gratitude Guru',
      icon: '✨',
      winner: thanksWinnerIsMe ? myName : friendName,
      isMe: thanksWinnerIsMe,
      statValue: `${thanksWinnerIsMe ? thanksGroup.meCount : thanksGroup.friendCount} thank yous`,
      statDescription: 'Said thanks the most',
      subtext: 'Brings high wholesome energy to every chat.',
    });
  }

  // 8. The Novelist (Longest average message character count)
  let meChars = 0;
  let friendChars = 0;
  humanMessages.forEach(m => {
    if (m.isMe) meChars += m.text.length;
    else friendChars += m.text.length;
  });
  const meAvgLen = meTotal > 0 ? Math.round(meChars / meTotal) : 0;
  const friendAvgLen = friendTotal > 0 ? Math.round(friendChars / friendTotal) : 0;
  const novWinnerIsMe = meAvgLen >= friendAvgLen;

  awards.push({
    id: 'award-the-novelist',
    title: 'The Novelist',
    icon: '📜',
    winner: novWinnerIsMe ? myName : friendName,
    isMe: novWinnerIsMe,
    statValue: `~${novWinnerIsMe ? meAvgLen : friendAvgLen} chars/msg`,
    statDescription: 'Writes complete paragraphs while others send 1-word replies',
    subtext: 'Refuses to abbreviate feelings.',
  });

  // 9. Good Night Champion
  if (signOffStats.goodNightMe + signOffStats.goodNightFriend >= 3) {
    const gnWinnerIsMe = signOffStats.goodNightMe >= signOffStats.goodNightFriend;
    awards.push({
      id: 'award-good-night',
      title: 'Sleep Connoisseur',
      icon: '😴',
      winner: gnWinnerIsMe ? myName : friendName,
      isMe: gnWinnerIsMe,
      statValue: `${gnWinnerIsMe ? signOffStats.goodNightMe : signOffStats.goodNightFriend} Good Nights`,
      statDescription: 'Official sign-off master before logging off',
      subtext: 'Actually remembers to say good night.',
    });
  }

  return awards;
}