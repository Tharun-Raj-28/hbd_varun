export const STOP_WORDS = new Set([
  'the', 'is', 'a', 'an', 'to', 'of', 'and', 'in', 'it', 'you', 'i', 'that', 'was',
  'for', 'on', 'are', 'with', 'as', 'at', 'be', 'this', 'have', 'from', 'or', 'one',
  'had', 'by', 'word', 'but', 'not', 'what', 'all', 'were', 'we', 'when', 'your',
  'can', 'said', 'there', 'use', 'each', 'which', 'she', 'do', 'how', 'their',
  'if', 'will', 'up', 'other', 'about', 'out', 'many', 'then', 'them', 'these',
  'so', 'some', 'her', 'would', 'make', 'like', 'him', 'into', 'time', 'has',
  'look', 'two', 'more', 'write', 'go', 'see', 'no', 'way', 'could', 'people',
  'my', 'than', 'first', 'water', 'been', 'call', 'who', 'oil', 'its', 'now',
  'find', 'long', 'down', 'day', 'did', 'get', 'come', 'made', 'may', 'part',
  'me', 'he', 'they', 'am', 'im', 'isnt', 'dont', 'didnt', 'wont', 'cant',
  'just', 'only', 'also', 'very', 'too', 'here', 'where', 'why', 'its', 'thats',
  'u', 'r', 'ur', 'n', 'da', 'di'
]);

export interface PhraseFamilyDefinition {
  name: string;
  representative: string;
  patterns: RegExp[];
  canonical: string;
}

export const PHRASE_FAMILIES: PhraseFamilyDefinition[] = [
  {
    name: '"Bro" Family',
    representative: 'bro',
    canonical: 'bro',
    patterns: [
      /\b(bro+\s+da|b+r+o+|b+r+u+h+|b+r+a+h+|brro+|dei+|machan+|macha+|machi+|dude+|man)\b/i
    ]
  },
  {
    name: 'Laughter Family',
    representative: 'haha / 😂',
    canonical: 'haha',
    patterns: [
      /\b((?:ha+){2,}h?|a(?:ha)+h*|he(?:he)+h*|hi(?:hi)+h*|lol+z?|lmao+|lmfao+|rofl+|ha\s+ha+)\b/i,
      /[😂🤣😆😹🤭]/u
    ]
  },
  {
    name: 'Good Night Family',
    representative: 'good night / gn',
    canonical: 'good night',
    patterns: [
      /\b(good\s*night\s+(?:da|bro|di)|gn\s+(?:da|bro|di)|sleep\s+well|night\s+night|good\s*night|goodnight|gud\s*n(?:i|y)t+|nite+|g+n+)\b/i
    ]
  },
  {
    name: 'Good Morning Family',
    representative: 'good morning / gm',
    canonical: 'good morning',
    patterns: [
      /\b(good\s*morning\s+(?:da|bro|di)|gm\s+(?:da|bro|di)|good\s*morning|goodmorning|gud\s*m(?:o|r)ng|g+m+)\b/i,
      /^\s*(?:mornin+g?)[!.\s]*$/i
    ]
  },
  {
    name: 'Apology ("Sorry") Family',
    representative: 'sorry / sry',
    canonical: 'sorry',
    patterns: [
      /\b(so+\s+sorry+|sorry+\s+(?:da|bro|di)|s+o+r+r+y+|s+r+y+|sori+|sory+|my\s+bad|apolog(?:y|ies|ize|ise))\b/i
    ]
  },
  {
    name: 'Gratitude ("Thanks") Family',
    representative: 'thanks / ty / tq',
    canonical: 'thanks',
    patterns: [
      /\b(thank\s*you+\s+so+\s+much|thank\s*you+|thank\s*u+|thankyou+|thanku+|thanks+|thx+|tysm|tq+|tks|thnks|nandri+)\b/i
    ]
  },
  {
    name: 'Farewell ("Bye") Family',
    representative: 'bye / tc',
    canonical: 'bye',
    patterns: [
      /\b(take\s*care|see\s+(?:you|ya|u)|talk\s+later|later\s+bro|bye+\s+(?:da|bro|di)|bubye+|baibai+|b+y+e+|t+c+|cya+)\b/i
    ]
  },
  {
    name: '"Wait" Family',
    representative: 'wait / iru',
    canonical: 'wait',
    patterns: [
      /\b(wait\s+a\s+sec(?:ond)?|wait\s+a\s+min(?:ute)?|wait\s+pannu|wait\s+(?:da|di)|wait\s+wait|w+a+i+t+|iru+|w8)\b/i
    ]
  },
  {
    name: '"What are you doing?" Family',
    representative: 'what are you doing',
    canonical: 'what are you doing',
    patterns: [
      /\b(what\s+(?:are|r)\s+(?:you|u)\s+doing|what\s+(?:you|u)\s+doing|what\s+doing|enna\s+pan+d?ra|ena\s+pan+d?ra|wat\s+doing|wya|wru)\b/i
    ]
  },
  {
    name: '"Okay" Family',
    representative: 'okay / ok / seri',
    canonical: 'okay',
    patterns: [
      /\b(okay+|okey+|okie+|o+k+|k+k+|seri+|sari+|alright|alrite)\b/i
    ]
  }
];

