import { NormalizedMessage, MessageType } from '../types/chat';

// Regex for extracting unicode emojis (keeping skin-tone modifiers and ZWJ sequences intact)
const EMOJI_REGEX = /(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]|\p{Emoji_Presentation}|\p{Extended_Pictographic})(?:\uFE0F|\p{Emoji_Modifier}|(?:\u200D(?:\p{Emoji_Presentation}|\p{Extended_Pictographic})\uFE0F?))*/gu;

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

interface RawMessageBlock {
  dateStr: string;
  timeStr: string;
  sender: string;
  text: string;
}

// Patterns matching different WhatsApp export header formats:
// 1) 27/02/25, 20:25 - Sender: text
// 2) 27/02/2025, 8:25 pm - Sender: text
// 3) [27/02/25, 20:25:00] Sender: text
// 4) 2/27/25, 8:25 PM - Sender: text
// 5) 2025-02-27, 20:25 - Sender: text
const PATTERNS = [
  // 27/02/25, 20:25 - Sender: or 27/02/2025, 08:25 pm - Sender:
  /^(\d{1,4}[/.-]\d{1,2}[/.-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[apAP][mM])?)\s*[-–]\s*(?:([^:]+?):\s*)?([\s\S]*)$/,
  // [27/02/25, 20:25:00] Sender:
  /^\[(\d{1,4}[/.-]\d{1,2}[/.-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[apAP][mM])?)\]\s*(?:([^:]+?):\s*)?([\s\S]*)$/,
];

function parseDateTime(dateStr: string, timeStr: string, formatHint: 'DMY' | 'MDY' = 'DMY'): Date | null {
  try {
    const cleanDate = dateStr.trim().replace(/[\[\]]/g, '');
    const cleanTime = timeStr.trim().replace(/[\[\]]/g, '');
    
    // Parse time
    let hours = 0;
    let minutes = 0;
    let seconds = 0;
    const isPM = /pm/i.test(cleanTime);
    const isAM = /am/i.test(cleanTime);
    const timeDigits = cleanTime.replace(/[^\d:]/g, '').split(':').map(Number);
    
    if (timeDigits.length >= 2) {
      hours = timeDigits[0];
      minutes = timeDigits[1];
      if (timeDigits.length > 2) seconds = timeDigits[2];
      
      if (isPM && hours < 12) hours += 12;
      if (isAM && hours === 12) hours = 0;
    }

    // Parse date parts: day/month/year or month/day/year or year/month/day
    const parts = cleanDate.split(/[/.-]/).map(Number);
    if (parts.length < 3) return null;

    let year = parts[2];
    let month = parts[1];
    let day = parts[0];

    // If year is 4 digits in position 0 (YYYY-MM-DD)
    if (parts[0] > 1000) {
      year = parts[0];
      month = parts[1];
      day = parts[2];
    } else if (parts[2] < 100) {
      year = parts[2] > 70 ? 1900 + parts[2] : 2000 + parts[2];
    }

    // Apply format hint if year was parts[2]
    if (parts[0] <= 1000) {
      if (formatHint === 'MDY') {
        month = parts[0];
        day = parts[1];
      } else {
        day = parts[0];
        month = parts[1];
      }

      // If month > 12 -> then parts[0] is month, parts[1] is day or vice versa
      if (month > 12 && day <= 12) {
        const temp = month;
        month = day;
        day = temp;
      }
    }

    let d = new Date(year, month - 1, day, hours, minutes, seconds);
    if (isNaN(d.getTime())) return null;

    // Future date protection: real messages can never be in the future!
    const now = new Date();
    if (d.getTime() > now.getTime()) {
      // Check if swapping month and day brings it to a valid past date
      if (month <= 12 && day <= 12) {
        const swapped = new Date(year, day - 1, month, hours, minutes, seconds);
        if (swapped.getTime() <= now.getTime()) {
          d = swapped;
        } else {
          // If still in the future, ignore invalid future timestamp
          return null;
        }
      } else {
        return null;
      }
    }

    return d;
  } catch {
    return null;
  }
}

