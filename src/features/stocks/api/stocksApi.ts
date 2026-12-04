import { API_ENDPOINTS } from '@/core/api/endpoints';
import { httpClient, unwrapResponse } from '@/core/api/httpClient';
import type { ApiResponse, PageResponse } from '@/core/api/types';
import type {
  StockDetailResponse,
  StockQueryParams,
  StockResponse,
} from '@/features/stocks/types/stock.types';

const buildPaginationParams = (params: StockQueryParams) => ({
  page: params.page ?? 0,
  size: params.size ?? 20,
  sortBy: params.sortBy ?? 'symbol',
  sortDir: params.sortDir ?? 'asc',
});

export const stocksApi = {
  getStocks(params: StockQueryParams = {}): Promise<PageResponse<StockResponse>> {
    const pagination = buildPaginationParams(params);
    const trimmedKeyword = params.keyword?.trim();
    const trimmedExchange = params.exchangeCode?.trim();
    const trimmedSector = params.sectorId?.trim();

    if (trimmedKeyword) {
      return unwrapResponse(
        httpClient.get<ApiResponse<PageResponse<StockResponse>>>(
          API_ENDPOINTS.STOCKS.SEARCH,
          {
            params: {
              keyword: trimmedKeyword,
              ...pagination,
            },
          },
        ),
      );
    }

    if (trimmedExchange) {
      return unwrapResponse(
        httpClient.get<ApiResponse<PageResponse<StockResponse>>>(
          API_ENDPOINTS.STOCKS.BY_EXCHANGE(trimmedExchange),
          { params: pagination },
        ),
      );
    }

    if (trimmedSector) {
      return unwrapResponse(
        httpClient.get<ApiResponse<PageResponse<StockResponse>>>(
          API_ENDPOINTS.STOCKS.BY_SECTOR(trimmedSector),
          { params: pagination },
        ),
      );
    }

    return unwrapResponse(
      httpClient.get<ApiResponse<PageResponse<StockResponse>>>(
        API_ENDPOINTS.STOCKS.LIST,
        {
          params: {
            ...(params.active !== undefined ? { active: params.active } : {}),
            ...pagination,
          },
        },
      ),
    );
  },

  getStockById(id: string): Promise<StockResponse> {
    return unwrapResponse(
      httpClient.get<ApiResponse<StockResponse>>(API_ENDPOINTS.STOCKS.BY_ID(id)),
    );
  },

  getStockDetails(id: string): Promise<StockDetailResponse> {
    return unwrapResponse(
      httpClient.get<ApiResponse<StockDetailResponse>>(
        API_ENDPOINTS.STOCKS.DETAILS(id),
      ),
    );
  },
};
