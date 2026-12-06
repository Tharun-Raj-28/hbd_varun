import { NormalizedMessage, MonthlyActivity, TimeOfDayStat, TimeOfDayPeriod } from '../types/chat';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function calculateMonthlyActivity(messages: NormalizedMessage[]): MonthlyActivity[] {
  if (messages.length === 0) return [];

  // Group by year and month
  const monthMap = new Map<string, { year: number; monthIndex: number; monthName: string; total: number; me: number; friend: number }>();

  messages.forEach(msg => {
    const dt = new Date(msg.timestamp);
    const year = dt.getFullYear();
    const monthIndex = dt.getMonth();
    const shortYear = year.toString().slice(-2);
    const key = `${MONTH_NAMES[monthIndex]} ${shortYear}`;
    const fullKey = `${year}-${(monthIndex + 1).toString().padStart(2, '0')}`;

    if (!monthMap.has(fullKey)) {
      monthMap.set(fullKey, {
        year,
        monthIndex,
        monthName: key,
        total: 0,
        me: 0,
        friend: 0,
      });
    }

    const item = monthMap.get(fullKey)!;
    item.total++;
    if (msg.isMe) {
      item.me++;
    } else {
      item.friend++;
    }
  });

  // Sort chronologically
  const sortedKeys = Array.from(monthMap.keys()).sort();
  let highestCount = -1;
  let highestKey = '';

  sortedKeys.forEach(k => {
    const count = monthMap.get(k)!.total;
    if (count > highestCount) {
      highestCount = count;
      highestKey = k;
    }
  });

  return sortedKeys.map(k => {
    const item = monthMap.get(k)!;
    return {
      monthKey: item.monthName,
      year: item.year,
      monthName: item.monthName,
      total: item.total,
      me: item.me,
      friend: item.friend,
      isHighest: k === highestKey,
    };
  });
}

export function getTimeOfDayPeriod(hour: number): TimeOfDayPeriod {
  if (hour >= 6 && hour < 12) return 'Morning';       // 6:00 AM – 11:59 AM
  if (hour >= 12 && hour < 16) return 'Afternoon';   // 12:00 PM – 3:59 PM
  if (hour >= 16 && hour < 18) return 'Evening';     // 4:00 PM – 5:59 PM
  if (hour >= 18 && hour < 22) return 'Night';       // 6:00 PM – 9:59 PM
  if (hour >= 22 || hour === 0) return 'Midnight';   // 10:00 PM – 12:59 AM (22, 23, 0)
  return 'Early Morning';                            // 1:00 AM – 5:59 AM (1, 2, 3, 4, 5)
}

export function calculateTimeOfDayStats(messages: NormalizedMessage[]): {
  stats: TimeOfDayStat[];
  naturalHabitat: { period: TimeOfDayPeriod; percentage: number; commentary: string };
} {
  const periods: { period: TimeOfDayPeriod; timeRange: string }[] = [
    { period: 'Morning', timeRange: '6:00 AM – 11:59 AM' },
    { period: 'Afternoon', timeRange: '12:00 PM – 3:59 PM' },
    { period: 'Evening', timeRange: '4:00 PM – 5:59 PM' },
    { period: 'Night', timeRange: '6:00 PM – 9:59 PM' },
    { period: 'Midnight', timeRange: '10:00 PM – 12:59 AM' },
    { period: 'Early Morning', timeRange: '1:00 AM – 5:59 AM' },
  ];

  const totals: Record<TimeOfDayPeriod, { total: number; me: number; friend: number }> = {
    'Morning': { total: 0, me: 0, friend: 0 },
    'Afternoon': { total: 0, me: 0, friend: 0 },
    'Evening': { total: 0, me: 0, friend: 0 },
    'Night': { total: 0, me: 0, friend: 0 },
    'Midnight': { total: 0, me: 0, friend: 0 },
    'Early Morning': { total: 0, me: 0, friend: 0 },
  };

  messages.forEach(msg => {
    const period = getTimeOfDayPeriod(msg.hour);
    totals[period].total++;
    if (msg.isMe) {
      totals[period].me++;
    } else {
      totals[period].friend++;
    }
  });

  const grandTotal = Math.max(1, messages.length);
  const meGrandTotal = Math.max(1, messages.filter(m => m.isMe).length);
  const friendGrandTotal = Math.max(1, messages.filter(m => !m.isMe).length);

  const stats: TimeOfDayStat[] = periods.map(p => {
    const data = totals[p.period];
    return {
      period: p.period,
      timeRange: p.timeRange,
      total: data.total,
      percentage: Math.round((data.total / grandTotal) * 100),
      meCount: data.me,
      friendCount: data.friend,
      mePercentage: Math.round((data.me / meGrandTotal) * 100),
      friendPercentage: Math.round((data.friend / friendGrandTotal) * 100),
    };
  });

  // Find max period
  let maxPeriod: TimeOfDayPeriod = 'Night';
  let maxPct = 0;
  stats.forEach(s => {
    if (s.percentage > maxPct) {
      maxPct = s.percentage;
      maxPeriod = s.period;
    }
  });

  const commentaryMap: Record<TimeOfDayPeriod, string> = {
    'Midnight': 'Apparently sleep was completely optional.',
    'Early Morning': 'Vampires would feel right at home with your conversation hours.',
    'Night': 'Prime time decompressing and talking about everything.',
    'Evening': 'The post-work / post-college wind-down zone.',
    'Afternoon': 'Work hours? Study hours? Clearly texting was more important.',
    'Morning': 'Productive early birds starting the day with instant banter.',
  };

  return {
    stats,
    naturalHabitat: {
      period: maxPeriod,
      percentage: maxPct,
      commentary: commentaryMap[maxPeriod] || 'Your go-to time to connect.',
    }
  };
}

