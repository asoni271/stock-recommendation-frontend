import { useCallback, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/core/auth/useAuth';
import { activityApi } from '@/features/activity/api/activityApi';
import type {
  RecordedActivityEntry,
  UserActivityRequest,
} from '@/features/activity/types/activity.types';
import { recommendationKeys } from '@/features/recommendations/hooks/useRecommendations';
import { generateUuid } from '@/shared/utils/uuid';

type LedgerListener = (entries: RecordedActivityEntry[]) => void;

let sessionEntries: RecordedActivityEntry[] = [];
const ledgerListeners = new Set<LedgerListener>();

const emitLedger = () => {
  const snapshot = [...sessionEntries];
  ledgerListeners.forEach((listener) => listener(snapshot));
};

export const activitySessionLedger = {
  getAll(): RecordedActivityEntry[] {
    return [...sessionEntries];
  },
  append(entry: RecordedActivityEntry): void {
    sessionEntries = [entry, ...sessionEntries].slice(0, 50);
    emitLedger();
  },
  clear(): void {
    sessionEntries = [];
    emitLedger();
  },
  subscribe(listener: LedgerListener): () => void {
    ledgerListeners.add(listener);
    return () => {
      ledgerListeners.delete(listener);
    };
  },
};

export function useActivityLedger(): RecordedActivityEntry[] {
  const [entries, setEntries] = useState<RecordedActivityEntry[]>(() =>
    activitySessionLedger.getAll(),
  );

  useEffect(() => {
    const unsubscribe = activitySessionLedger.subscribe(setEntries);
    return unsubscribe;
  }, []);

  return entries;
}

const RECOMMENDATION_SIGNAL_TYPES = new Set([
  'STOCK_VIEWED',
  'STOCK_COMPARED',
  'WATCHLIST_ADDED',
]);

export function useActivityTracker() {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const track = useCallback(
    async (
      payload: UserActivityRequest,
      options?: { silent?: boolean },
    ): Promise<RecordedActivityEntry | null> => {
      if (!isAuthenticated) {
        return null;
      }
      const enrichedPayload: UserActivityRequest = {
        eventId: payload.eventId ?? generateUuid(),
        occurredAt: payload.occurredAt ?? new Date().toISOString(),
        ...payload,
      };
      try {
        const entry = await activityApi.recordActivity(enrichedPayload);
        activitySessionLedger.append(entry);
        if (
          RECOMMENDATION_SIGNAL_TYPES.has(
            entry.activity.activityType.toUpperCase(),
          )
        ) {
          void queryClient.invalidateQueries({
            queryKey: recommendationKeys.all,
          });
        }
        return entry;
      } catch (error) {
        if (options?.silent) {
          return null;
        }
        throw error;
      }
    },
    [isAuthenticated, queryClient],
  );

  return { track };
}
