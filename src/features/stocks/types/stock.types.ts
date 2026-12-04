export type MarketCapCategory = 'LARGE' | 'MID' | 'SMALL';

export type StockSortField =
  | 'symbol'
  | 'companyName'
  | 'marketCap'
  | 'marketCapCategory'
  | 'active'
  | 'createdAt'
  | 'updatedAt';

export type SortDirection = 'asc' | 'desc';

export interface ExchangeDto {
  id: string;
  code: string;
  name: string;
  country?: string;
  timezone?: string;
}

export interface SectorDto {
  id: string;
  name: string;
  description?: string;
}

export interface IndustryDto {
  id: string;
  name: string;
  description?: string;
}

export interface StockMetadataDto {
  website?: string;
  description?: string;
  logoUrl?: string;
  listingDate?: string;
  metadata?: Record<string, unknown>;
}

export interface StockQuoteDto {
  lastPrice?: number;
  openPrice?: number;
  highPrice?: number;
  lowPrice?: number;
  previousClose?: number;
  priceChange?: number;
  priceChangePercent?: number;
  volume?: number;
  lastUpdatedAt?: string;
}

export interface StockResponse {
  id: string;
  symbol: string;
  companyName: string;
  instrumentKey?: string;
  isin?: string;
  marketCap?: number;
  marketCapCategory?: MarketCapCategory;
  active: boolean;
  exchange?: ExchangeDto;
  sector?: SectorDto;
  industry?: IndustryDto;
}

export interface StockDetailResponse extends StockResponse {
  metadata?: StockMetadataDto;
  quote?: StockQuoteDto;
  createdAt: string;
  updatedAt: string;
}

export interface StockQueryParams {
  page?: number;
  size?: number;
  sortBy?: StockSortField;
  sortDir?: SortDirection;
  active?: boolean;
  keyword?: string;
  exchangeCode?: string;
  sectorId?: string;
}