/** Legitimate English words ending in double letters that should not have their trailing double folded. */
const VALID_TRAILING_DOUBLES = new Set([
  'all', 'ball', 'call', 'fall', 'hall', 'mall', 'small', 'tall', 'wall',
  'bell', 'cell', 'fell', 'hell', 'sell', 'shell', 'smell', 'spell', 'tell', 'well', 'yell',
  'bill', 'chill', 'fill', 'hill', 'ill', 'kill', 'mill', 'pill', 'skill', 'still', 'till', 'will',
  'doll', 'full', 'pull', 'roll',
  'add', 'odd', 'egg', 'off', 'stuff', 'staff', 'cliff', 'puff', 'miss', 'kiss', 'less', 'mess',
  'pass', 'class', 'glass', 'grass', 'boss', 'cross', 'loss', 'toss', 'guess', 'press', 'stress',
  'dress', 'bless', 'discuss', 'address', 'access', 'success', 'process', 'express',
  'book', 'cook', 'look', 'took', 'good', 'food', 'mood', 'cool', 'pool', 'fool', 'school',
  'see', 'fee', 'free', 'tree', 'three', 'agree', 'coffee', 'too', 'boo', 'zoo',
  'need', 'feed', 'seed', 'speed', 'week', 'feel', 'keep', 'sleep', 'deep', 'meet', 'sweet',
  'butt', 'buzz', 'jazz', 'fizz', 'fuzz', 'hmm', 'mmm'
]);

const CANONICAL_WORD_ROOTS: Record<string, string> = {
  // Agreement / acknowledgement
  ok: 'okay',
  okk: 'okay',
  okay: 'okay',
  okey: 'okay',
  okie: 'okay',
  kk: 'okay',
  // Affirmative / negative
  yeah: 'yes',
  yea: 'yes',
  yep: 'yes',
  yup: 'yes',
  yess: 'yes',
  haa: 'haan',
  haan: 'haan',
  ama: 'aama',
  aama: 'aama',
  nope: 'no',
  nah: 'no',
  noo: 'no',
  illa: 'illa',
  illai: 'illa',
  // Hum / thinking fillers
  hm: 'hmm',
  hmm: 'hmm',
  mm: 'hmm',
  mmm: 'hmm',
  // Gratitude / apologies / politeness
  tq: 'thanks',
  thx: 'thanks',
  ty: 'thanks',
  tysm: 'thanks',
  tks: 'thanks',
  thnks: 'thanks',
  thank: 'thanks',
  thanks: 'thanks',
  thanku: 'thanks',
  thankyou: 'thanks',
  sry: 'sorry',
  sori: 'sorry',
  sory: 'sorry',
  sorry: 'sorry',
  pls: 'please',
  plz: 'please',
  plss: 'please',
  please: 'please',
  // Bro / address
  bro: 'bro',
  broo: 'bro',
  brro: 'bro',
  bruh: 'bro',
  brah: 'bro',
  // Greetings / farewells
  gn: 'good night',
  goodnight: 'good night',
  nite: 'good night',
  gm: 'good morning',
  goodmorning: 'good morning',
  tc: 'bye',
  cya: 'bye',
  byee: 'bye',
  // Contractions & chat shorthand
  im: 'i am',
  ive: 'i have',
  ill: 'i will',
  id: 'i would',
  dont: 'do not',
  doesnt: 'does not',
  didnt: 'did not',
  cant: 'cannot',
  wont: 'will not',
  isnt: 'is not',
  arent: 'are not',
  wasnt: 'was not',
  werent: 'were not',
  havent: 'have not',
  hasnt: 'has not',
  wouldnt: 'would not',
  couldnt: 'could not',
  shouldnt: 'should not',
  w8: 'wait',
  wt: 'what',
  wht: 'what',
  wat: 'what',
  hw: 'how',
  wen: 'when',
  whr: 'where',
  bcz: 'because',
  cuz: 'because',
  cos: 'because',
  msg: 'message',
  msgs: 'message',
  pic: 'picture',
  pics: 'picture',
  abt: 'about',
  tmrw: 'tomorrow',
  mrng: 'morning',
  nyt: 'night',
  gud: 'good',
  luv: 'love',
};

