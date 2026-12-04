import { useState, type FormEvent } from 'react';
import { FolderPlus, X } from 'lucide-react';
import { useToast } from '@/app/providers/useToast';
import { getErrorMessage } from '@/core/api/types';
import { useCreateWatchlist } from '@/features/watchlists/hooks/useWatchlists';
import type { WatchlistResponse } from '@/features/watchlists/types/watchlist.types';

interface CreateWatchlistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: (watchlist: WatchlistResponse) => void;
}

export function CreateWatchlistModal({
  isOpen,
  onClose,
  onCreated,
}: CreateWatchlistModalProps) {
  const { showToast } = useToast();
  const createWatchlist = useCreateWatchlist();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) {
    return null;
  }

  const handleClose = () => {
    setErrorMsg(null);
    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMsg('Watchlist name is required.');
      return;
    }
    if (trimmedName.length > 150) {
      setErrorMsg('Watchlist name must not exceed 150 characters.');
      return;
    }
    if (description.trim().length > 500) {
      setErrorMsg('Description must not exceed 500 characters.');
      return;
    }

    try {
      const created = await createWatchlist.mutateAsync({
        name: trimmedName,
        description: description.trim() || undefined,
        isDefault,
      });
      showToast({
        variant: 'success',
        title: 'Watchlist created',
        description: `"${created.name}" is ready for tracking stocks.`,
      });
      setName('');
      setDescription('');
      setIsDefault(false);
      onCreated?.(created);
      onClose();
    } catch (error) {
      setErrorMsg(getErrorMessage(error, 'Failed to create watchlist.'));
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-watchlist-title"
    >
      <div className="modal">
        <div className="modal__header">
          <h2 id="create-watchlist-title" className="modal__title">
            New Watchlist
          </h2>
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={handleClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          {errorMsg ? (
            <div className="alert alert--error" role="alert">
              <span>{errorMsg}</span>
            </div>
          ) : null}

          <div className="field">
            <label htmlFor="watchlist-name" className="field__label">
              Name
            </label>
            <input
              id="watchlist-name"
              type="text"
              className="input"
              maxLength={150}
              placeholder="e.g. Long Term Core"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              required
            />
          </div>

          <div className="field">
            <label htmlFor="watchlist-description" className="field__label">
              Description (Optional)
            </label>
            <textarea
              id="watchlist-description"
              className="input textarea"
              maxLength={500}
              rows={3}
              placeholder="Blue-chip holdings and accumulation candidates"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
            />
            <span>Set as my default watchlist</span>
          </label>

          <div className="modal__actions">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={handleClose}
              disabled={createWatchlist.isPending}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={createWatchlist.isPending}
            >
              <FolderPlus size={16} aria-hidden="true" />
              {createWatchlist.isPending ? 'Creating...' : 'Create Watchlist'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
