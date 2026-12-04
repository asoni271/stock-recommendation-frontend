import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  CheckCircle2,
  Copy,
  Info,
  RefreshCw,
  Send,
  Trash2,
} from 'lucide-react';
import { useToast } from '@/app/providers/useToast';
import { getErrorMessage } from '@/core/api/types';
import {
  activitySessionLedger,
  useActivityLedger,
  useActivityTracker,
} from '@/features/activity/hooks/useActivityTracker';
import {
  ACTIVITY_TYPES,
  type ActivityTypeCode,
} from '@/features/activity/types/activity.types';
import { Badge } from '@/shared/components/Badge';
import { EmptyState } from '@/shared/components/DataState';
import { formatDateTime } from '@/shared/utils/formatters';
import { generateUuid, isValidUuid } from '@/shared/utils/uuid';

export function ActivityPage() {
  const entries = useActivityLedger();
  const { track } = useActivityTracker();
  const { showToast } = useToast();

  const [activityType, setActivityType] = useState<ActivityTypeCode>('STOCK_VIEWED');
  const [stockId, setStockId] = useState('');
  const [eventId, setEventId] = useState(() => generateUuid());
  const [sourceTag, setSourceTag] = useState('ACTIVITY_CONSOLE');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const requiresStockId = activityType !== 'STOCK_SEARCHED';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmedStockId = stockId.trim();
    const trimmedEventId = eventId.trim();

    if (requiresStockId && !trimmedStockId) {
      setFormError(`stockId is required when recording ${activityType}.`);
      return;
    }
    if (trimmedStockId && !isValidUuid(trimmedStockId)) {
      setFormError('stockId must be a valid UUID.');
      return;
    }
    if (trimmedEventId && !isValidUuid(trimmedEventId)) {
      setFormError('eventId must be a valid UUID.');
      return;
    }

    const metadata: Record<string, unknown> = {};
    if (sourceTag.trim()) metadata.source = sourceTag.trim();
    if (searchTerm.trim()) metadata.query = searchTerm.trim();

    setIsSubmitting(true);
    try {
      const result = await track({
        eventId: trimmedEventId || undefined,
        stockId: trimmedStockId || null,
        activityType,
        metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
      });

      if (result) {
        showToast({
          variant: result.idempotentReplay ? 'info' : 'success',
          title: result.idempotentReplay
            ? 'Idempotent Replay (200 OK)'
            : 'Activity Recorded (201 Created)',
          description: `${result.activity.activityType} • eventId ${result.activity.eventId.slice(0, 8)}...`,
        });
      }
    } catch (error) {
      setFormError(getErrorMessage(error, 'Failed to record user activity.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">User Activity Telemetry</h1>
          <p className="page-subtitle">
            Tracks authenticated stock searches, stock views, and watchlist events via{' '}
            <code>POST /api/v1/activities</code>.
          </p>
        </div>
        {entries.length > 0 ? (
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => activitySessionLedger.clear()}
          >
            <Trash2 size={15} aria-hidden="true" />
            Clear Session Ledger
          </button>
        ) : null}
      </div>

      <div className="alert alert--info" role="note">
        <Info size={16} aria-hidden="true" />
        <div>
          <strong>Session-scoped ledger:</strong> The backend currently exposes{' '}
          <code>POST /api/v1/activities</code> for event ingestion (no{' '}
          <code>GET /api/v1/activities</code> history endpoint yet). Events recorded
          during this browser session appear below in real time.
        </div>
      </div>

      <div className="split-grid">
        <section className="card" aria-labelledby="record-activity-heading">
          <div className="card__header">
            <h2 id="record-activity-heading" className="card__title">
              Record Activity Event
            </h2>
            <Badge tone="info">Idempotent</Badge>
          </div>

          {formError ? (
            <div className="alert alert--error" role="alert">
              <span>{formError}</span>
            </div>
          ) : null}

          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="activity-type" className="field__label">
                Activity Type
              </label>
              <select
                id="activity-type"
                className="input"
                value={activityType}
                onChange={(e) => setActivityType(e.target.value as ActivityTypeCode)}
              >
                {ACTIVITY_TYPES.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="activity-stock-id" className="field__label">
                Stock UUID {requiresStockId ? '(Required)' : '(Optional for STOCK_SEARCHED)'}
              </label>
              <input
                id="activity-stock-id"
                type="text"
                className="input input--mono"
                placeholder="e.g. 11111111-1111-1111-1111-111111111111"
                value={stockId}
                onChange={(e) => setStockId(e.target.value)}
              />
              <span className="field__hint">
                Tip: Opening any stock from the <Link to="/stocks">Stocks</Link> page
                automatically records <code>STOCK_VIEWED</code>.
              </span>
            </div>

            <div className="field">
              <div className="field__label-row">
                <label htmlFor="activity-event-id" className="field__label">
                  Event ID (Idempotency UUID)
                </label>
                <button
                  type="button"
                  className="btn btn--link btn--xs"
                  onClick={() => setEventId(generateUuid())}
                >
                  <RefreshCw size={12} aria-hidden="true" />
                  New UUID
                </button>
              </div>
              <input
                id="activity-event-id"
                type="text"
                className="input input--mono"
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
              />
              <span className="field__hint">
                Resubmitting the same <code>eventId</code> triggers an idempotent{' '}
                <code>200 OK</code> replay from the server.
              </span>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="activity-source" className="field__label">
                  Metadata: Source
                </label>
                <input
                  id="activity-source"
                  type="text"
                  className="input"
                  value={sourceTag}
                  onChange={(e) => setSourceTag(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="activity-query" className="field__label">
                  Metadata: Search Query
                </label>
                <input
                  id="activity-query"
                  type="text"
                  className="input"
                  placeholder="Optional search keyword"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn--primary"
              disabled={isSubmitting}
            >
              <Send size={15} aria-hidden="true" />
              {isSubmitting ? 'Dispatching...' : 'Send Activity Event'}
            </button>
          </form>
        </section>

        <section className="card" aria-labelledby="session-events-heading">
          <div className="card__header">
            <h2 id="session-events-heading" className="card__title">
              Session Event Stream ({entries.length})
            </h2>
            <Activity size={18} className="text-muted" aria-hidden="true" />
          </div>

          {entries.length === 0 ? (
            <EmptyState
              title="No activity recorded yet"
              description="Browse stocks, search symbols, or dispatch a manual event to inspect server responses here."
              action={
                <Link to="/stocks" className="btn btn--secondary">
                  Explore Stocks
                </Link>
              }
            />
          ) : (
            <div className="activity-list">
              {entries.map((entry, idx) => (
                <article
                  key={`${entry.activity.id}-${idx}`}
                  className="activity-item"
                >
                  <div className="activity-item__top">
                    <div className="activity-item__badges">
                      <Badge tone="primary">{entry.activity.activityType}</Badge>
                      {entry.idempotentReplay ? (
                        <Badge tone="warning">200 Replay</Badge>
                      ) : (
                        <Badge tone="success">
                          <CheckCircle2 size={12} aria-hidden="true" />
                          {entry.httpStatus} Created
                        </Badge>
                      )}
                      {entry.activity.stockSymbol ? (
                        <Badge tone="neutral">{entry.activity.stockSymbol}</Badge>
                      ) : null}
                    </div>
                    {entry.activity.weight !== undefined ? (
                      <span className="mono text-xs text-muted">
                        weight: {entry.activity.weight}
                      </span>
                    ) : null}
                  </div>

                  <div className="activity-item__meta">
                    <span>Occurred: {formatDateTime(entry.activity.occurredAt)}</span>
                    <button
                      type="button"
                      className="btn btn--link btn--xs mono"
                      title="Copy eventId to test idempotency"
                      onClick={() => {
                        setEventId(entry.activity.eventId);
                        if (entry.activity.stockId) {
                          setStockId(entry.activity.stockId);
                        }
                      }}
                    >
                      <Copy size={12} aria-hidden="true" />
                      eventId: {entry.activity.eventId.slice(0, 8)}...
                    </button>
                  </div>

                  {entry.activity.metadata &&
                  Object.keys(entry.activity.metadata).length > 0 ? (
                    <pre className="code-snippet">
                      {JSON.stringify(entry.activity.metadata, null, 2)}
                    </pre>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
