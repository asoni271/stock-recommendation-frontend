import { Link } from 'react-router-dom';
import { ArrowUpRight, BookmarkPlus, Search } from 'lucide-react';
import type { EnrichedRecommendedStock } from '@/features/recommendations/types/recommendation.types';
import { computeScoreBarPercent } from '@/features/recommendations/utils/recommendationHelpers';
import type { StockResponse } from '@/features/stocks/types/stock.types';
import { Badge } from '@/shared/components/Badge';
import { formatMarketCap } from '@/shared/utils/formatters';

interface RecommendationCardProps {
  item: EnrichedRecommendedStock;
  maxScore: number;
  onAddToWatchlist: (stock: StockResponse) => void;
}

export function RecommendationCard({
  item,
  maxScore,
  onAddToWatchlist,
}: RecommendationCardProps) {
  const numericScore = Number(item.score);
  const formattedScore = Number.isFinite(numericScore)
    ? numericScore.toFixed(4)
    : String(item.score);
  const barPercent = computeScoreBarPercent(numericScore, maxScore);
  const stock = item.stock;

  const detailHref = stock
    ? `/stocks/${stock.id}`
    : `/stocks?q=${encodeURIComponent(item.stock_symbol)}`;

  return (
    <article className="rec-card">
      <div className="rec-card__left">
        <div className="rec-rank mono" aria-label={`Rank ${item.rank}`}>
          #{item.rank}
        </div>
        <div className="rec-card__info">
          <div className="rec-card__title-row">
            <Link to={detailHref} className="symbol-link mono rec-card__symbol">
              {item.stock_symbol}
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
            {stock?.exchange ? (
              <Badge tone="neutral">{stock.exchange.code}</Badge>
            ) : null}
            {stock?.marketCapCategory ? (
              <Badge tone="info">{stock.marketCapCategory}</Badge>
            ) : null}
            {stock?.sector ? (
              <Badge tone="primary">{stock.sector.name}</Badge>
            ) : null}
          </div>

          <div className="rec-card__subtitle">
            {stock ? (
              <>
                <span className="font-medium">{stock.companyName}</span>
                {stock.marketCap ? (
                  <span className="text-muted mono">
                    {' '}
                    • Cap {formatMarketCap(stock.marketCap, stock.exchange?.code)}
                  </span>
                ) : null}
              </>
            ) : (
              <span className="text-muted">
                Symbol recommended by ML engine — click to inspect in screener
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="rec-card__right">
        <div className="rec-score">
          <div className="rec-score__header">
            <span className="text-xs text-muted">Match Score</span>
            <span className="mono rec-score__value">{formattedScore}</span>
          </div>
          <div
            className="rec-score__track"
            role="progressbar"
            aria-valuenow={barPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Recommendation score ${formattedScore}`}
          >
            <div
              className="rec-score__fill"
              style={{ width: `${barPercent}%` }}
            />
          </div>
        </div>

        <div className="rec-card__actions">
          {stock ? (
            <>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => onAddToWatchlist(stock)}
              >
                <BookmarkPlus size={14} aria-hidden="true" />
                Watch
              </button>
              <Link to={`/stocks/${stock.id}`} className="btn btn--primary btn--sm">
                Details
              </Link>
            </>
          ) : (
            <Link
              to={`/stocks?q=${encodeURIComponent(item.stock_symbol)}`}
              className="btn btn--secondary btn--sm"
            >
              <Search size={14} aria-hidden="true" />
              Find Stock
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
