import { NormalizedMessage, MessageType } from '../types/chat';
import { isOmittedMessage } from './whatsappParser';

const EMOJI_REGEX = /(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]|\p{Emoji_Presentation}|\p{Extended_Pictographic})(?:\uFE0F|\p{Emoji_Modifier}|(?:\u200D(?:\p{Emoji_Presentation}|\p{Extended_Pictographic})\uFE0F?))*/gu;
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function parseTelegramJson(jsonString: string): {
  messages: NormalizedMessage[];
  friendName: string;
  myName: string;
} {
  try {
    const data = JSON.parse(jsonString);
    const rawList = Array.isArray(data) ? data : data.messages || [];

    let friendName = data.name || 'Friend';
    let myName = 'You';

    const senderCounts: Record<string, number> = {};
    for (const msg of rawList) {
      if (msg.from) {
        senderCounts[msg.from] = (senderCounts[msg.from] || 0) + 1;
      }
    }

    const senders = Object.keys(senderCounts);
    if (senders.length >= 2) {
      if (senders.includes(friendName)) {
        myName = senders.find(s => s !== friendName) || 'You';
      } else {
        friendName = senders[0];
        myName = senders[1];
      }
    }

    const messages: NormalizedMessage[] = [];

    rawList.forEach((msg: any, idx: number) => {
      const timestamp = msg.date_unixtime ? msg.date_unixtime * 1000 : (msg.date ? new Date(msg.date).getTime() : 0);
      if (!timestamp || timestamp > Date.now()) return;

      const dt = new Date(timestamp);
      const sender = msg.from || 'Unknown';
      const isMe = sender.toLowerCase() === myName.toLowerCase() || sender.toLowerCase() === 'you';

      let text = '';
      if (typeof msg.text === 'string') {
        text = msg.text;
      } else if (Array.isArray(msg.text)) {
        text = msg.text.map((t: any) => (typeof t === 'string' ? t : t.text || '')).join('');
      }

      let type: MessageType = 'text';
      let isMedia = false;
      let isDeleted = false;
      const isSystem = msg.type === 'service';

      if (msg.photo) {
        type = 'image';
        isMedia = true;
      } else if (msg.media_type === 'video_file' || msg.file_name?.match(/\.(mp4|mov|avi)$/i)) {
        type = 'video';
        isMedia = true;
      } else if (msg.media_type === 'voice_message' || msg.media_type === 'audio_file') {
        type = 'audio';
        isMedia = true;
      } else if (msg.media_type === 'sticker') {
        type = 'sticker';
        isMedia = true;
      } else if (msg.file) {
        type = 'document';
        isMedia = true;
      }

      if (!isMedia && isOmittedMessage(text)) {
        return;
      }

      const emojis = text.match(EMOJI_REGEX) || [];
      const wordCount = text.split(/\s+/).filter(w => w.length > 0).length;

      const pad = (n: number) => n.toString().padStart(2, '0');
      const dateFormatted = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
      const monthKey = `${MONTH_NAMES[dt.getMonth()]} ${dt.getFullYear()}`;

      messages.push({
        id: `tg-${msg.id || idx}-${timestamp}`,
        sender,
        isMe,
        timestamp,
        date: dateFormatted,
        year: dt.getFullYear(),
        month: monthKey,
        monthIndex: dt.getMonth(),
        dayOfWeek: dt.getDay(),
        hour: dt.getHours(),
        text,
        type,
        isMedia,
        isDeleted,
        isSystemMessage: isSystem,
        emojis: Array.from(emojis),
        wordCount,
      });
    });

    return { messages, friendName, myName };
  } catch (err) {
    return { messages: [], friendName: 'Friend', myName: 'You' };
  }
}