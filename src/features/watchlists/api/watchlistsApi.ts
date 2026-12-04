import { API_ENDPOINTS } from '@/core/api/endpoints';
import { httpClient, unwrapResponse } from '@/core/api/httpClient';
import type { ApiResponse } from '@/core/api/types';
import type {
  AddWatchlistStockRequest,
  CreateWatchlistRequest,
  WatchlistDetailResponse,
  WatchlistItemResponse,
  WatchlistResponse,
} from '@/features/watchlists/types/watchlist.types';

export const watchlistsApi = {
  getUserWatchlists(): Promise<WatchlistResponse[]> {
    return unwrapResponse(
      httpClient.get<ApiResponse<WatchlistResponse[]>>(API_ENDPOINTS.WATCHLISTS.LIST),
    );
  },

  getWatchlistDetails(watchlistId: string): Promise<WatchlistDetailResponse> {
    return unwrapResponse(
      httpClient.get<ApiResponse<WatchlistDetailResponse>>(
        API_ENDPOINTS.WATCHLISTS.DETAILS(watchlistId),
      ),
    );
  },

  createWatchlist(payload: CreateWatchlistRequest): Promise<WatchlistResponse> {
    return unwrapResponse(
      httpClient.post<ApiResponse<WatchlistResponse>>(
        API_ENDPOINTS.WATCHLISTS.CREATE,
        payload,
      ),
    );
  },

  addStockToWatchlist(
    watchlistId: string,
    stockId: string,
    payload?: AddWatchlistStockRequest,
  ): Promise<WatchlistItemResponse> {
    const hasBody =
      payload !== undefined &&
      (payload.notes !== undefined || payload.sortOrder !== undefined);
    return unwrapResponse(
      httpClient.post<ApiResponse<WatchlistItemResponse>>(
        API_ENDPOINTS.WATCHLISTS.ADD_STOCK(watchlistId, stockId),
        hasBody ? payload : undefined,
      ),
    );
  },

  removeStockFromWatchlist(watchlistId: string, stockId: string): Promise<void> {
    return unwrapResponse(
      httpClient.delete<ApiResponse<void>>(
        API_ENDPOINTS.WATCHLISTS.REMOVE_STOCK(watchlistId, stockId),
      ),
    );
  },
};
