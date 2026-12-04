import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, ArrowUpRight, BookmarkPlus } from 'lucide-react';
import type {
  MarketCapCategory,
  SortDirection,
  StockResponse,
  StockSortField,
} from '@/features/stocks/types/stock.types';
import { Badge, type BadgeTone } from '@/shared/components/Badge';
import { formatMarketCap } from '@/shared/utils/formatters';

interface StockTableProps {
  stocks: StockResponse[];
  sortBy: StockSortField;
  sortDir: SortDirection;
  onSort: (field: StockSortField) => void;
  onSelectExchange: (exchangeCode: string) => void;
  onSelectSector: (sectorId: string) => void;
  onAddToWatchlist: (stock: StockResponse) => void;
}

const CAP_TONES: Record<MarketCapCategory, BadgeTone> = {
  LARGE: 'info',
  MID: 'primary',
  SMALL: 'warning',
};

export function StockTable({
  stocks,
  sortBy,
  sortDir,
  onSort,
  onSelectExchange,
  onSelectSector,
  onAddToWatchlist,
}: StockTableProps) {
  const renderSortIcon = (field: StockSortField) => {
    if (sortBy !== field) return null;
    return sortDir === 'asc' ? (
      <ArrowUp size={13} aria-hidden="true" />
    ) : (
      <ArrowDown size={13} aria-hidden="true" />
    );
  };

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>
              <button
                type="button"
                className="th-sort-btn"
                onClick={() => onSort('symbol')}
              >
                Symbol {renderSortIcon('symbol')}
              </button>
            </th>
            <th>
              <button
                type="button"
                className="th-sort-btn"
                onClick={() => onSort('companyName')}
              >
                Company {renderSortIcon('companyName')}
              </button>
            </th>
            <th>Exchange</th>
            <th>Sector</th>
            <th className="text-right">
              <button
                type="button"
                className="th-sort-btn th-sort-btn--right"
                onClick={() => onSort('marketCap')}
              >
                Market Cap {renderSortIcon('marketCap')}
              </button>
            </th>
            <th>
              <button
                type="button"
                className="th-sort-btn"
                onClick={() => onSort('marketCapCategory')}
              >
                Tier {renderSortIcon('marketCapCategory')}
              </button>
            </th>
            <th>
              <button
                type="button"
                className="th-sort-btn"
                onClick={() => onSort('active')}
              >
                Status {renderSortIcon('active')}
              </button>
            </th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {stocks.map((stock) => (
            <tr key={stock.id}>
              <td>
                <Link to={`/stocks/${stock.id}`} className="symbol-link mono">
                  {stock.symbol}
                  <ArrowUpRight size={13} aria-hidden="true" />
                </Link>
              </td>
              <td>
                <Link to={`/stocks/${stock.id}`} className="company-link">
                  {stock.companyName}
                </Link>
                {stock.isin ? (
                  <div className="text-xs mono text-muted">{stock.isin}</div>
                ) : null}
              </td>
              <td>
                {stock.exchange ? (
                  <button
                    type="button"
                    className="badge-btn"
                    onClick={() => onSelectExchange(stock.exchange!.code)}
                    title={`Filter by ${stock.exchange.name}`}
                  >
                    <Badge tone="neutral">{stock.exchange.code}</Badge>
                  </button>
                ) : (
                  '—'
                )}
              </td>
              <td>
                {stock.sector ? (
                  <button
                    type="button"
                    className="link-subtle"
                    onClick={() => onSelectSector(stock.sector!.id)}
                    title={`Filter by ${stock.sector.name}`}
                  >
                    {stock.sector.name}
                  </button>
                ) : (
                  <span className="text-muted">—</span>
                )}
              </td>
              <td className="text-right mono">
                {formatMarketCap(stock.marketCap, stock.exchange?.code)}
              </td>
              <td>
                {stock.marketCapCategory ? (
                  <Badge tone={CAP_TONES[stock.marketCapCategory]}>
                    {stock.marketCapCategory}
                  </Badge>
                ) : (
                  '—'
                )}
              </td>
              <td>
                <Badge tone={stock.active ? 'success' : 'danger'}>
                  {stock.active ? 'Active' : 'Inactive'}
                </Badge>
              </td>
              <td className="text-right">
                <div className="row-actions">
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => onAddToWatchlist(stock)}
                  >
                    <BookmarkPlus size={14} aria-hidden="true" />
                    Watch
                  </button>
                  <Link
                    to={`/stocks/${stock.id}`}
                    className="btn btn--ghost btn--sm"
                  >
                    Details
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
