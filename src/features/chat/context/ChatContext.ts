import { createContext } from 'react';
import type { ChatMessage } from '@/features/chat/types/chat.types';

export interface ChatContextValue {
  conversationId: string | null;
  messages: ChatMessage[];
  isSending: boolean;
  error: string | null;
  lastFailedPrompt: string | null;
  isWidgetOpen: boolean;
  setWidgetOpen: (open: boolean) => void;
  toggleWidget: () => void;
  sendMessage: (text: string) => Promise<boolean>;
  retryLastMessage: () => Promise<boolean>;
  clearConversation: () => Promise<void>;
}

export const ChatContext = createContext<ChatContextValue | undefined>(undefined);
