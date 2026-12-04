import { useMemo } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import { useAuth } from '@/core/auth/useAuth';
import { recommendationsApi } from '@/features/recommendations/api/recommendationsApi';
import { DEFAULT_TOP_N } from '@/features/recommendations/utils/recommendationHelpers';
import type { EnrichedRecommendedStock } from '@/features/recommendations/types/recommendation.types';

export const recommendationKeys = {
  all: ['recommendations'] as const,
  list: (topN: number) => [...recommendationKeys.all, 'list', topN] as const,
  symbolLookup: (symbol: string) =>
    [...recommendationKeys.all, 'symbol', symbol.toUpperCase()] as const,
};

export function useRecommendations(topN = DEFAULT_TOP_N) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: recommendationKeys.list(topN),
    queryFn: () => recommendationsApi.getRecommendations(topN),
    enabled: isAuthenticated,
  });
}

export function useEnrichedRecommendations(topN = DEFAULT_TOP_N) {
  const recommendationsQuery = useRecommendations(topN);
  const rawItems = useMemo(
    () => recommendationsQuery.data?.recommendations ?? [],
    [recommendationsQuery.data],
  );

  const symbolQueries = useQueries({
    queries: rawItems.map((item) => ({
      queryKey: recommendationKeys.symbolLookup(item.stock_symbol),
      queryFn: () =>
        recommendationsApi.findStockByExactSymbol(item.stock_symbol),
      staleTime: 5 * 60_000,
      retry: false,
    })),
  });

  const enrichedItems = useMemo<EnrichedRecommendedStock[]>(
    () =>
      rawItems.map((item, idx) => ({
        ...item,
        rank: idx + 1,
        stock: symbolQueries[idx]?.data,
      })),
    [rawItems, symbolQueries],
  );

  const isEnriching = symbolQueries.some((q) => q.isLoading);

  return {
    query: recommendationsQuery,
    userId: recommendationsQuery.data?.user_id,
    items: enrichedItems,
    isEnriching,
  };
}
