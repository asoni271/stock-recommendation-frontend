import type { StockResponse } from '@/features/stocks/types/stock.types';

export interface RecommendedStock {
  stock_symbol: string;
  score: number;
}

export interface RecommendationResponse {
  user_id: string;
  recommendations: RecommendedStock[];
}

export interface EnrichedRecommendedStock extends RecommendedStock {
  rank: number;
  stock?: StockResponse;
}
