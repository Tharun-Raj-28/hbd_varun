import { NormalizedMessage } from '../types/chat';

export function formatDuration(startDate: Date, endDate: Date): { formatted: string; days: number; totalMonths: number } {
  const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  let years = endDate.getFullYear() - startDate.getFullYear();
  let months = endDate.getMonth() - startDate.getMonth();

  if (months < 0) {
    years--;
    months += 12;
  }

  const totalMonths = (endDate.getFullYear() - startDate.getFullYear()) * 12 + (endDate.getMonth() - startDate.getMonth()) + 1;

  if (years > 0 && months > 0) {
    return { formatted: `${years}y ${months}m`, days, totalMonths: Math.max(1, totalMonths) };
  } else if (years > 0) {
    return { formatted: `${years} ${years === 1 ? 'year' : 'years'}`, days, totalMonths: Math.max(1, totalMonths) };
  } else if (months > 0) {
    return { formatted: `${months} ${months === 1 ? 'month' : 'months'}`, days, totalMonths: Math.max(1, totalMonths) };
  } else {
    return { formatted: `${days} ${days === 1 ? 'day' : 'days'}`, days, totalMonths: 1 };
  }
}

export function determineArchetype(
  totalMessages: number,
  nighttimePercent: number,
  gapCount: number,
  broCount: number,
  topEmoji: string
): { archetype: string; tagline: string } {
  if (nighttimePercent >= 45) {
    return {
      archetype: 'The 3AM Confidant',
      tagline: 'When the world slept, your chat came alive.'
    };
  }
  if (broCount > 150) {
    return {
      archetype: 'The Bro Code Veteran',
      tagline: 'Fueled by bro, chaos, and unfiltered banter.'
    };
  }
  if (gapCount >= 4) {
    return {
      archetype: 'The Low-Maintenance Immortal',
      tagline: 'Can disappear for months and resume like it was yesterday.'
    };
  }
  if (totalMessages > 10000) {
    return {
      archetype: 'The Unstoppable Yappers',
      tagline: 'No topic was too small, no tangent too long.'
    };
  }
  if (topEmoji === '😂' || topEmoji === '🤣') {
    return {
      archetype: 'The Comedy Duo',
      tagline: 'Half conversation, half laughing at each other’s stupidity.'
    };
  }
  return {
    archetype: 'The Chaos Connector',
    tagline: 'Somehow, you kept talking.'
  };
}

export function calculateStreak(messages: NormalizedMessage[]): number {
  if (messages.length === 0) return 0;
  
  const dates = Array.from(new Set(messages.map(m => m.date))).sort();
  if (dates.length <= 1) return dates.length;

  let maxStreak = 1;
  let currentStreak = 1;

  for (let i = 1; i < dates.length; i++) {
    const [py, pm, pd] = dates[i - 1].split('-').map(Number);
    const [cy, cm, cd] = dates[i].split('-').map(Number);
    const prevUtc = Date.UTC(py, pm - 1, pd);
    const currUtc = Date.UTC(cy, cm - 1, cd);
    const diffDays = Math.round((currUtc - prevUtc) / (1000 * 3600 * 24));

    if (diffDays === 1) {
      currentStreak++;
      if (currentStreak > maxStreak) {
        maxStreak = currentStreak;
      }
    } else {
      currentStreak = 1;
    }
  }

  return maxStreak;
}