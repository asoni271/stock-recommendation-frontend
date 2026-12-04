export const ACTIVITY_TYPES = [
  'STOCK_VIEWED',
  'STOCK_SEARCHED',
  'CHART_VIEWED',
  'STOCK_COMPARED',
  'WATCHLIST_ADDED',
  'WATCHLIST_REMOVED',
  'ALERT_CREATED',
] as const;

export type ActivityTypeCode = (typeof ACTIVITY_TYPES)[number];

export interface UserActivityRequest {
  eventId?: string;
  stockId?: string | null;
  activityType: ActivityTypeCode | string;
  occurredAt?: string;
  metadata?: Record<string, unknown>;
}

export interface UserActivityResponse {
  id: string;
  userId: string;
  stockId?: string;
  stockSymbol?: string;
  activityType: string;
  weight?: number;
  eventId: string;
  occurredAt: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface RecordedActivityEntry {
  activity: UserActivityResponse;
  idempotentReplay: boolean;
  httpStatus: number;
  recordedAtClient: string;
}
