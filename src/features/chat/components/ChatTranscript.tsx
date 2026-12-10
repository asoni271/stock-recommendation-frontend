import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  Copy,
  RefreshCw,
  Sparkles,
  User,
} from 'lucide-react';
import { ChatMessageContent } from '@/features/chat/components/ChatMessageContent';
import {
  CHAT_STARTER_PROMPTS,
  type ChatMessage,
} from '@/features/chat/types/chat.types';

interface ChatTranscriptProps {
  messages: ChatMessage[];
  isSending: boolean;
  error: string | null;
  canRetry: boolean;
  onRetry: () => void;
  onSelectPrompt: (prompt: string) => void;
  compact?: boolean;
}

export function ChatTranscript({
  messages,
  isSending,
  error,
  canRetry,
  onRetry,
  onSelectPrompt,
  compact = false,
}: ChatTranscriptProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isSending, error]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <div
      className={`chat-transcript ${compact ? 'chat-transcript--compact' : ''}`}
      role="log"
      aria-live="polite"
      aria-label="EquiPulse AI conversation"
    >
      {messages.length === 0 ? (
        <div className="chat-welcome">
          <div className="chat-welcome__icon">
            <Sparkles size={20} aria-hidden="true" />
          </div>
          <h3 className="chat-welcome__title">Ask EquiPulse AI</h3>
          <p className="chat-welcome__desc">
            Powered by <strong>Gemini 3.8 Flash</strong> with live access to
            EquiPulse stocks, quotes, your watchlists, and ML recommendations.
          </p>
          <div className="chat-starter-grid">
            {CHAT_STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="chat-starter-chip"
                onClick={() => onSelectPrompt(prompt)}
                disabled={isSending}
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="chat-messages">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <article
                key={msg.id}
                className={`chat-msg ${isUser ? 'chat-msg--user' : 'chat-msg--assistant'}`}
              >
                <div className="chat-msg__avatar" aria-hidden="true">
                  {isUser ? <User size={14} /> : <Bot size={14} />}
                </div>
                <div className="chat-msg__body">
                  <div className="chat-msg__meta">
                    <span className="chat-msg__author">
                      {isUser ? 'You' : 'EquiPulse AI'}
                    </span>
                    {!isUser && msg.model ? (
                      <span className="chat-msg__model mono">{msg.model}</span>
                    ) : null}
                  </div>
                  <div className="chat-msg__bubble">
                    {isUser ? (
                      <p className="chat-msg__p">{msg.content}</p>
                    ) : (
                      <ChatMessageContent content={msg.content} />
                    )}
                  </div>
                  {!isUser ? (
                    <div className="chat-msg__actions">
                      <button
                        type="button"
                        className="chat-msg__copy-btn"
                        onClick={() => void handleCopy(msg.id, msg.content)}
                        aria-label="Copy response"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check size={12} aria-hidden="true" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy size={12} aria-hidden="true" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}

          {isSending ? (
            <div className="chat-msg chat-msg--assistant">
              <div className="chat-msg__avatar" aria-hidden="true">
                <Bot size={14} />
              </div>
              <div className="chat-msg__body">
                <div className="chat-msg__meta">
                  <span className="chat-msg__author">EquiPulse AI</span>
                </div>
                <div className="chat-msg__bubble chat-typing" aria-label="Generating response">
                  <span className="chat-typing__dot" />
                  <span className="chat-typing__dot" />
                  <span className="chat-typing__dot" />
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {error ? (
        <div className="alert alert--error chat-error-banner" role="alert">
          <AlertTriangle size={16} aria-hidden="true" />
          <div className="chat-error-banner__content">
            <span>{error}</span>
            {canRetry ? (
              <button
                type="button"
                className="btn btn--secondary btn--xs"
                onClick={onRetry}
                disabled={isSending}
              >
                <RefreshCw size={12} aria-hidden="true" />
                Retry
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <div ref={bottomRef} />
    </div>
  );
}
