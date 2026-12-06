import { NormalizedMessage, FriendshipPhase, TimelineEvent } from '../types/chat';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function findGenuineQuote(messages: NormalizedMessage[]): { quote: string; sender: string } {
  // Find a meaningful, punchy human quote (between 8 and 70 characters)
  const candidates = messages.filter(
    m => !m.isMedia && !m.isDeleted && !m.isSystemMessage && m.text.length >= 8 && m.text.length <= 80 && !m.text.includes('http')
  );

  if (candidates.length === 0) {
    const fallback = messages.find(m => !m.isSystemMessage && m.text.trim().length > 0);
    return {
      quote: fallback ? fallback.text.slice(0, 60) : 'Somehow, we kept talking.',
      sender: fallback?.sender || 'Friend',
    };
  }

  // Prefer quotes with emotion or personality
  const priority = candidates.filter(m => /[!?😂❤️🔥]/.test(m.text) || /\b(bro|wait|enna|haha|sorry|thanks)\b/i.test(m.text));
  const chosen = priority.length > 0 ? priority[Math.floor(priority.length / 2)] : candidates[Math.floor(candidates.length / 2)];

  return {
    quote: chosen.text,
    sender: chosen.sender,
  };
}

function countThreadsInChunk(chunk: NormalizedMessage[], gapHours = 6): number {
  if (chunk.length === 0) return 0;
  let threads = 1;
  const gapMs = gapHours * 60 * 60 * 1000;
  for (let i = 1; i < chunk.length; i++) {
    if (chunk[i].timestamp - chunk[i - 1].timestamp >= gapMs) {
      threads++;
    }
  }
  return threads;
}

export function detectFriendshipPhases(messages: NormalizedMessage[]): FriendshipPhase[] {
  if (messages.length < 5) return [];

  const humanMessages = messages.filter(m => !m.isSystemMessage);
  if (humanMessages.length === 0) return [];

  const total = humanMessages.length;
  // If small chat, generate 1 era
  if (total < 100) {
    const quoteData = findGenuineQuote(humanMessages);
    const nightCount = humanMessages.filter(m => m.hour >= 22 || m.hour <= 5).length;
    return [
      {
        id: 'phase-1',
        title: 'The Beginning',
        startDate: humanMessages[0].date,
        endDate: humanMessages[humanMessages.length - 1].date,
        dateRange: `${humanMessages[0].month} → ${humanMessages[humanMessages.length - 1].month}`,
        description: 'The foundation was laid with casual conversations and mutual banter.',
        totalMessages: humanMessages.length,
        nighttimePercentage: Math.round((nightCount / Math.max(1, humanMessages.length)) * 100),
        conversationThreads: countThreadsInChunk(humanMessages),
        genuineQuote: quoteData.quote,
        quoteSender: quoteData.sender,
      }
    ];
  }

  // Divide into 3-4 chronological eras
  const numPhases = total > 1000 ? 4 : 3;
  const chunkSize = Math.floor(humanMessages.length / numPhases);
  const rawChunks: { chunk: NormalizedMessage[]; nightPct: number; daysSpan: number; msgPerDay: number }[] = [];

  for (let i = 0; i < numPhases; i++) {
    const startIdx = i * chunkSize;
    const endIdx = i === numPhases - 1 ? humanMessages.length - 1 : (i + 1) * chunkSize - 1;
    const chunk = humanMessages.slice(startIdx, endIdx + 1);
    if (chunk.length === 0) continue;

    const nightCount = chunk.filter(m => m.hour >= 22 || m.hour <= 5).length;
    const nightPct = Math.round((nightCount / chunk.length) * 100);
    const daysSpan = Math.max(1, Math.round((chunk[chunk.length - 1].timestamp - chunk[0].timestamp) / (1000 * 60 * 60 * 24)));
    rawChunks.push({
      chunk,
      nightPct,
      daysSpan,
      msgPerDay: chunk.length / daysSpan,
    });
  }

  const maxDensity = Math.max(...rawChunks.map(c => c.msgPerDay));
  const minDensity = Math.min(...rawChunks.map(c => c.msgPerDay));

  return rawChunks.map((item, i) => {
    const { chunk, nightPct, msgPerDay } = item;
    const startMsg = chunk[0];
    const endMsg = chunk[chunk.length - 1];
    const quoteData = findGenuineQuote(chunk);

    let title = 'The Golden Era';
    let desc = 'Effortless chemistry, continuous check-ins, and natural rhythm.';

    if (i === 0) {
      title = 'The Beginning';
      desc = 'The initial spark of conversations where inside jokes and daily rhythms first emerged.';
    } else if (msgPerDay === maxDensity && rawChunks.length > 2) {
      title = nightPct >= 35 ? 'The Midnight Chaos Era' : 'The Chaos Era';
      desc = 'Easily your most active period—rapid-fire banter, dense conversation threads, and peak energy.';
    } else if (i === rawChunks.length - 1 && msgPerDay <= minDensity * 1.25) {
      title = 'The Slow Return & Bond';
      desc = 'A comfortable, low-maintenance connection where picking up right where you left off is second nature.';
    } else if (nightPct >= 40) {
      title = 'The Midnight Era';
      desc = 'Late-night conversations after 10 PM dominated this chapter of your friendship.';
    } else if (msgPerDay === minDensity) {
      title = 'The Quiet Chapter';
      desc = 'A calmer, spaced-out stretch where life got busy, yet the thread stayed intact.';
    }

    return {
      id: `phase-${i + 1}`,
      title,
      startDate: startMsg.date,
      endDate: endMsg.date,
      dateRange: `${startMsg.month} → ${endMsg.month}`,
      description: desc,
      totalMessages: chunk.length,
      nighttimePercentage: nightPct,
      conversationThreads: countThreadsInChunk(chunk),
      genuineQuote: quoteData.quote,
      quoteSender: quoteData.sender,
    };
  });
}

