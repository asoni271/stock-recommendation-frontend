import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Info, RefreshCw, Sparkles } from 'lucide-react';
import { getErrorMessage } from '@/core/api/types';
import { useAuth } from '@/core/auth/useAuth';
import { RecommendationCard } from '@/features/recommendations/components/RecommendationCard';
import { useEnrichedRecommendations } from '@/features/recommendations/hooks/useRecommendations';
import { DEFAULT_TOP_N } from '@/features/recommendations/utils/recommendationHelpers';
import { AddToWatchlistModal } from '@/features/stocks/components/AddToWatchlistModal';
import type { StockResponse } from '@/features/stocks/types/stock.types';
import { Badge } from '@/shared/components/Badge';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/shared/components/DataState';

const TOP_N_OPTIONS = [5, 10, 15, 25, 50] as const;

export function RecommendationsPage() {
  const { username } = useAuth();
  const [topN, setTopN] = useState<number>(DEFAULT_TOP_N);
  const [watchlistTarget, setWatchlistTarget] = useState<StockResponse | null>(
    null,
  );

  const { query, userId, items, isEnriching } =
    useEnrichedRecommendations(topN);

  const maxScore = useMemo(() => {
    return items.reduce((max, item) => {
      const score = Number(item.score);
      return Number.isFinite(score) && score > max ? score : max;
    }, 0);
  }, [items]);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <div className="stock-hero-title__badges">
            <h1 className="page-title">Personalized Recommendations</h1>
            <Badge tone="primary">
              <Sparkles size={12} aria-hidden="true" />
              ML Ranked
            </Badge>
          </div>
          <p className="page-subtitle">
            Tailored equity picks for <strong>{username ?? 'you'}</strong> based on
            recent stock views, comparisons, and watchlist additions.
          </p>
        </div>

        <div className="page-header__actions">
          <label htmlFor="recommendations-top-n" className="text-sm text-muted">
            Top results
          </label>
          <select
            id="recommendations-top-n"
            className="input input--sm"
            value={topN}
            onChange={(e) => setTopN(Number(e.target.value))}
          >
            {TOP_N_OPTIONS.map((count) => (
              <option key={count} value={count}>
                Top {count}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => void query.refetch()}
            disabled={query.isFetching}
          >
            <RefreshCw
              size={14}
              className={query.isFetching ? 'spin-icon' : undefined}
              aria-hidden="true"
            />
            {query.isFetching ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      <div className="alert alert--info" role="note">
        <Info size={16} aria-hidden="true" />
        <div>
          <strong>Signal inputs:</strong> Recommendations are computed from your
          authenticated <code>STOCK_VIEWED</code>, <code>STOCK_COMPARED</code>, and{' '}
          <code>WATCHLIST_ADDED</code> events via{' '}
          <code>GET /api/v1/recommendations?topN={topN}</code>.
        </div>
      </div>

      <section className="card">
        <div className="card__header">
          <div className="watchlist-detail-header__title-row">
            <h2 className="card__title">
              Recommended Equities ({items.length})
            </h2>
            {isEnriching ? (
              <Badge tone="neutral">Syncing stock metadata...</Badge>
            ) : null}
          </div>
          {userId ? (
            <span className="text-xs mono text-muted">
              user_id: {userId.slice(0, 8)}...
            </span>
          ) : null}
        </div>

        {query.isLoading ? (
          <LoadingSkeleton rows={5} label="Generating recommendations" />
        ) : query.isError ? (
          <ErrorState
            title="Unable to fetch recommendations"
            message={getErrorMessage(
              query.error,
              'Failed to generate personalized stock recommendations.',
            )}
            onRetry={() => void query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Compass size={30} />}
            title="No recommendations available yet"
            description="View a few stocks or add symbols to a watchlist so our ML model has enough activity signals to personalize your picks."
            action={
              <div className="row-actions">
                <Link to="/stocks" className="btn btn--primary">
                  Browse Stocks
                </Link>
                <Link to="/watchlists" className="btn btn--secondary">
                  Open Watchlists
                </Link>
              </div>
            }
          />
        ) : (
          <div className="rec-list">
            {items.map((item) => (
              <RecommendationCard
                key={`${item.rank}-${item.stock_symbol}`}
                item={item}
                maxScore={maxScore}
                onAddToWatchlist={setWatchlistTarget}
              />
            ))}
          </div>
        )}
      </section>

      <AddToWatchlistModal
        stock={watchlistTarget}
        onClose={() => setWatchlistTarget(null)}
      />
    </div>
  );
}