function classifyMessageType(text: string): { type: MessageType; isMedia: boolean; isDeleted: boolean; isSystem: boolean } {
  const lower = text.toLowerCase().trim();

  // Deleted
  if (
    lower.includes('this message was deleted') ||
    lower.includes('you deleted this message') ||
    lower.includes('message was deleted') ||
    lower.includes('this message has been deleted')
  ) {
    return { type: 'deleted', isMedia: false, isDeleted: true, isSystem: false };
  }

  // System messages
  if (
    lower.includes('messages and calls are end-to-end encrypted') ||
    lower.includes('security code changed') ||
    lower.includes('your security code with') ||
    lower.includes('you blocked this person') ||
    lower.includes('you unblocked this person') ||
    lower.includes('changed the group') ||
    lower.includes('changed the subject') ||
    lower.includes('changed this group') ||
    lower.includes('left the group') ||
    lower.includes('added you') ||
    lower.includes('created group') ||
    lower.includes('joined using this group') ||
    lower.includes('disappearing messages') ||
    lower.includes('waiting for this message') ||
    lower.includes('tap to unblock') ||
    lower.includes('missed voice call') ||
    lower.includes('missed video call') ||
    lower.includes('missed group voice call') ||
    lower.includes('missed group video call') ||
    /^missed (?:group )?(?:voice |video )?call$/i.test(lower) ||
    /^(?:voice|video) call(?:\s*\(.*\))?$/i.test(lower)
  ) {
    return { type: 'system', isMedia: false, isDeleted: false, isSystem: true };
  }

  // Media placeholders
  if (lower.includes('<media omitted>') || lower.includes('media omitted') || lower.includes('‎image omitted') || lower.includes('‎video omitted')) {
    if (lower.includes('video')) return { type: 'video', isMedia: true, isDeleted: false, isSystem: false };
    if (lower.includes('audio') || lower.includes('voice')) return { type: 'audio', isMedia: true, isDeleted: false, isSystem: false };
    if (lower.includes('sticker')) return { type: 'sticker', isMedia: true, isDeleted: false, isSystem: false };
    if (lower.includes('gif')) return { type: 'gif', isMedia: true, isDeleted: false, isSystem: false };
    if (lower.includes('document') || lower.includes('pdf')) return { type: 'document', isMedia: true, isDeleted: false, isSystem: false };
    return { type: 'image', isMedia: true, isDeleted: false, isSystem: false };
  }

  if (lower.includes('sticker omitted') || lower.includes('‎sticker omitted')) {
    return { type: 'sticker', isMedia: true, isDeleted: false, isSystem: false };
  }
  if (lower.includes('gif omitted') || lower.includes('‎gif omitted')) {
    return { type: 'gif', isMedia: true, isDeleted: false, isSystem: false };
  }
  if (lower.includes('audio omitted') || lower.includes('voice message') || lower.includes('‎audio omitted') || lower.includes('‎ptt-')) {
    return { type: 'audio', isMedia: true, isDeleted: false, isSystem: false };
  }
  if (lower.includes('video omitted') || lower.includes('‎video omitted')) {
    return { type: 'video', isMedia: true, isDeleted: false, isSystem: false };
  }
  if (lower.includes('document omitted') || lower.includes('.pdf') || lower.includes('.docx') || lower.includes('.zip')) {
    return { type: 'document', isMedia: true, isDeleted: false, isSystem: false };
  }

  return { type: 'text', isMedia: false, isDeleted: false, isSystem: false };
}

const OMITTED_PLACEHOLDERS = new Set([
  'image omitted',
  'forwarded message omitted',
  'media omitted',
  'video omitted',
  'audio omitted',
  'voice message omitted',
  'sticker omitted',
  'document omitted',
  'gif omitted',
  'contact card omitted',
  'location omitted',
  'live location omitted',
  'poll omitted',
  'file omitted',
  'ptt omitted',
]);

export function isOmittedMessage(text: string): boolean {
  if (!text) return true;
  // Remove invisible unicode characters: \u200e (LTR), \u200f (RTL), \u200b, \ufeff
  const cleaned = text
    .replace(/[\u200e\u200f\u200b\ufeff]/g, '')
    .trim()
    .toLowerCase();

  if (!cleaned) return true;

  // Strip wrapping brackets <...>, [...], (...)
  const stripped = cleaned
    .replace(/^[<\[(]\s*/, '')
    .replace(/\s*[>\])]$/, '')
    .trim();

  if (!stripped || OMITTED_PLACEHOLDERS.has(stripped)) {
    return true;
  }

  // Handle single-line WhatsApp attachment placeholders like "‎IMG-20240501-WA0001.jpg (file attached)"? No, keep attachments if needed; only strip omitted placeholders
  if (/^(?:image|video|audio|voice message|sticker|gif|document|media|forwarded message|contact card|live location|location)\s+omitted$/i.test(stripped)) {
    return true;
  }

  return false;
}

