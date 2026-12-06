import { parseGenericChat } from './genericParser';
import { calculateAllStats } from '../analytics';
import { ParsedChatResult } from '../types/chat';

export function parseChat(rawContent: string, fileName: string): ParsedChatResult {
  const { messages, friendName, myName } = parseGenericChat(rawContent, fileName);
  const stats = calculateAllStats(messages, friendName, myName);
  
  const id = `chat-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  return {
    id,
    fileName,
    friendName,
    myName,
    messages,
    stats,
  };
}

export * from './whatsappParser';
export * from './telegramParser';
export * from './genericParser';