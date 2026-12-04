import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { stocksApi } from '@/features/stocks/api/stocksApi';
import type { StockQueryParams } from '@/features/stocks/types/stock.types';

export const stockKeys = {
  all: ['stocks'] as const,
  list: (params: StockQueryParams) => [...stockKeys.all, 'list', params] as const,
  detail: (id: string) => [...stockKeys.all, 'detail', id] as const,
};

export function useStocksList(params: StockQueryParams) {
  return useQuery({
    queryKey: stockKeys.list(params),
    queryFn: () => stocksApi.getStocks(params),
    placeholderData: keepPreviousData,
  });
}

export function useStockDetails(id: string | undefined) {
  return useQuery({
    queryKey: stockKeys.detail(id ?? ''),
    queryFn: () => stocksApi.getStockDetails(id!),
    enabled: Boolean(id),
  });
}
