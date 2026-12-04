import { TrendingDown, TrendingUp } from 'lucide-react';
import type { StockQuoteDto } from '@/features/stocks/types/stock.types';
import {
  formatDateTime,
  formatPrice,
  formatSignedPercent,
  formatVolume,
} from '@/shared/utils/formatters';

interface StockQuoteCardProps {
  quote?: StockQuoteDto;
  exchangeCode?: string;
}

export function StockQuoteCard({ quote, exchangeCode }: StockQuoteCardProps) {
  if (!quote) {
    return (
      <section className="card">
        <div className="card__header">
          <h2 className="card__title">Market Quote</h2>
        </div>
        <p className="text-muted text-sm">
          Latest market quote data is not yet available for this equity.
        </p>
      </section>
    );
  }

  const change = quote.priceChange ?? 0;
  const isPositive = change > 0;
  const isNegative = change < 0;
  const toneClass = isPositive
    ? 'text-positive'
    : isNegative
      ? 'text-negative'
      : 'text-muted';

  return (
    <section className="card">
      <div className="card__header">
        <h2 className="card__title">Market Quote</h2>
        <span className="text-xs text-muted">
          Updated {formatDateTime(quote.lastUpdatedAt)}
        </span>
      </div>

      <div className="quote-hero">
        <div className="quote-hero__price mono">
          {formatPrice(quote.lastPrice, exchangeCode)}
        </div>
        <div className={`quote-hero__change mono ${toneClass}`}>
          {isPositive ? (
            <TrendingUp size={16} aria-hidden="true" />
          ) : isNegative ? (
            <TrendingDown size={16} aria-hidden="true" />
          ) : null}
          <span>
            {quote.priceChange !== undefined
              ? `${quote.priceChange > 0 ? '+' : ''}${formatPrice(quote.priceChange, exchangeCode)}`
              : '—'}{' '}
            ({formatSignedPercent(quote.priceChangePercent)})
          </span>
        </div>
      </div>

      <dl className="metric-grid">
        <div className="metric-item">
          <dt>Open</dt>
          <dd className="mono">{formatPrice(quote.openPrice, exchangeCode)}</dd>
        </div>
        <div className="metric-item">
          <dt>High</dt>
          <dd className="mono">{formatPrice(quote.highPrice, exchangeCode)}</dd>
        </div>
        <div className="metric-item">
          <dt>Low</dt>
          <dd className="mono">{formatPrice(quote.lowPrice, exchangeCode)}</dd>
        </div>
        <div className="metric-item">
          <dt>Prev Close</dt>
          <dd className="mono">
            {formatPrice(quote.previousClose, exchangeCode)}
          </dd>
        </div>
        <div className="metric-item">
          <dt>Volume</dt>
          <dd className="mono">{formatVolume(quote.volume)}</dd>
        </div>
      </dl>
    </section>
  );
}
