export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: string;
  model?: string;
}

export interface ChatSendRequest {
  message: string;
  conversationId?: string | null;
}

export interface ChatSendResponse {
  conversationId: string;
  reply: string;
  model: string;
  timestamp: string;
}

export interface ChatHistoryMessage {
  role: ChatRole;
  content: string;
}

export interface ChatHistoryResponse {
  conversationId: string;
  messages: ChatHistoryMessage[];
}

export const CHAT_STARTER_PROMPTS = [
  'Summarize my watchlists and tracked stocks',
  'What are my top personalized stock recommendations?',
  'Show me details and quote for TCS',
  'Search for banking sector stocks in the catalog',
] as const;