/** Words that should NOT have English inflection suffixes stripped (Tanglish / irregular / proper nouns). */
const STEM_PROTECTED = new Set([
  'bro', 'sorry', 'happy', 'early', 'only', 'really', 'family', 'reply', 'daily', 'actually',
  'literally', 'probably', 'definitely', 'seriously', 'especially', 'finally', 'suddenly',
  'varnika', 'varniks', 'karishni', 'zakiya', 'yogalakshmi', 'prapanjitha', 'varsini',
  'bujuk', 'yamsu', 'solri', 'pandra', 'panra', 'irukken', 'irukka', 'podu', 'sollu',
  'nandri', 'machan', 'macha', 'machi', 'seri', 'sari', 'illa', 'illai', 'haan', 'aama',
  'enna', 'epdi', 'athu', 'ithu', 'inga', 'anga', 'enga', 'panna', 'pannu', 'vandhu',
  'morning', 'evening', 'nothing', 'anything', 'everything', 'something', 'during',
  'class', 'mass', 'miss', 'pass', 'less', 'mess', 'guess', 'bless', 'press', 'stress',
  'this', 'yes', 'his', 'has', 'was', 'does', 'goes', 'thus', 'plus', 'bus', 'us'
]);

/**
 * Folds expressive chat elongations ("broooo" -> "bro", "okkk" -> "ok", "varnikss" -> "varniks", "solrii" -> "solri")
 * while keeping normal English double letters intact.
 */
export function foldElongatedWord(word: string): string {
  if (!word) return '';
  // First collapse 3+ identical consecutive letters down to 2 (or 1 for letters that rarely double)
  let folded = word.replace(/(.)\1{2,}/g, (match, ch: string) => {
    // Non-doubled English letters like h, i, j, k, q, u, v, w, x, y, a collapse directly to 1
    if ('ahijkquvwxy'.includes(ch)) return ch;
    return ch + ch;
  });

  // If the word is NOT a valid English trailing-double word, collapse unnatural trailing doubles
  // e.g., varnikss -> varniks, okk -> ok, broo -> bro, solrii -> solri, byee -> bye, thankss -> thanks
  if (!VALID_TRAILING_DOUBLES.has(folded) && folded.length >= 3) {
    folded = folded.replace(/([a-z])\1$/i, (match, ch: string) => {
      // Keep common English stems ending in -ll, -ss, -ff, -zz, -dd, -gg, -ee, -oo when inside real words
      if (['s', 'l', 'f', 'z', 'e', 'o'].includes(ch)) {
        // Check exceptions like varnikss, thankss, byee, broo, hiii, yess
        if (/(?:ss|ee|oo)$/.test(folded)) {
          if (ch === 's' && /(?:k|n|p|t|d|g|m|r)ss$/.test(folded)) return ch; // varnikss -> varniks, thankss -> thanks
          if (ch === 'e' && /(?:y|i|v|k|m|t|l|s|n|r|c)ee$/.test(folded) && folded.length > 3) return ch; // byee -> bye, pleasee -> please
          if (ch === 'o' && /(?:br|n|s|g|d|t)oo$/.test(folded) && !['too', 'good', 'cool', 'food', 'mood', 'look', 'book', 'soon'].includes(folded)) return ch; // broo -> bro, noo -> no
        }
        return match;
      }
      return ch;
    });
  }

  // Collapse trailing doubled vowels like ii, uu, aa (e.g. solrii -> solri, haaa -> ha, daa -> da)
  folded = folded.replace(/([aiu])\1+$/i, '$1');

  return folded;
}

