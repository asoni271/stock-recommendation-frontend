import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/core/auth/useAuth';
import { recommendationKeys } from '@/features/recommendations/hooks/useRecommendations';
import { watchlistsApi } from '@/features/watchlists/api/watchlistsApi';
import type {
  AddWatchlistStockRequest,
  CreateWatchlistRequest,
} from '@/features/watchlists/types/watchlist.types';

export const watchlistKeys = {
  all: ['watchlists'] as const,
  lists: () => [...watchlistKeys.all, 'list'] as const,
  detail: (id: string) => [...watchlistKeys.all, 'detail', id] as const,
};

export function useUserWatchlists(enabledOverride?: boolean) {
  const { isAuthenticated } = useAuth();
  const enabled = enabledOverride ?? isAuthenticated;

  return useQuery({
    queryKey: watchlistKeys.lists(),
    queryFn: () => watchlistsApi.getUserWatchlists(),
    enabled,
  });
}

export function useWatchlistDetails(watchlistId: string | null) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: watchlistKeys.detail(watchlistId ?? ''),
    queryFn: () => watchlistsApi.getWatchlistDetails(watchlistId!),
    enabled: isAuthenticated && Boolean(watchlistId),
  });
}

export function useCreateWatchlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateWatchlistRequest) =>
      watchlistsApi.createWatchlist(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: watchlistKeys.lists() });
    },
  });
}

export function useAddStockToWatchlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      watchlistId,
      stockId,
      payload,
    }: {
      watchlistId: string;
      stockId: string;
      payload?: AddWatchlistStockRequest;
    }) => watchlistsApi.addStockToWatchlist(watchlistId, stockId, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: watchlistKeys.lists() });
      void queryClient.invalidateQueries({
        queryKey: watchlistKeys.detail(variables.watchlistId),
      });
      void queryClient.invalidateQueries({
        queryKey: recommendationKeys.all,
      });
    },
  });
}

export function useRemoveStockFromWatchlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      watchlistId,
      stockId,
    }: {
      watchlistId: string;
      stockId: string;
    }) => watchlistsApi.removeStockFromWatchlist(watchlistId, stockId),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: watchlistKeys.lists() });
      void queryClient.invalidateQueries({
        queryKey: watchlistKeys.detail(variables.watchlistId),
      });
      void queryClient.invalidateQueries({
        queryKey: recommendationKeys.all,
      });
    },
  });
}
