import { NormalizedMessage } from '../types/chat';
import { parseWhatsAppText } from './whatsappParser';
import { parseTelegramJson } from './telegramParser';

export function parseGenericChat(
  rawContent: string,
  fileName: string = ''
): {
  messages: NormalizedMessage[];
  friendName: string;
  myName: string;
} {
  const trimmed = rawContent.trim();

  // If JSON
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed.messages || Array.isArray(parsed)) {
        return parseTelegramJson(trimmed);
      }
    } catch {
      // Fall through to text parser
    }
  }

  // Otherwise assume WhatsApp or generic text export
  return parseWhatsAppText(rawContent, fileName);
}