/**
 * Conservative English morphological stemmer for chat analytics.
 * Merges inflections like calling/called/calls -> call, waiting/waited -> wait, friends -> friend,
 * without mangling Tanglish words or proper names.
 */
export function stemWord(word: string): string {
  const w = word.toLowerCase().trim();
  if (w.length <= 3 || STEM_PROTECTED.has(w)) {
    return w;
  }

  // Irregular verb/noun shortcuts common in chat
  const irregulars: Record<string, string> = {
    going: 'go', goes: 'go', went: 'go',
    coming: 'come', comes: 'come', came: 'come',
    making: 'make', makes: 'make', made: 'make',
    taking: 'take', takes: 'take', took: 'take',
    giving: 'give', gives: 'give', gave: 'give',
    having: 'have', has: 'have', had: 'have',
    doing: 'do', does: 'do',
    saying: 'say', says: 'say', said: 'say',
    telling: 'tell', tells: 'tell', told: 'tell',
    thinking: 'think', thinks: 'think', thought: 'think',
    getting: 'get', gets: 'get', got: 'get',
    seeing: 'see', sees: 'see', saw: 'see',
    sleeping: 'sleep', sleeps: 'sleep', slept: 'sleep',
    sending: 'send', sends: 'send', sent: 'send',
    forgotten: 'forget', forgot: 'forget', forgetting: 'forget',
    happier: 'happy', happiest: 'happy',
    better: 'good', best: 'good',
  };
  if (irregulars[w]) return irregulars[w];

  // -ies -> -y (replies -> reply, cries -> cry)
  if (w.length >= 5 && w.endsWith('ies')) {
    return w.slice(0, -3) + 'y';
  }
  // -ied -> -y (replied -> reply, tried -> try)
  if (w.length >= 5 && w.endsWith('ied')) {
    return w.slice(0, -3) + 'y';
  }
  // -ing (running -> run, calling -> call, waiting -> wait, talking -> talk)
  if (w.length >= 6 && w.endsWith('ing')) {
    let base = w.slice(0, -3);
    // Double consonant before -ing (running -> run, sitting -> sit, chatting -> chat)
    if (/([bcdfghjklmnpqrstvwxyz])\1$/.test(base) && !/(?:ll|ss|zz|ff)$/.test(base)) {
      base = base.slice(0, -1);
    }
    if (base.length >= 3) return base;
  }
  // -ed (called -> call, waited -> wait, talked -> talk, missed -> miss)
  if (w.length >= 5 && w.endsWith('ed')) {
    let base = w.slice(0, -2);
    if (/([bcdfghjklmnpqrstvwxyz])\1$/.test(base) && !/(?:ll|ss|zz|ff)$/.test(base)) {
      base = base.slice(0, -1);
    }
    if (base.length >= 3) return base;
  }
  // -s plural / 3rd person (friends -> friend, messages -> message, calls -> call)
  if (w.length >= 4 && w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us') && !w.endsWith('is')) {
    if (w.endsWith('ches') || w.endsWith('shes') || w.endsWith('xes') || w.endsWith('zes')) {
      return w.slice(0, -2);
    }
    return w.slice(0, -1);
  }

  return w;
}

/**
 * Full word normalizer: strips punctuation, folds expressive elongation, maps canonical chat roots,
 * and applies conservative morphological stemming.
 */
export function normalizeWord(word: string): string {
  const cleaned = word
    .toLowerCase()
    .trim()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?"'<>\\[\]|@+]/g, '');

  if (!cleaned) return '';

  const folded = foldElongatedWord(cleaned);
  if (CANONICAL_WORD_ROOTS[folded]) {
    return CANONICAL_WORD_ROOTS[folded];
  }
  const stemmed = stemWord(folded);
  return CANONICAL_WORD_ROOTS[stemmed] || stemmed;
}

/**
 * Produces a canonical root key for a short 1-4 word chat expression so variant spellings
 * and morphological forms group together under a single root meaning.
 */
export function normalizePhraseRoot(phrase: string): string {
  const cleaned = phrase
    .toLowerCase()
    .replace(/[\u200e\u200f\u200b\ufeff]/g, '')
    .replace(/[^\p{L}\p{N}\s']/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return '';

  const rawTokens = cleaned.split(/\s+/).filter(Boolean);
  const rootTokens = rawTokens.map(tok => normalizeWord(tok)).filter(Boolean);
  return rootTokens.join(' ');
}
