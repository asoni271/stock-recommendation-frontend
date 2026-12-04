export interface WatchlistResponse {
  id: string;
  userId: string;
  name: string;
  description?: string;
  isDefault: boolean;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface WatchlistItemResponse {
  id: string;
  watchlistId: string;
  stockId: string;
  symbol: string;
  companyName: string;
  exchangeCode?: string;
  sectorName?: string;
  notes?: string;
  sortOrder?: number;
  addedAt: string;
}

export interface WatchlistDetailResponse {
  id: string;
  userId: string;
  name: string;
  description?: string;
  isDefault: boolean;
  itemCount: number;
  items: WatchlistItemResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateWatchlistRequest {
  name: string;
  description?: string;
  isDefault?: boolean;
}

export interface AddWatchlistStockRequest {
  notes?: string;
  sortOrder?: number;
}
