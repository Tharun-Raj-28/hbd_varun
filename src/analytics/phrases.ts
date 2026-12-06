import { NormalizedMessage, NormalizedPhraseGroup } from '../types/chat';
import { PHRASE_FAMILIES, STOP_WORDS, normalizePhraseRoot } from '../data/normalization';

export function calculatePhraseAnalysis(messages: NormalizedMessage[]): {
  phrases: NormalizedPhraseGroup[];
  topFriendPhrases: { phrase: string; count: number }[];
  signOffStats: {
    goodNightTotal: number;
    goodNightMe: number;
    goodNightFriend: number;
    goodMorningTotal: number;
    byeTotal: number;
  };
} {
  const familyCounts: Record<string, { total: number; me: number; friend: number; variations: Record<string, number> }> = {};

  PHRASE_FAMILIES.forEach(fam => {
    familyCounts[fam.name] = { total: 0, me: 0, friend: 0, variations: {} };
  });

  // Group friend phrases by their normalized stem/root key, while preserving
  // the cleanest, most frequent surface form as the display label.
  const friendPhraseRoots: Record<string, { total: number; surfaces: Record<string, number> }> = {};

  messages.forEach(msg => {
    if (msg.isSystemMessage || msg.isDeleted || msg.isMedia) return;
    const text = msg.text.trim();
    if (!text) return;

    // 1. Check semantic phrase families with global Unicode matching
    PHRASE_FAMILIES.forEach(fam => {
      for (const pattern of fam.patterns) {
        const flags = pattern.flags.includes('g')
          ? pattern.flags
          : `${pattern.flags}g`;
        const globalPattern = new RegExp(pattern.source, flags);
        const matches = Array.from(text.matchAll(globalPattern));

        if (matches.length > 0) {
          matches.forEach(m => {
            const matchStr = m[0].toLowerCase().trim();
            if (!matchStr) return;
            familyCounts[fam.name].total++;
            if (msg.isMe) {
              familyCounts[fam.name].me++;
            } else {
              familyCounts[fam.name].friend++;
            }
            familyCounts[fam.name].variations[matchStr] =
              (familyCounts[fam.name].variations[matchStr] || 0) + 1;
          });
          break;
        }
      }
    });

    // 2. If friend's message, normalize & stem recurring expressions (1-4 words)
    if (!msg.isMe && !text.includes('http://') && !text.includes('https://')) {
      const cleanLine = text
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s']/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (cleanLine.length >= 2 && cleanLine.length <= 45) {
        const words = cleanLine.split(/\s+/).filter(w => w.length >= 2);
        if (words.length >= 1 && words.length <= 4) {
          // Skip pure numbers
          if (/^\d+(?:\s+\d+)*$/.test(cleanLine)) return;

          const rootKey = normalizePhraseRoot(cleanLine);
          if (!rootKey || rootKey.length < 2) return;

          const rootWords = rootKey.split(/\s+/).filter(Boolean);
          // Filter single-word stop words, or phrases made entirely of stop words
          if (rootWords.length === 1 && STOP_WORDS.has(rootWords[0])) return;
          if (rootWords.every(w => STOP_WORDS.has(w))) return;

          if (!friendPhraseRoots[rootKey]) {
            friendPhraseRoots[rootKey] = { total: 0, surfaces: {} };
          }
          friendPhraseRoots[rootKey].total++;
          const surface = words.join(' ');
          friendPhraseRoots[rootKey].surfaces[surface] =
            (friendPhraseRoots[rootKey].surfaces[surface] || 0) + 1;
        }
      }
    }
  });

  const phrases: NormalizedPhraseGroup[] = PHRASE_FAMILIES.map(fam => {
    const data = familyCounts[fam.name];
    const sortedVariations = Object.entries(data.variations)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([phrase, count]) => ({ phrase, count }));

    return {
      family: fam.name,
      totalCount: data.total,
      meCount: data.me,
      friendCount: data.friend,
      variations: sortedVariations,
    };
  }).filter(p => p.totalCount > 0);

  // Top phrases used by friend (grouped by stemmed/root form, showing most frequent natural variant)
  const topFriendPhrases = Object.entries(friendPhraseRoots)
    .filter(([_, entry]) => entry.total >= 2)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 12)
    .map(([rootKey, entry]) => {
      const topSurface = Object.entries(entry.surfaces).sort((a, b) => b[1] - a[1])[0]?.[0] || rootKey;
      const variantCount = Object.keys(entry.surfaces).length;
      const label = variantCount > 1 && rootKey.length >= 2 && rootKey !== topSurface
        ? `${topSurface} (${rootKey})`
        : topSurface;
      return { phrase: label, count: entry.total };
    });

  // Fallback if small dataset
  if (topFriendPhrases.length === 0) {
    const broData = phrases.find(p => p.family.includes('Bro'));
    if (broData && broData.friendCount > 0) {
      topFriendPhrases.push({ phrase: 'bro', count: broData.friendCount });
    }
  }

  const gnData = familyCounts['Good Night Family'] || { total: 0, me: 0, friend: 0 };
  const gmData = familyCounts['Good Morning Family'] || { total: 0, me: 0, friend: 0 };
  const byeData = familyCounts['Farewell ("Bye") Family'] || { total: 0, me: 0, friend: 0 };

  return {
    phrases,
    topFriendPhrases,
    signOffStats: {
      goodNightTotal: gnData.total,
      goodNightMe: gnData.me,
      goodNightFriend: gnData.friend,
      goodMorningTotal: gmData.total,
      byeTotal: byeData.total,
    }
  };
}
