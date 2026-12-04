import { Link } from 'react-router-dom';
import { ArrowUpRight, Trash2 } from 'lucide-react';
import type { WatchlistItemResponse } from '@/features/watchlists/types/watchlist.types';
import { Badge } from '@/shared/components/Badge';
import { formatDateTime } from '@/shared/utils/formatters';

interface WatchlistItemsTableProps {
  items: WatchlistItemResponse[];
  removingStockId: string | null;
  onRemove: (stockId: string, symbol: string) => void;
}

export function WatchlistItemsTable({
  items,
  removingStockId,
  onRemove,
}: WatchlistItemsTableProps) {
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>Symbol</th>
            <th>Company</th>
            <th>Exchange</th>
            <th>Sector</th>
            <th>Notes</th>
            <th>Order</th>
            <th>Added</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const isRemoving = removingStockId === item.stockId;
            return (
              <tr key={item.id}>
                <td>
                  <Link
                    to={`/stocks/${item.stockId}`}
                    className="symbol-link mono"
                  >
                    {item.symbol}
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                </td>
                <td className="font-medium">{item.companyName}</td>
                <td>
                  {item.exchangeCode ? (
                    <Badge tone="neutral">{item.exchangeCode}</Badge>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="text-muted">{item.sectorName ?? '—'}</td>
                <td className="notes-cell">{item.notes ?? '—'}</td>
                <td className="mono text-muted">
                  {item.sortOrder !== undefined && item.sortOrder !== null
                    ? item.sortOrder
                    : '—'}
                </td>
                <td className="text-muted text-sm">
                  {formatDateTime(item.addedAt)}
                </td>
                <td className="text-right">
                  <button
                    type="button"
                    className="btn btn--danger-ghost btn--sm"
                    disabled={isRemoving}
                    onClick={() => onRemove(item.stockId, item.symbol)}
                    aria-label={`Remove ${item.symbol} from watchlist`}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    {isRemoving ? 'Removing...' : 'Remove'}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
