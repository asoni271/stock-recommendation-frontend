import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { getErrorMessage } from '@/core/api/types';
import { authStorage } from '@/core/auth/authStorage';
import { useAuth } from '@/core/auth/useAuth';
import { chatApi } from '@/features/chat/api/chatApi';
import {
  ChatContext,
  type ChatContextValue,
} from '@/features/chat/context/ChatContext';
import type { ChatMessage } from '@/features/chat/types/chat.types';
import { generateUuid } from '@/shared/utils/uuid';

export function ChatProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [isWidgetOpen, setIsWidgetOpen] = useState(false);

  const conversationIdRef = useRef<string | null>(null);
  const isSendingRef = useRef(false);

  useEffect(() => {
    conversationIdRef.current = conversationId;
  }, [conversationId]);

  useEffect(() => {
    isSendingRef.current = isSending;
  }, [isSending]);

  useEffect(() => {
    return authStorage.subscribe((nextSession) => {
      if (!nextSession) {
        conversationIdRef.current = null;
        setConversationId(null);
        setMessages([]);
        setError(null);
        setLastFailedPrompt(null);
        setIsWidgetOpen(false);
      }
    });
  }, []);

  const toggleWidget = useCallback(() => {
    setIsWidgetOpen((prev) => !prev);
  }, []);

  const sendMessage = useCallback(
    async (rawText: string): Promise<boolean> => {
      const trimmed = rawText.trim();
      if (!trimmed || isSendingRef.current || !isAuthenticated) {
        return false;
      }

      const activeConversationId = conversationIdRef.current ?? generateUuid();
      if (!conversationIdRef.current) {
        conversationIdRef.current = activeConversationId;
        setConversationId(activeConversationId);
      }

      const userMessage: ChatMessage = {
        id: generateUuid(),
        role: 'user',
        content: trimmed,
        timestamp: new Date().toISOString(),
      };

      setError(null);
      setLastFailedPrompt(null);
      setMessages((prev) => [...prev, userMessage]);
      setIsSending(true);
      isSendingRef.current = true;

      try {
        const response = await chatApi.sendMessage({
          message: trimmed,
          conversationId: activeConversationId,
        });

        conversationIdRef.current = response.conversationId;
        setConversationId(response.conversationId);

        const assistantMessage: ChatMessage = {
          id: generateUuid(),
          role: 'assistant',
          content: response.reply,
          timestamp: response.timestamp,
          model: response.model,
        };
        setMessages((prev) => [...prev, assistantMessage]);
        return true;
      } catch (err) {
        const message = getErrorMessage(
          err,
          'Unable to reach the Gemini AI assistant. Please try again.',
        );
        setError(message);
        setLastFailedPrompt(trimmed);
        return false;
      } finally {
        isSendingRef.current = false;
        setIsSending(false);
      }
    },
    [isAuthenticated],
  );

  const retryLastMessage = useCallback(async (): Promise<boolean> => {
    if (!lastFailedPrompt || isSendingRef.current) {
      return false;
    }
    const promptToRetry = lastFailedPrompt;
    setMessages((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.role === 'user' && last.content === promptToRetry) {
        return prev.slice(0, -1);
      }
      return prev;
    });
    return sendMessage(promptToRetry);
  }, [lastFailedPrompt, sendMessage]);

  const clearConversation = useCallback(async (): Promise<void> => {
    const currentId = conversationIdRef.current;
    conversationIdRef.current = null;
    setConversationId(null);
    setMessages([]);
    setError(null);
    setLastFailedPrompt(null);

    if (currentId && isAuthenticated) {
      try {
        await chatApi.clearConversation(currentId);
      } catch {
        // Local state is already reset; ignore stale/missing server conversation errors
      }
    }
  }, [isAuthenticated]);

  const value = useMemo<ChatContextValue>(
    () => ({
      conversationId,
      messages,
      isSending,
      error,
      lastFailedPrompt,
      isWidgetOpen,
      setWidgetOpen: setIsWidgetOpen,
      toggleWidget,
      sendMessage,
      retryLastMessage,
      clearConversation,
    }),
    [
      conversationId,
      messages,
      isSending,
      error,
      lastFailedPrompt,
      isWidgetOpen,
      toggleWidget,
      sendMessage,
      retryLastMessage,
      clearConversation,
    ],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}
