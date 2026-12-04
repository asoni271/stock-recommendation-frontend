import { Star } from 'lucide-react';
import type { WatchlistResponse } from '@/features/watchlists/types/watchlist.types';
import { Badge } from '@/shared/components/Badge';

interface WatchlistSidebarProps {
  watchlists: WatchlistResponse[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function WatchlistSidebar({
  watchlists,
  selectedId,
  onSelect,
}: WatchlistSidebarProps) {
  return (
    <div className="watchlist-list" role="listbox" aria-label="Your watchlists">
      {watchlists.map((wl) => {
        const isSelected = wl.id === selectedId;
        return (
          <button
            key={wl.id}
            type="button"
            role="option"
            aria-selected={isSelected}
            className={`watchlist-list__item ${isSelected ? 'is-active' : ''}`}
            onClick={() => onSelect(wl.id)}
          >
            <div className="watchlist-list__row">
              <span className="watchlist-list__name">{wl.name}</span>
              <Badge tone={isSelected ? 'primary' : 'neutral'}>
                {wl.itemCount}
              </Badge>
            </div>
            {wl.description ? (
              <p className="watchlist-list__desc">{wl.description}</p>
            ) : null}
            {wl.isDefault ? (
              <div className="watchlist-list__default">
                <Star size={12} aria-hidden="true" />
                <span>Default</span>
              </div>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
