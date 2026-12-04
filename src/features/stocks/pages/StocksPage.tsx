import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { getErrorMessage } from '@/core/api/types';
import { useAuth } from '@/core/auth/useAuth';
import { useActivityTracker } from '@/features/activity/hooks/useActivityTracker';
import { AddToWatchlistModal } from '@/features/stocks/components/AddToWatchlistModal';
import { StockFiltersBar } from '@/features/stocks/components/StockFiltersBar';
import { StockTable } from '@/features/stocks/components/StockTable';
import { useStocksList } from '@/features/stocks/hooks/useStocks';
import type {
  SortDirection,
  StockResponse,
  StockSortField,
} from '@/features/stocks/types/stock.types';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/shared/components/DataState';
import { Pagination } from '@/shared/components/Pagination';

const ALLOWED_SORT_FIELDS = new Set<StockSortField>([
  'symbol',
  'companyName',
  'marketCap',
  'marketCapCategory',
  'active',
  'createdAt',
  'updatedAt',
]);

export function StocksPage() {
  const { isAuthenticated } = useAuth();
  const { track } = useActivityTracker();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlKeyword = searchParams.get('q') ?? '';
  const exchangeCode = searchParams.get('exchange') ?? '';
  const sectorId = searchParams.get('sector') ?? '';
  const activeParam = searchParams.get('active');
  const activeFilter: 'all' | 'active' | 'inactive' =
    activeParam === 'true'
      ? 'active'
      : activeParam === 'false'
        ? 'inactive'
        : 'all';

  const rawPage = Number(searchParams.get('page') ?? '0');
  const page = Number.isInteger(rawPage) && rawPage >= 0 ? rawPage : 0;

  const rawSize = Number(searchParams.get('size') ?? '20');
  const size = [10, 20, 50].includes(rawSize) ? rawSize : 20;

  const rawSortBy = searchParams.get('sortBy') as StockSortField | null;
  const sortBy: StockSortField =
    rawSortBy && ALLOWED_SORT_FIELDS.has(rawSortBy) ? rawSortBy : 'symbol';

  const sortDir: SortDirection =
    searchParams.get('sortDir') === 'desc' ? 'desc' : 'asc';

  const [keywordInput, setKeywordInput] = useState(urlKeyword);
  const [prevUrlKeyword, setPrevUrlKeyword] = useState(urlKeyword);
  if (urlKeyword !== prevUrlKeyword) {
    setPrevUrlKeyword(urlKeyword);
    setKeywordInput(urlKeyword);
  }

  const [watchlistTarget, setWatchlistTarget] = useState<StockResponse | null>(
    null,
  );
  const lastTrackedSearchRef = useRef<string>('');

  const updateParams = (
    updater: (next: URLSearchParams) => void,
    replace = false,
  ) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        updater(next);
        return next;
      },
      { replace },
    );
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = keywordInput.trim();
      if (trimmed === urlKeyword.trim()) {
        return;
      }
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (trimmed) {
            next.set('q', trimmed);
          } else {
            next.delete('q');
          }
          next.delete('page');
          return next;
        },
        { replace: true },
      );
    }, 320);

    return () => window.clearTimeout(timer);
  }, [keywordInput, urlKeyword, setSearchParams]);

  useEffect(() => {
    const trimmed = urlKeyword.trim();
    if (!isAuthenticated || trimmed.length < 2) {
      return;
    }
    if (lastTrackedSearchRef.current.toLowerCase() === trimmed.toLowerCase()) {
      return;
    }
    lastTrackedSearchRef.current = trimmed;
    void track(
      {
        activityType: 'STOCK_SEARCHED',
        stockId: null,
        metadata: {
          query: trimmed,
          source: 'STOCK_SCREENER',
        },
      },
      { silent: true },
    );
  }, [urlKeyword, isAuthenticated, track]);

  const queryParams = useMemo(
    () => ({
      page,
      size,
      sortBy,
      sortDir,
      keyword: urlKeyword || undefined,
      exchangeCode: urlKeyword.trim() ? undefined : exchangeCode || undefined,
      sectorId:
        urlKeyword.trim() || exchangeCode.trim()
          ? undefined
          : sectorId || undefined,
      active:
        activeFilter === 'all' ? undefined : activeFilter === 'active',
    }),
    [
      page,
      size,
      sortBy,
      sortDir,
      urlKeyword,
      exchangeCode,
      sectorId,
      activeFilter,
    ],
  );

  const stocksQuery = useStocksList(queryParams);

  const handleSort = (field: StockSortField) => {
    updateParams((next) => {
      if (sortBy === field) {
        next.set('sortDir', sortDir === 'asc' ? 'desc' : 'asc');
      } else {
        next.set('sortBy', field);
        next.set('sortDir', 'asc');
      }
      next.delete('page');
    });
  };

  const handleAddToWatchlist = (stock: StockResponse) => {
    if (!isAuthenticated) {
      const returnTo = `${location.pathname}${location.search}`;
      navigate(`/login?redirect=${encodeURIComponent(returnTo)}`);
      return;
    }
    setWatchlistTarget(stock);
  };

  const handleResetFilters = () => {
    setKeywordInput('');
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Stock Discovery</h1>
          <p className="page-subtitle">
            Search, sort, and inspect equities across exchanges and market cap tiers.
          </p>
        </div>
      </div>

      <section className="card">
        <StockFiltersBar
          keyword={keywordInput}
          exchangeCode={exchangeCode}
          sectorId={sectorId}
          activeFilter={activeFilter}
          sortBy={sortBy}
          sortDir={sortDir}
          pageSize={size}
          onKeywordChange={setKeywordInput}
          onExchangeChange={(value) => {
            updateParams((next) => {
              if (value.trim()) {
                next.set('exchange', value.trim());
              } else {
                next.delete('exchange');
              }
              next.delete('sector');
              next.delete('page');
            });
          }}
          onClearSector={() => {
            updateParams((next) => {
              next.delete('sector');
              next.delete('page');
            });
          }}
          onActiveFilterChange={(value) => {
            updateParams((next) => {
              if (value === 'active') next.set('active', 'true');
              else if (value === 'inactive') next.set('active', 'false');
              else next.delete('active');
              next.delete('page');
            });
          }}
          onSortByChange={(value) => {
            updateParams((next) => {
              next.set('sortBy', value);
              next.delete('page');
            });
          }}
          onSortDirChange={(value) => {
            updateParams((next) => {
              next.set('sortDir', value);
              next.delete('page');
            });
          }}
          onPageSizeChange={(nextSize) => {
            updateParams((next) => {
              next.set('size', String(nextSize));
              next.delete('page');
            });
          }}
          onResetFilters={handleResetFilters}
        />

        {stocksQuery.isLoading ? (
          <LoadingSkeleton rows={8} label="Loading stocks" />
        ) : stocksQuery.isError ? (
          <ErrorState
            message={getErrorMessage(
              stocksQuery.error,
              'Failed to fetch stocks.',
            )}
            onRetry={() => void stocksQuery.refetch()}
          />
        ) : !stocksQuery.data || stocksQuery.data.empty ? (
          <EmptyState
            title="No matching stocks found"
            description="Adjust your search keyword, exchange code, or status filter to view stocks."
            action={
              <button
                type="button"
                className="btn btn--secondary"
                onClick={handleResetFilters}
              >
                Clear Filters
              </button>
            }
          />
        ) : (
          <>
            <StockTable
              stocks={stocksQuery.data.content}
              sortBy={sortBy}
              sortDir={sortDir}
              onSort={handleSort}
              onSelectExchange={(code) => {
                setKeywordInput('');
                updateParams((next) => {
                  next.delete('q');
                  next.delete('sector');
                  next.set('exchange', code);
                  next.delete('page');
                });
              }}
              onSelectSector={(id) => {
                setKeywordInput('');
                updateParams((next) => {
                  next.delete('q');
                  next.delete('exchange');
                  next.set('sector', id);
                  next.delete('page');
                });
              }}
              onAddToWatchlist={handleAddToWatchlist}
            />

            <Pagination
              page={stocksQuery.data.page}
              totalPages={stocksQuery.data.totalPages}
              totalElements={stocksQuery.data.totalElements}
              size={stocksQuery.data.size}
              first={stocksQuery.data.first}
              last={stocksQuery.data.last}
              onPageChange={(nextPage) => {
                updateParams((next) => {
                  if (nextPage > 0) next.set('page', String(nextPage));
                  else next.delete('page');
                });
              }}
            />
          </>
        )}
      </section>

      <AddToWatchlistModal
        stock={watchlistTarget}
        onClose={() => setWatchlistTarget(null)}
      />
    </div>
  );
}