export function findMostActivePeriods(messages: NormalizedMessage[]): {
  mostActiveMonth: { month: string; count: number; description: string } | null;
  mostActiveWeek: { weekRange: string; count: number } | null;
  mostActiveDay: { date: string; count: number; quote?: string } | null;
  mostActiveYear: { year: number; count: number } | null;
} {
  if (messages.length === 0) {
    return { mostActiveMonth: null, mostActiveWeek: null, mostActiveDay: null, mostActiveYear: null };
  }

  // Active day
  const dayCounts: Record<string, { count: number; messages: NormalizedMessage[] }> = {};
  const monthCounts: Record<string, number> = {};
  const yearCounts: Record<number, number> = {};

  messages.forEach(msg => {
    // Day
    if (!dayCounts[msg.date]) {
      dayCounts[msg.date] = { count: 0, messages: [] };
    }
    dayCounts[msg.date].count++;
    dayCounts[msg.date].messages.push(msg);

    // Month
    const mKey = `${MONTH_NAMES[msg.monthIndex]} ${msg.year}`;
    monthCounts[mKey] = (monthCounts[mKey] || 0) + 1;

    // Year
    yearCounts[msg.year] = (yearCounts[msg.year] || 0) + 1;
  });

  let topDay = '';
  let topDayCount = 0;
  Object.entries(dayCounts).forEach(([d, obj]) => {
    if (obj.count > topDayCount) {
      topDayCount = obj.count;
      topDay = d;
    }
  });

  let topMonth = '';
  let topMonthCount = 0;
  Object.entries(monthCounts).forEach(([m, c]) => {
    if (c > topMonthCount) {
      topMonthCount = c;
      topMonth = m;
    }
  });

  let topYear = 0;
  let topYearCount = 0;
  Object.entries(yearCounts).forEach(([y, c]) => {
    if (c > topYearCount) {
      topYearCount = c;
      topYear = Number(y);
    }
  });

  // Find a genuine quote from top day
  let topDayQuote = '';
  if (topDay && dayCounts[topDay]) {
    const textMsgs = dayCounts[topDay].messages.filter(m => m.text.length > 5 && m.text.length < 80 && !m.isMedia && !m.isDeleted && !m.isSystemMessage);
    if (textMsgs.length > 0) {
      topDayQuote = textMsgs[Math.floor(textMsgs.length / 2)].text;
    }
  }

  return {
    mostActiveMonth: topMonth ? {
      month: topMonth,
      count: topMonthCount,
      description: "That's your most chaotic month.",
    } : null,
    mostActiveWeek: null,
    mostActiveDay: topDay ? {
      date: topDay,
      count: topDayCount,
      quote: topDayQuote || undefined,
    } : null,
    mostActiveYear: topYear ? {
      year: topYear,
      count: topYearCount,
    } : null,
  };
}