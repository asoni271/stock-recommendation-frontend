import { type ReactNode } from 'react';
import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';

interface LoadingSkeletonProps {
  rows?: number;
  label?: string;
}

export function LoadingSkeleton({
  rows = 5,
  label = 'Loading data...',
}: LoadingSkeletonProps) {
  return (
    <div className="skeleton-stack" role="status" aria-label={label}>
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="skeleton-row" />
      ))}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Unable to load data',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="state-card state-card--error" role="alert">
      <AlertTriangle size={28} className="state-card__icon" aria-hidden="true" />
      <h2 className="state-card__title">{title}</h2>
      <p className="state-card__message">{message}</p>
      {onRetry ? (
        <button type="button" className="btn btn--secondary" onClick={onRetry}>
          <RefreshCw size={15} aria-hidden="true" />
          Retry
        </button>
      ) : null}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div className="state-card">
      <div className="state-card__icon" aria-hidden="true">
        {icon ?? <Inbox size={28} />}
      </div>
      <h2 className="state-card__title">{title}</h2>
      <p className="state-card__message">{description}</p>
      {action ? <div className="state-card__action">{action}</div> : null}
    </div>
  );
}
