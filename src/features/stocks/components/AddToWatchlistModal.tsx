import { useMemo, useState, type FormEvent } from 'react';
import { BookmarkPlus, FolderPlus, X } from 'lucide-react';
import { useToast } from '@/app/providers/useToast';
import { getErrorMessage } from '@/core/api/types';
import type { StockResponse } from '@/features/stocks/types/stock.types';
import { CreateWatchlistModal } from '@/features/watchlists/components/CreateWatchlistModal';
import {
  useAddStockToWatchlist,
  useUserWatchlists,
} from '@/features/watchlists/hooks/useWatchlists';

interface AddToWatchlistModalProps {
  stock: StockResponse | null;
  onClose: () => void;
}

export function AddToWatchlistModal({
  stock,
  onClose,
}: AddToWatchlistModalProps) {
  const { showToast } = useToast();
  const watchlistsQuery = useUserWatchlists(Boolean(stock));
  const addStockMutation = useAddStockToWatchlist();

  const [selectedWatchlistId, setSelectedWatchlistId] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [sortOrder, setSortOrder] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const watchlists = useMemo(
    () => watchlistsQuery.data ?? [],
    [watchlistsQuery.data],
  );

  const resolvedWatchlistId = useMemo(() => {
    if (
      selectedWatchlistId &&
      watchlists.some((w) => w.id === selectedWatchlistId)
    ) {
      return selectedWatchlistId;
    }
    return watchlists.find((w) => w.isDefault)?.id ?? watchlists[0]?.id ?? '';
  }, [selectedWatchlistId, watchlists]);

  if (!stock) {
    return null;
  }

  const handleClose = () => {
    setErrorMsg(null);
    setNotes('');
    setSortOrder('');
    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);

    if (!resolvedWatchlistId) {
      setErrorMsg('Please create or select a watchlist first.');
      return;
    }

    const parsedOrder = sortOrder.trim() ? Number(sortOrder.trim()) : undefined;
    if (
      parsedOrder !== undefined &&
      (!Number.isInteger(parsedOrder) || parsedOrder < 0)
    ) {
      setErrorMsg('Sort order must be a non-negative integer.');
      return;
    }

    try {
      await addStockMutation.mutateAsync({
        watchlistId: resolvedWatchlistId,
        stockId: stock.id,
        payload: {
          notes: notes.trim() || undefined,
          sortOrder: parsedOrder,
        },
      });
      const targetName =
        watchlists.find((w) => w.id === resolvedWatchlistId)?.name ?? 'watchlist';
      showToast({
        variant: 'success',
        title: `Added ${stock.symbol}`,
        description: `Tracked in "${targetName}" and WATCHLIST_ADDED activity recorded.`,
      });
      handleClose();
    } catch (error) {
      setErrorMsg(getErrorMessage(error, 'Failed to add stock to watchlist.'));
    }
  };

  return (
    <>
      <div
        className="modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-to-watchlist-title"
      >
        <div className="modal">
          <div className="modal__header">
            <div>
              <h2 id="add-to-watchlist-title" className="modal__title">
                Add {stock.symbol} to Watchlist
              </h2>
              <p className="text-xs text-muted">{stock.companyName}</p>
            </div>
            <button
              type="button"
              className="btn btn--ghost btn--icon"
              onClick={handleClose}
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
          </div>

          {watchlistsQuery.isLoading ? (
            <p className="text-sm text-muted">Loading your watchlists...</p>
          ) : watchlists.length === 0 ? (
            <div className="form-stack">
              <p className="text-sm text-muted">
                You do not have any watchlists yet. Create one to track{' '}
                <strong>{stock.symbol}</strong>.
              </p>
              <div className="modal__actions">
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={handleClose}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => setIsCreateModalOpen(true)}
                >
                  <FolderPlus size={16} aria-hidden="true" />
                  Create Watchlist
                </button>
              </div>
            </div>
          ) : (
            <form className="form-stack" onSubmit={handleSubmit}>
              {errorMsg ? (
                <div className="alert alert--error" role="alert">
                  <span>{errorMsg}</span>
                </div>
              ) : null}

              <div className="field">
                <div className="field__label-row">
                  <label htmlFor="target-watchlist" className="field__label">
                    Select Watchlist
                  </label>
                  <button
                    type="button"
                    className="btn btn--link btn--xs"
                    onClick={() => setIsCreateModalOpen(true)}
                  >
                    + New Watchlist
                  </button>
                </div>
                <select
                  id="target-watchlist"
                  className="input"
                  value={resolvedWatchlistId}
                  onChange={(e) => setSelectedWatchlistId(e.target.value)}
                >
                  {watchlists.map((wl) => (
                    <option key={wl.id} value={wl.id}>
                      {wl.name} {wl.isDefault ? '(Default)' : ''} — {wl.itemCount}{' '}
                      items
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="watchlist-notes" className="field__label">
                  Investment Notes (Optional)
                </label>
                <textarea
                  id="watchlist-notes"
                  className="input textarea"
                  rows={3}
                  maxLength={2000}
                  placeholder="Accumulate on dips, earnings watch..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="watchlist-sort-order" className="field__label">
                  Sort Order (Optional)
                </label>
                <input
                  id="watchlist-sort-order"
                  type="number"
                  min={0}
                  step={1}
                  className="input"
                  placeholder="e.g. 1"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                />
              </div>

              <div className="modal__actions">
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={handleClose}
                  disabled={addStockMutation.isPending}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={addStockMutation.isPending}
                >
                  <BookmarkPlus size={16} aria-hidden="true" />
                  {addStockMutation.isPending ? 'Adding...' : 'Add to Watchlist'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <CreateWatchlistModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreated={(created) => setSelectedWatchlistId(created.id)}
      />
    </>
  );
}
