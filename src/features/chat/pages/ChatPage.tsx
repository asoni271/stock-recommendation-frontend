import { useRef, useState, type KeyboardEvent } from 'react';
import {
  Bookmark,
  Bot,
  LineChart,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/core/auth/useAuth';
import { ChatTranscript } from '@/features/chat/components/ChatTranscript';
import { useChat } from '@/features/chat/hooks/useChat';
import { CHAT_STARTER_PROMPTS } from '@/features/chat/types/chat.types';
import { Badge } from '@/shared/components/Badge';

export function ChatPage() {
  const { username } = useAuth();
  const {
    conversationId,
    messages,
    isSending,
    error,
    lastFailedPrompt,
    sendMessage,
    retryLastMessage,
    clearConversation,
  } = useChat();

  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const handleSend = async (promptText?: string) => {
    const textToSend = (promptText ?? draft).trim();
    if (!textToSend || isSending) return;
    if (!promptText) {
      setDraft('');
    }
    const ok = await sendMessage(textToSend);
    if (!ok && !promptText) {
      setDraft(textToSend);
    }
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void handleSend();
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <div className="stock-hero-title__badges">
            <h1 className="page-title">EquiPulse AI Assistant</h1>
            <Badge tone="primary">
              <Sparkles size={12} aria-hidden="true" />
              Gemini 3.8 Flash
            </Badge>
          </div>
          <p className="page-subtitle">
            Conversational research assistant for{' '}
            <strong>{username ?? 'you'}</strong> with live access to stocks,
            quotes, watchlists, and ML recommendations.
          </p>
        </div>

        <div className="page-header__actions">
          {conversationId ? (
            <span className="text-xs mono text-muted">
              session: {conversationId.slice(0, 8)}...
            </span>
          ) : null}
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => void clearConversation()}
            disabled={isSending || (messages.length === 0 && !conversationId)}
          >
            <Trash2 size={14} aria-hidden="true" />
            New Chat
          </button>
        </div>
      </div>

      <div className="chat-page-grid">
        <aside className="chat-sidebar">
          <section className="card card--compact">
            <h2 className="card__title">Connected Live Tools</h2>
            <p className="text-xs text-muted chat-sidebar__lead">
              Gemini 3.8 Flash calls these EquiPulse services in real time:
            </p>
            <ul className="chat-capabilities">
              <li>
                <LineChart size={15} aria-hidden="true" />
                <div>
                  <strong>Catalog &amp; Quotes</strong>
                  <span>Search symbols and inspect latest prices &amp; volume</span>
                </div>
              </li>
              <li>
                <Bookmark size={15} aria-hidden="true" />
                <div>
                  <strong>Your Watchlists</strong>
                  <span>Review tracked equities and personal notes</span>
                </div>
              </li>
              <li>
                <Sparkles size={15} aria-hidden="true" />
                <div>
                  <strong>ML Recommendations</strong>
                  <span>Fetch ranked picks from your activity signals</span>
                </div>
              </li>
            </ul>
          </section>

          <section className="card card--compact">
            <h2 className="card__title">Quick Prompts</h2>
            <div className="chat-quick-prompts">
              {CHAT_STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="chat-starter-chip"
                  onClick={() => void handleSend(prompt)}
                  disabled={isSending}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </section>
        </aside>

        <section className="card chat-workspace">
          <div className="card__header chat-workspace__header">
            <div className="watchlist-detail-header__title-row">
              <Bot size={18} aria-hidden="true" />
              <h2 className="card__title">Conversation</h2>
            </div>
            <Badge tone="info">Spring AI Tool Calling</Badge>
          </div>

          <ChatTranscript
            messages={messages}
            isSending={isSending}
            error={error}
            canRetry={Boolean(lastFailedPrompt)}
            onRetry={() => void retryLastMessage()}
            onSelectPrompt={(prompt) => void handleSend(prompt)}
          />

          <form
            className="chat-composer"
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
          >
            <textarea
              ref={inputRef}
              className="input chat-composer__input"
              rows={2}
              maxLength={2000}
              placeholder="Ask about any stock, compare sectors, inspect your watchlists, or explore recommendations... (Enter to send, Shift+Enter for new line)"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isSending}
              aria-label="Message EquiPulse AI"
            />
            <div className="chat-composer__footer">
              <span className="text-xs text-muted">
                Informational insights only — not licensed financial advice.
              </span>
              <button
                type="submit"
                className="btn btn--primary btn--sm"
                disabled={isSending || !draft.trim()}
              >
                <Send size={14} aria-hidden="true" />
                {isSending ? 'Thinking...' : 'Send'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
