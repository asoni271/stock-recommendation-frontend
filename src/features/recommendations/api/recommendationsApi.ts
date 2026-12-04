import { API_ENDPOINTS } from '@/core/api/endpoints';
import { httpClient } from '@/core/api/httpClient';
import type { RecommendationResponse } from '@/features/recommendations/types/recommendation.types';
import {
  clampTopN,
  DEFAULT_TOP_N,
} from '@/features/recommendations/utils/recommendationHelpers';
import { stocksApi } from '@/features/stocks/api/stocksApi';
import type { StockResponse } from '@/features/stocks/types/stock.types';

export const recommendationsApi = {
  /**
   * Calls GET /api/v1/recommendations?topN=<n>.
   * Note: RecommendationController returns RecommendationResponse directly
   * (without the Response<T> data wrapper).
   */
  async getRecommendations(topN = DEFAULT_TOP_N): Promise<RecommendationResponse> {
    const resolvedTopN = clampTopN(topN);
    const response = await httpClient.get<RecommendationResponse>(
      API_ENDPOINTS.RECOMMENDATIONS.LIST,
      {
        params: { topN: resolvedTopN },
      },
    );
    return response.data;
  },

  async findStockByExactSymbol(symbol: string): Promise<StockResponse | undefined> {
    const normalized = symbol.trim().toUpperCase();
    if (!normalized) {
      return undefined;
    }
    const page = await stocksApi.getStocks({
      keyword: normalized,
      page: 0,
      size: 10,
      sortBy: 'symbol',
      sortDir: 'asc',
    });
    return page.content.find(
      (stock) => stock.symbol.trim().toUpperCase() === normalized,
    );
  },
};
