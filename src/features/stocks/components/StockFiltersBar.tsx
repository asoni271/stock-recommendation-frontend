import { Search, X } from 'lucide-react';
import type {
  SortDirection,
  StockSortField,
} from '@/features/stocks/types/stock.types';

interface StockFiltersBarProps {
  keyword: string;
  exchangeCode: string;
  sectorId: string;
  activeFilter: 'all' | 'active' | 'inactive';
  sortBy: StockSortField;
  sortDir: SortDirection;
  pageSize: number;
  onKeywordChange: (value: string) => void;
  onExchangeChange: (value: string) => void;
  onClearSector: () => void;
  onActiveFilterChange: (value: 'all' | 'active' | 'inactive') => void;
  onSortByChange: (value: StockSortField) => void;
  onSortDirChange: (value: SortDirection) => void;
  onPageSizeChange: (size: number) => void;
  onResetFilters: () => void;
}

const SORT_FIELDS: { value: StockSortField; label: string }[] = [
  { value: 'symbol', label: 'Symbol' },
  { value: 'companyName', label: 'Company Name' },
  { value: 'marketCap', label: 'Market Cap' },
  { value: 'marketCapCategory', label: 'Cap Tier' },
  { value: 'active', label: 'Status' },
  { value: 'updatedAt', label: 'Updated At' },
];

export function StockFiltersBar({
  keyword,
  exchangeCode,
  sectorId,
  activeFilter,
  sortBy,
  sortDir,
  pageSize,
  onKeywordChange,
  onExchangeChange,
  onClearSector,
  onActiveFilterChange,
  onSortByChange,
  onSortDirChange,
  onPageSizeChange,
  onResetFilters,
}: StockFiltersBarProps) {
  const hasActiveFilters =
    Boolean(keyword.trim()) ||
    Boolean(exchangeCode.trim()) ||
    Boolean(sectorId.trim()) ||
    activeFilter !== 'all';

  return (
    <div className="filters-bar">
      <div className="filters-bar__primary">
        <div className="search-input-wrap">
          <Search size={16} className="search-input-icon" aria-hidden="true" />
          <input
            type="search"
            className="input input--search"
            placeholder="Search symbol or company name (e.g. AAPL, Reliance)..."
            aria-label="Search stocks by symbol or company name"
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
          />
          {keyword ? (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onKeywordChange('')}
              aria-label="Clear search keyword"
            >
              <X size={14} />
            </button>
          ) : null}
        </div>

        <div className="filter-group">
          <label htmlFor="exchange-filter" className="sr-only">
            Exchange code
          </label>
          <input
            id="exchange-filter"
            type="text"
            className="input input--sm input--compact"
            placeholder="Exchange (NSE, NASDAQ)"
            value={exchangeCode}
            disabled={Boolean(keyword.trim())}
            onChange={(e) => onExchangeChange(e.target.value.toUpperCase())}
            title={
              keyword.trim()
                ? 'Clear search keyword to filter by exchange'
                : 'Filter by exchange code'
            }
          />

          <label htmlFor="status-filter" className="sr-only">
            Active status
          </label>
          <select
            id="status-filter"
            className="input input--sm"
            value={activeFilter}
            disabled={
              Boolean(keyword.trim()) ||
              Boolean(exchangeCode.trim()) ||
              Boolean(sectorId.trim())
            }
            onChange={(e) =>
              onActiveFilterChange(e.target.value as 'all' | 'active' | 'inactive')
            }
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>

          <label htmlFor="sort-by" className="sr-only">
            Sort by
          </label>
          <select
            id="sort-by"
            className="input input--sm"
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as StockSortField)}
          >
            {SORT_FIELDS.map((field) => (
              <option key={field.value} value={field.value}>
                Sort: {field.label}
              </option>
            ))}
          </select>

          <label htmlFor="sort-dir" className="sr-only">
            Sort direction
          </label>
          <select
            id="sort-dir"
            className="input input--sm"
            value={sortDir}
            onChange={(e) => onSortDirChange(e.target.value as SortDirection)}
          >
            <option value="asc">Asc</option>
            <option value="desc">Desc</option>
          </select>

          <label htmlFor="page-size" className="sr-only">
            Rows per page
          </label>
          <select
            id="page-size"
            className="input input--sm"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            <option value={10}>10 / page</option>
            <option value={20}>20 / page</option>
            <option value={50}>50 / page</option>
          </select>
        </div>
      </div>

      {hasActiveFilters ? (
        <div className="filters-bar__chips">
          {sectorId ? (
            <button
              type="button"
              className="filter-chip"
              onClick={onClearSector}
            >
              <span>Sector: {sectorId.slice(0, 8)}...</span>
              <X size={13} aria-hidden="true" />
            </button>
          ) : null}
          <button
            type="button"
            className="btn btn--link btn--xs"
            onClick={onResetFilters}
          >
            Reset all filters
          </button>
        </div>
      ) : null}
    </div>
  );
}
