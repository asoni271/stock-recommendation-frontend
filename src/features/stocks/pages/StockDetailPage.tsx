import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookmarkPlus,
  Building2,
  ExternalLink,
  Globe,
} from 'lucide-react';
import { getErrorMessage } from '@/core/api/types';
import { useAuth } from '@/core/auth/useAuth';
import { useActivityTracker } from '@/features/activity/hooks/useActivityTracker';
import { AddToWatchlistModal } from '@/features/stocks/components/AddToWatchlistModal';
import { StockQuoteCard } from '@/features/stocks/components/StockQuoteCard';
import { useStockDetails } from '@/features/stocks/hooks/useStocks';
import { Badge } from '@/shared/components/Badge';
import { ErrorState, LoadingSkeleton } from '@/shared/components/DataState';
import { formatDateTime, formatMarketCap } from '@/shared/utils/formatters';

const isSafeHttpUrl = (url?: string): url is string => {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export function StockDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const { track } = useActivityTracker();
  const navigate = useNavigate();
  const location = useLocation();

  const stockQuery = useStockDetails(id);
  const [isWatchlistModalOpen, setIsWatchlistModalOpen] = useState(false);
  const trackedStockIdRef = useRef<string | null>(null);

  useEffect(() => {
    const stock = stockQuery.data;
    if (!stock || !isAuthenticated || trackedStockIdRef.current === stock.id) {
      return;
    }
    trackedStockIdRef.current = stock.id;
    void track(
      {
        activityType: 'STOCK_VIEWED',
        stockId: stock.id,
        metadata: {
          symbol: stock.symbol,
          source: 'STOCK_DETAILS_PAGE',
        },
      },
      { silent: true },
    );
  }, [stockQuery.data, isAuthenticated, track]);

  const handleOpenWatchlistModal = () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }
    setIsWatchlistModalOpen(true);
  };

  if (stockQuery.isLoading) {
    return (
      <div className="page-container">
        <LoadingSkeleton rows={7} label="Loading stock details" />
      </div>
    );
  }

  if (stockQuery.isError || !stockQuery.data) {
    return (
      <div className="page-container">
        <Link to="/stocks" className="btn btn--ghost btn--sm back-link">
          <ArrowLeft size={15} aria-hidden="true" />
          Back to Stocks
        </Link>
        <ErrorState
          title="Unable to load stock details"
          message={getErrorMessage(
            stockQuery.error,
            'The requested stock could not be found.',
          )}
          onRetry={() => void stockQuery.refetch()}
        />
      </div>
    );
  }

  const stock = stockQuery.data;
  const extraMetaEntries = Object.entries(stock.metadata?.metadata ?? {});

  return (
    <div className="page-container">
      <div className="breadcrumb-row">
        <Link to="/stocks" className="btn btn--ghost btn--sm">
          <ArrowLeft size={15} aria-hidden="true" />
          Back to Stocks
        </Link>
      </div>

      <div className="page-header">
        <div className="stock-hero-title">
          {isSafeHttpUrl(stock.metadata?.logoUrl) ? (
            <img
              src={stock.metadata.logoUrl}
              alt={`${stock.companyName} logo`}
              className="stock-logo"
            />
          ) : (
            <div className="stock-logo stock-logo--fallback mono">
              {stock.symbol.slice(0, 3)}
            </div>
          )}
          <div>
            <div className="stock-hero-title__badges">
              <h1 className="page-title mono">{stock.symbol}</h1>
              <Badge tone={stock.active ? 'success' : 'danger'}>
                {stock.active ? 'Active' : 'Inactive'}
              </Badge>
              {stock.marketCapCategory ? (
                <Badge tone="info">{stock.marketCapCategory} CAP</Badge>
              ) : null}
              {stock.exchange ? (
                <Link to={`/stocks?exchange=${encodeURIComponent(stock.exchange.code)}`}>
                  <Badge tone="neutral">{stock.exchange.code}</Badge>
                </Link>
              ) : null}
            </div>
            <p className="page-subtitle">{stock.companyName}</p>
          </div>
        </div>

        <div className="page-header__actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={handleOpenWatchlistModal}
          >
            <BookmarkPlus size={16} aria-hidden="true" />
            Add to Watchlist
          </button>
        </div>
      </div>

      <div className="split-grid">
        <StockQuoteCard
          quote={stock.quote}
          exchangeCode={stock.exchange?.code}
        />

        <section className="card">
          <div className="card__header">
            <h2 className="card__title">Classification &amp; Identifiers</h2>
            <Building2 size={18} className="text-muted" aria-hidden="true" />
          </div>
          <dl className="metric-grid">
            <div className="metric-item">
              <dt>Market Cap</dt>
              <dd className="mono">
                {formatMarketCap(stock.marketCap, stock.exchange?.code)}
              </dd>
            </div>
            <div className="metric-item">
              <dt>Exchange</dt>
              <dd>
                {stock.exchange
                  ? `${stock.exchange.name} (${stock.exchange.code})`
                  : '—'}
              </dd>
            </div>
            <div className="metric-item">
              <dt>Sector</dt>
              <dd>
                {stock.sector ? (
                  <Link
                    to={`/stocks?sector=${encodeURIComponent(stock.sector.id)}`}
                    className="link-accent"
                  >
                    {stock.sector.name}
                  </Link>
                ) : (
                  '—'
                )}
              </dd>
            </div>
            <div className="metric-item">
              <dt>Industry</dt>
              <dd>{stock.industry?.name ?? '—'}</dd>
            </div>
            <div className="metric-item">
              <dt>ISIN</dt>
              <dd className="mono">{stock.isin ?? '—'}</dd>
            </div>
            <div className="metric-item">
              <dt>Instrument Key</dt>
              <dd className="mono">{stock.instrumentKey ?? '—'}</dd>
            </div>
            <div className="metric-item">
              <dt>Listing Date</dt>
              <dd>{stock.metadata?.listingDate ?? '—'}</dd>
            </div>
            <div className="metric-item">
              <dt>Record Updated</dt>
              <dd>{formatDateTime(stock.updatedAt)}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="card">
        <div className="card__header">
          <h2 className="card__title">Company Profile &amp; Metadata</h2>
          {isSafeHttpUrl(stock.metadata?.website) ? (
            <a
              href={stock.metadata.website}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--ghost btn--sm"
            >
              <Globe size={14} aria-hidden="true" />
              Website
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          ) : null}
        </div>

        {stock.metadata?.description ? (
          <p className="prose-body">{stock.metadata.description}</p>
        ) : (
          <p className="text-sm text-muted">
            No company description has been added for this stock yet.
          </p>
        )}

        {extraMetaEntries.length > 0 ? (
          <dl className="metric-grid metric-grid--spaced">
            {extraMetaEntries.map(([key, value]) => (
              <div key={key} className="metric-item">
                <dt>{key}</dt>
                <dd className="mono">
                  {typeof value === 'object'
                    ? JSON.stringify(value)
                    : String(value)}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </section>

      <AddToWatchlistModal
        stock={isWatchlistModalOpen ? stock : null}
        onClose={() => setIsWatchlistModalOpen(false)}
      />
    </div>
  );
}