export function parseWhatsAppText(content: string, fileName: string = ''): {
  messages: NormalizedMessage[];
  friendName: string;
  myName: string;
} {
  const lines = content.split(/\r?\n/);
  const rawBlocks: RawMessageBlock[] = [];
  let currentBlock: RawMessageBlock | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;

    let matched = false;
    for (const pattern of PATTERNS) {
      const match = line.match(pattern);
      if (match) {
        if (currentBlock) {
          rawBlocks.push(currentBlock);
        }
        currentBlock = {
          dateStr: match[1],
          timeStr: match[2],
          sender: match[3]?.trim() || '',
          text: match[4]?.trim() || ''
        };
        matched = true;
        break;
      }
    }

    if (!matched) {
      if (currentBlock) {
        // Multi-line continuation
        currentBlock.text += '\n' + line;
      }
    }
  }

  if (currentBlock) {
    rawBlocks.push(currentBlock);
  }

  // Identify senders (ignoring omitted placeholder messages)
  const senderCounts: Record<string, number> = {};
  for (const block of rawBlocks) {
    if (isOmittedMessage(block.text)) continue;
    if (block.sender && !block.sender.includes('end-to-end encrypted')) {
      senderCounts[block.sender] = (senderCounts[block.sender] || 0) + 1;
    }
  }

  const sortedSenders = Object.entries(senderCounts)
    .sort((a, b) => b[1] - a[1])
    .map(entry => entry[0]);

  let myName = 'You';
  let friendName = 'Friend';

  // Extract friend name from file name if pattern "WhatsApp Chat with <Friend>.txt" (strip optional " (1)" copy suffix)
  const fileMatch = fileName.match(/WhatsApp Chat with (.+?)(?:\s*\(\d+\))?\.txt$/i);
  const fileNameFriend = fileMatch ? fileMatch[1].trim() : '';

  if (sortedSenders.length >= 2) {
    if (fileNameFriend && sortedSenders.some(s => s.toLowerCase().includes(fileNameFriend.toLowerCase()) || fileNameFriend.toLowerCase().includes(s.toLowerCase()))) {
      friendName = sortedSenders.find(s => s.toLowerCase().includes(fileNameFriend.toLowerCase()) || fileNameFriend.toLowerCase().includes(s.toLowerCase())) || sortedSenders[0];
      myName = sortedSenders.find(s => s !== friendName) || 'You';
    } else {
      // Default: the second most frequent or 'You'
      const youCandidate = sortedSenders.find(s => /^(you|me|myself)$/i.test(s));
      if (youCandidate) {
        myName = youCandidate;
        friendName = sortedSenders.find(s => s !== youCandidate) || 'Friend';
      } else {
        friendName = sortedSenders[0];
        myName = sortedSenders[1] || 'You';
      }
    }
  } else if (sortedSenders.length === 1) {
    if (fileNameFriend) {
      friendName = fileNameFriend;
      myName = sortedSenders[0];
    } else {
      friendName = sortedSenders[0];
      myName = 'You';
    }
  } else if (fileNameFriend) {
    friendName = fileNameFriend;
  }

  // Detect date format across the file
  let detectedFormat: 'DMY' | 'MDY' = 'DMY';
  for (const block of rawBlocks) {
    const p = block.dateStr.trim().replace(/[\[\]]/g, '').split(/[/.-]/).map(Number);
    if (p.length >= 3 && p[0] <= 1000) {
      if (p[0] > 12 && p[1] <= 12) {
        detectedFormat = 'DMY';
        break;
      }
      if (p[1] > 12 && p[0] <= 12) {
        detectedFormat = 'MDY';
        break;
      }
    }
  }

  // Convert raw blocks to NormalizedMessage
  const messages: NormalizedMessage[] = [];

  rawBlocks.forEach((block, idx) => {
    // If the message is "image omitted" or "forwarded message omitted" or other omitted media, remove it completely
    if (isOmittedMessage(block.text)) {
      return;
    }

    const dt = parseDateTime(block.dateStr, block.timeStr, detectedFormat);
    if (!dt) return;

    // Clean text of <This message was edited> note & invisible directional marks
    const cleanText = block.text
      .replace(/[\u200e\u200f\u200b\ufeff]/g, '')
      .replace(/<This message was edited>/gi, '')
      .trim();

    if (!cleanText || isOmittedMessage(cleanText)) {
      return;
    }

    const classification = classifyMessageType(cleanText);
    const sender = block.sender || (classification.isSystem ? 'System' : friendName);
    const isMe =
      !classification.isSystem &&
      (sender.toLowerCase() === myName.toLowerCase() || sender.toLowerCase() === 'you');

    const emojis = cleanText.match(EMOJI_REGEX) || [];
    const wordCount = cleanText.split(/\s+/).filter(w => w.length > 0).length;

    const pad = (n: number) => n.toString().padStart(2, '0');
    const dateFormatted = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
    const monthKey = `${MONTH_NAMES[dt.getMonth()]} ${dt.getFullYear()}`;

    messages.push({
      id: `msg-${idx + 1}-${dt.getTime()}`,
      sender,
      isMe,
      timestamp: dt.getTime(),
      date: dateFormatted,
      year: dt.getFullYear(),
      month: monthKey,
      monthIndex: dt.getMonth(),
      dayOfWeek: dt.getDay(),
      hour: dt.getHours(),
      text: cleanText,
      type: classification.type,
      isMedia: classification.isMedia,
      isDeleted: classification.isDeleted,
      isSystemMessage: classification.isSystem,
      emojis: Array.from(emojis),
      wordCount,
    });
  });

  return { messages, friendName, myName };
}