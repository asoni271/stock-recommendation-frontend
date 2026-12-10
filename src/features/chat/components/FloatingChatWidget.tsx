import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bot,
  LogIn,
  Maximize2,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '@/core/auth/useAuth';
import { ChatTranscript } from '@/features/chat/components/ChatTranscript';
import { useChat } from '@/features/chat/hooks/useChat';

export function FloatingChatWidget() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const {
    messages,
    isSending,
    error,
    lastFailedPrompt,
    isWidgetOpen,
    setWidgetOpen,
    toggleWidget,
    sendMessage,
    retryLastMessage,
    clearConversation,
  } = useChat();

  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const isOnChatPage = location.pathname === '/chat';

  useEffect(() => {
    if (isWidgetOpen && isAuthenticated) {
      inputRef.current?.focus();
    }
  }, [isWidgetOpen, isAuthenticated]);

  useEffect(() => {
    if (!isWidgetOpen) return;
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setWidgetOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isWidgetOpen, setWidgetOpen]);

  if (isOnChatPage) {
    return null;
  }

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
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void handleSend();
    }
  };

  const handleExpandToPage = () => {
    setWidgetOpen(false);
    navigate('/chat');
  };

  return (
    <div className="chat-widget-root">
      {isWidgetOpen ? (
        <section
          className="chat-widget-panel"
          aria-label="EquiPulse AI Assistant"
        >
          <header className="chat-widget-panel__header">
            <div className="chat-widget-panel__title-group">
              <span className="chat-widget-badge-icon" aria-hidden="true">
                <Bot size={16} />
              </span>
              <div>
                <div className="chat-widget-panel__title">EquiPulse AI</div>
                <div className="chat-widget-panel__subtitle">
                  Gemini 3.8 Flash
                </div>
              </div>
            </div>

            <div className="chat-widget-panel__controls">
              {isAuthenticated && messages.length > 0 ? (
                <button
                  type="button"
                  className="btn btn--ghost btn--icon btn--xs"
                  title="Clear conversation"
                  aria-label="Clear conversation"
                  onClick={() => void clearConversation()}
                  disabled={isSending}
                >
                  <Trash2 size={14} />
                </button>
              ) : null}
              {isAuthenticated ? (
                <button
                  type="button"
                  className="btn btn--ghost btn--icon btn--xs"
                  title="Open full chat page"
                  aria-label="Open full chat page"
                  onClick={handleExpandToPage}
                >
                  <Maximize2 size={14} />
                </button>
              ) : null}
              <button
                type="button"
                className="btn btn--ghost btn--icon btn--xs"
                title="Close assistant"
                aria-label="Close assistant"
                onClick={() => setWidgetOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
          </header>

          {!isAuthenticated ? (
            <div className="chat-widget-guest">
              <div className="chat-welcome__icon">
                <Sparkles size={20} aria-hidden="true" />
              </div>
              <h3 className="chat-welcome__title">Sign in to use EquiPulse AI</h3>
              <p className="chat-welcome__desc">
                Chat with Gemini 3.8 Flash about stock quotes, your watchlists,
                and personalized recommendations.
              </p>
              <Link
                to="/login"
                className="btn btn--primary"
                onClick={() => setWidgetOpen(false)}
              >
                <LogIn size={15} aria-hidden="true" />
                Sign In to Continue
              </Link>
            </div>
          ) : (
            <>
              <ChatTranscript
                messages={messages}
                isSending={isSending}
                error={error}
                canRetry={Boolean(lastFailedPrompt)}
                onRetry={() => void retryLastMessage()}
                onSelectPrompt={(prompt) => void handleSend(prompt)}
                compact
              />

              <form
                className="chat-composer chat-composer--compact"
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
                  placeholder="Ask about stocks, watchlists, or picks..."
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isSending}
                  aria-label="Message EquiPulse AI"
                />
                <button
                  type="submit"
                  className="btn btn--primary btn--sm chat-composer__send"
                  disabled={isSending || !draft.trim()}
                  aria-label="Send message"
                >
                  <Send size={14} aria-hidden="true" />
                </button>
              </form>
            </>
          )}
        </section>
      ) : null}

      <button
        type="button"
        className={`chat-fab ${isWidgetOpen ? 'is-open' : ''}`}
        onClick={toggleWidget}
        aria-label={isWidgetOpen ? 'Close AI assistant' : 'Open EquiPulse AI assistant'}
        aria-expanded={isWidgetOpen}
      >
        {isWidgetOpen ? (
          <X size={20} aria-hidden="true" />
        ) : (
          <>
            <Sparkles size={18} aria-hidden="true" />
            <span className="chat-fab__label">Ask AI</span>
          </>
        )}
      </button>
    </div>
  );
}