function formatHourLabel(hour: number): string {
  if (hour === 0) return '12:00 AM Midnight';
  if (hour === 12) return '12:00 PM Noon';
  if (hour < 12) return `${hour}:00 AM`;
  return `${hour - 12}:00 PM`;
}

export function generateTimelineEvents(
  messages: NormalizedMessage[],
  gaps: { durationDays: number; startDate: string; endDate: string; reconnectionQuote: string; reconnectedBy: string }[]
): TimelineEvent[] {
  if (messages.length === 0) return [];

  const humanMessages = messages.filter(m => !m.isSystemMessage);
  if (humanMessages.length === 0) return [];

  const events: TimelineEvent[] = [];
  const totalMsgs = humanMessages.length;

  // 1. First Conversation
  const firstMsg = humanMessages[0];
  const firstDt = new Date(firstMsg.timestamp);
  events.push({
    id: 'timeline-first',
    date: firstMsg.date,
    year: firstDt.getFullYear(),
    month: MONTH_NAMES[firstDt.getMonth()],
    title: 'First Conversation',
    description: `The very first message recorded in this archive.`,
    type: 'start',
    stats: 'The Beginning',
    quote: firstMsg.text.length > 0 ? firstMsg.text.slice(0, 80) : 'First message',
    quoteSender: firstMsg.sender,
  });

  // 2. 1st Conversation After Silence (The Reconnection)
  // Instead of merely logging the silence itself, feature the first chat that broke the silence
  const sortedGaps = [...gaps].sort((a, b) => b.durationDays - a.durationDays);
  const featuredGaps = sortedGaps.slice(0, 3);

  featuredGaps.forEach((g, idx) => {
    const endDt = new Date(g.endDate);
    events.push({
      id: `timeline-reconnection-${idx}`,
      date: g.endDate,
      year: endDt.getFullYear(),
      month: MONTH_NAMES[endDt.getMonth()],
      title: `1st Chat After ${g.durationDays}-Day Silence`,
      description: `After a quiet stretch of ${g.durationDays} days, ${g.reconnectedBy} broke the silence and restarted the conversation.`,
      type: 'comeback',
      stats: `${g.durationDays}d silence broken`,
      quote: g.reconnectionQuote && g.reconnectionQuote.trim().length > 0 ? g.reconnectionQuote.slice(0, 80) : 'Hey!',
      quoteSender: g.reconnectedBy,
    });
  });

  // 3. Rare Occasions: Hour-Based & Midnight Conversations (e.g. only 1% midnight chats)
  const hourBuckets: Record<number, NormalizedMessage[]> = {};
  for (let h = 0; h < 24; h++) hourBuckets[h] = [];
  humanMessages.forEach(m => {
    if (m.hour >= 0 && m.hour <= 23) {
      hourBuckets[m.hour].push(m);
    }
  });

  const hourStats = Object.entries(hourBuckets).map(([hStr, msgs]) => {
    const hour = Number(hStr);
    const count = msgs.length;
    const pct = totalMsgs > 0 ? (count / totalMsgs) * 100 : 0;
    return { hour, count, pct, messages: msgs };
  });

  // Check for rare midnight / nocturnal hours (10 PM to 5 AM)
  const nocturnalRareHours = hourStats
    .filter(h => (h.hour >= 22 || h.hour <= 5) && h.count > 0 && h.pct <= 6)
    .sort((a, b) => a.pct - b.pct);

  // Check for general rare active hours
  const generalRareHours = hourStats
    .filter(h => h.count > 0 && h.pct <= 3)
    .sort((a, b) => a.pct - b.pct);

  const chosenRare = nocturnalRareHours.length > 0 ? nocturnalRareHours[0] : generalRareHours[0];

  if (chosenRare && chosenRare.messages.length > 0) {
    const nonUrlMsgs = chosenRare.messages.filter(
      m => !m.isMedia && !m.isDeleted && m.text.trim().length >= 4 && !m.text.includes('http')
    );
    const meaningfulMsgs = nonUrlMsgs.length > 0
      ? nonUrlMsgs
      : chosenRare.messages.filter(m => !m.isMedia && !m.isDeleted && m.text.trim().length >= 4);
    const rareMsg = meaningfulMsgs.length > 0 ? meaningfulMsgs[Math.floor(meaningfulMsgs.length / 2)] : chosenRare.messages[0];
    const rareDt = new Date(rareMsg.timestamp);
    const pctLabel = chosenRare.pct < 1 ? '<1%' : `${Math.round(chosenRare.pct)}%`;
    const isMidnight = chosenRare.hour >= 22 || chosenRare.hour <= 5;

    events.push({
      id: `timeline-rare-hour-${chosenRare.hour}`,
      date: rareMsg.date,
      year: rareDt.getFullYear(),
      month: MONTH_NAMES[rareDt.getMonth()],
      title: isMidnight ? `Rare ${formatHourLabel(chosenRare.hour)} Midnight Talk` : `Rare ${formatHourLabel(chosenRare.hour)} Chat`,
      description: `Only ${pctLabel} of your chats ever took place around ${formatHourLabel(chosenRare.hour)}. A rare nocturnal conversation that broke your normal daily rhythm.`,
      type: 'rare',
      stats: `Rare ${pctLabel} hour`,
      quote: rareMsg.text.slice(0, 80),
      quoteSender: rareMsg.sender,
    });
  }

  // 4. Peak activity month
  const monthCounts: Record<string, { count: number; year: number; monthName: string; messages: NormalizedMessage[] }> = {};
  humanMessages.forEach(m => {
    const key = `${m.year}-${m.monthIndex}`;
    if (!monthCounts[key]) {
      monthCounts[key] = { count: 0, year: m.year, monthName: m.month, messages: [] };
    }
    monthCounts[key].count++;
    monthCounts[key].messages.push(m);
  });

  let topMonthKey = '';
  let topMonthCount = 0;
  Object.entries(monthCounts).forEach(([k, v]) => {
    if (v.count > topMonthCount) {
      topMonthCount = v.count;
      topMonthKey = k;
    }
  });

  if (topMonthKey && topMonthCount > 10) {
    const topData = monthCounts[topMonthKey];
    const quote = findGenuineQuote(topData.messages);
    events.push({
      id: 'timeline-spike',
      date: `${topData.year}-${String((topData.messages[0]?.monthIndex ?? 0) + 1).padStart(2, '0')}-15`,
      year: topData.year,
      month: topData.monthName.split(' ')[0],
      title: 'Peak Activity Spike',
      description: `Chat exploded with ${topData.count.toLocaleString()} messages in ${topData.monthName}.`,
      type: 'spike',
      stats: `${topData.count.toLocaleString()} msgs`,
      quote: quote.quote,
      quoteSender: quote.sender,
    });
  }

  // 5. Marathon Day (single day record with highest volume, if notable)
  const dayCounts: Record<string, { count: number; date: string; messages: NormalizedMessage[] }> = {};
  humanMessages.forEach(m => {
    if (!dayCounts[m.date]) {
      dayCounts[m.date] = { count: 0, date: m.date, messages: [] };
    }
    dayCounts[m.date].count++;
    dayCounts[m.date].messages.push(m);
  });

  const topDay = Object.values(dayCounts).sort((a, b) => b.count - a.count)[0];
  if (topDay && topDay.count >= 20 && topDay.date !== firstMsg.date) {
    const topDayDt = new Date(topDay.date);
    const dayQuote = findGenuineQuote(topDay.messages);
    events.push({
      id: `timeline-marathon-${topDay.date}`,
      date: topDay.date,
      year: topDayDt.getFullYear(),
      month: MONTH_NAMES[topDayDt.getMonth()],
      title: 'The Marathon Conversation',
      description: `An all-time single day high with ${topDay.count.toLocaleString()} messages exchanged in 24 hours.`,
      type: 'spike',
      stats: `${topDay.count.toLocaleString()} msgs in 1 day`,
      quote: dayQuote.quote,
      quoteSender: dayQuote.sender,
    });
  }

  // 6. Final / Present milestone
  const lastMsg = humanMessages[humanMessages.length - 1];
  const lastDt = new Date(lastMsg.timestamp);
  events.push({
    id: 'timeline-latest',
    date: lastMsg.date,
    year: lastDt.getFullYear(),
    month: MONTH_NAMES[lastDt.getMonth()],
    title: 'Still Here',
    description: `Thousands of messages later, the connection endures.`,
    type: 'milestone',
    stats: 'Present Day',
    quote: lastMsg.text.length > 0 ? lastMsg.text.slice(0, 80) : 'Recent message',
    quoteSender: lastMsg.sender,
  });

  // Deduplicate and sort events chronologically
  const uniqueMap = new Map<string, TimelineEvent>();
  events.forEach(e => {
    if (!uniqueMap.has(e.id)) {
      uniqueMap.set(e.id, e);
    }
  });

  const sortedEvents = Array.from(uniqueMap.values());
  sortedEvents.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return sortedEvents;
}