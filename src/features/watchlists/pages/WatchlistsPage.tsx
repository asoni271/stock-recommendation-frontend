import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, FolderPlus, Plus, Star } from 'lucide-react';
import { useToast } from '@/app/providers/useToast';
import { getErrorMessage } from '@/core/api/types';
import { CreateWatchlistModal } from '@/features/watchlists/components/CreateWatchlistModal';
import { WatchlistItemsTable } from '@/features/watchlists/components/WatchlistItemsTable';
import { WatchlistSidebar } from '@/features/watchlists/components/WatchlistSidebar';
import {
  useRemoveStockFromWatchlist,
  useUserWatchlists,
  useWatchlistDetails,
} from '@/features/watchlists/hooks/useWatchlists';
import { Badge } from '@/shared/components/Badge';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/shared/components/DataState';
import { formatDateTime } from '@/shared/utils/formatters';

export function WatchlistsPage() {
  const { showToast } = useToast();
  const [selectedWatchlistId, setSelectedWatchlistId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [removingStockId, setRemovingStockId] = useState<string | null>(null);

  const watchlistsQuery = useUserWatchlists();
  const watchlists = useMemo(
    () => watchlistsQuery.data ?? [],
    [watchlistsQuery.data],
  );

  const activeWatchlistId = useMemo(() => {
    if (selectedWatchlistId && watchlists.some((w) => w.id === selectedWatchlistId)) {
      return selectedWatchlistId;
    }
    return watchlists[0]?.id ?? null;
  }, [selectedWatchlistId, watchlists]);

  const detailsQuery = useWatchlistDetails(activeWatchlistId);
  const removeStock = useRemoveStockFromWatchlist();

  const handleRemoveStock = async (stockId: string, symbol: string) => {
    if (!activeWatchlistId) return;
    setRemovingStockId(stockId);
    try {
      await removeStock.mutateAsync({
        watchlistId: activeWatchlistId,
        stockId,
      });
      showToast({
        variant: 'success',
        title: `Removed ${symbol}`,
        description: 'Stock removed and WATCHLIST_REMOVED activity recorded.',
      });
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Unable to remove stock',
        description: getErrorMessage(error),
      });
    } finally {
      setRemovingStockId(null);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Watchlists</h1>
          <p className="page-subtitle">
            Organize equities you are tracking and capture personal investment notes.
          </p>
        </div>
        <div className="page-header__actions">
          <Link to="/stocks" className="btn btn--secondary">
            <Plus size={15} aria-hidden="true" />
            Browse Stocks
          </Link>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => setIsCreateOpen(true)}
          >
            <FolderPlus size={15} aria-hidden="true" />
            New Watchlist
          </button>
        </div>
      </div>

      {watchlistsQuery.isLoading ? (
        <LoadingSkeleton rows={6} label="Loading watchlists" />
      ) : watchlistsQuery.isError ? (
        <ErrorState
          message={getErrorMessage(
            watchlistsQuery.error,
            'Failed to load your watchlists.',
          )}
          onRetry={() => void watchlistsQuery.refetch()}
        />
      ) : watchlists.length === 0 ? (
        <EmptyState
          icon={<Bookmark size={30} />}
          title="No watchlists yet"
          description="Create your first watchlist to track stock symbols, compare sectors, and attach notes."
          action={
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => setIsCreateOpen(true)}
            >
              <FolderPlus size={16} aria-hidden="true" />
              Create Your First Watchlist
            </button>
          }
        />
      ) : (
        <div className="master-detail">
          <aside className="card card--compact">
            <div className="card__header">
              <h2 className="card__title">Collections ({watchlists.length})</h2>
            </div>
            <WatchlistSidebar
              watchlists={watchlists}
              selectedId={activeWatchlistId}
              onSelect={setSelectedWatchlistId}
            />
          </aside>

          <section className="card">
            {detailsQuery.isLoading ? (
              <LoadingSkeleton rows={5} label="Loading watchlist details" />
            ) : detailsQuery.isError ? (
              <ErrorState
                message={getErrorMessage(
                  detailsQuery.error,
                  'Failed to load watchlist details.',
                )}
                onRetry={() => void detailsQuery.refetch()}
              />
            ) : detailsQuery.data ? (
              <>
                <div className="watchlist-detail-header">
                  <div>
                    <div className="watchlist-detail-header__title-row">
                      <h2 className="watchlist-detail-header__title">
                        {detailsQuery.data.name}
                      </h2>
                      {detailsQuery.data.isDefault ? (
                        <Badge tone="primary">
                          <Star size={12} aria-hidden="true" />
                          Default
                        </Badge>
                      ) : null}
                      <Badge tone="neutral">
                        {detailsQuery.data.itemCount}{' '}
                        {detailsQuery.data.itemCount === 1 ? 'stock' : 'stocks'}
                      </Badge>
                    </div>
                    {detailsQuery.data.description ? (
                      <p className="watchlist-detail-header__desc">
                        {detailsQuery.data.description}
                      </p>
                    ) : null}
                  </div>
                  <div className="text-xs text-muted">
                    Updated {formatDateTime(detailsQuery.data.updatedAt)}
                  </div>
                </div>

                {detailsQuery.data.items.length === 0 ? (
                  <EmptyState
                    title="This watchlist is empty"
                    description="Discover stocks in the screener and add them here with notes and sort priority."
                    action={
                      <Link to="/stocks" className="btn btn--primary">
                        Discover Stocks
                      </Link>
                    }
                  />
                ) : (
                  <WatchlistItemsTable
                    items={detailsQuery.data.items}
                    removingStockId={removingStockId}
                    onRemove={handleRemoveStock}
                  />
                )}
              </>
            ) : null}
          </section>
        </div>
      )}

      <CreateWatchlistModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={(created) => setSelectedWatchlistId(created.id)}
      />
    </div>
  );
}
