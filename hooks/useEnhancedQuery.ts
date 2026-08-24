// ==================================================================
// ENHANCED REACT QUERY HOOKS WITH ERROR HANDLING AND OFFLINE SUPPORT
// ==================================================================

import { ErrorHandler, handleQueryError } from "@/utils/errorHandler";
import { offlineManager } from "@/utils/offlineManager";
import { showInfoToast, showSuccessToast } from "@/utils/toastUtils";
import {
  useMutation,
  UseMutationOptions,
  useQuery,
  useQueryClient,
  UseQueryOptions,
} from "@tanstack/react-query";
import React from "react";

/**
 * Enhanced useQuery with error handling and offline support
 */
export function useEnhancedQuery<TData = unknown, TError = unknown>(
  options: UseQueryOptions<TData, TError> & {
    errorMessage?: string;
    offlineKey?: string;
    cacheTTL?: number; // Cache TTL in minutes
  }
) {
  const { errorMessage, offlineKey, cacheTTL = 60, ...queryOptions } = options;

  return useQuery({
    ...queryOptions,
    queryFn: async (context) => {
      try {
        // Check if offline and we have cached data
        if (!offlineManager.isDeviceOnline() && offlineKey) {
          // Allow stale data as a last resort while offline
          const cachedData = await offlineManager.getCachedData<TData>(
            offlineKey,
            true
          );
          if (cachedData) {
            return cachedData;
          }
        }

        // Execute the original query function
        const result = await (queryOptions.queryFn as any)?.(context);

        // Cache the result if offline key is provided
        if (offlineKey && result) {
          await offlineManager.cacheData(offlineKey, result, cacheTTL);
        }

        return result;
      } catch (error) {
        // Handle error with custom message
        handleQueryError(error, errorMessage || "Failed to fetch data");
        throw error;
      }
    },
    retry: (failureCount, error) => {
      // Don't retry if offline
      if (!offlineManager.isDeviceOnline()) {
        return false;
      }

      // Custom retry logic
      if (queryOptions.retry !== undefined) {
        if (typeof queryOptions.retry === "function") {
          return queryOptions.retry(failureCount, error);
        }
        if (typeof queryOptions.retry === "number") {
          return failureCount < queryOptions.retry;
        }
        return queryOptions.retry;
      }

      // Default: retry up to 3 times with exponential backoff
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => {
      // Exponential backoff: 1s, 2s, 4s
      return Math.min(1000 * 2 ** attemptIndex, 30000);
    },
  });
}

/**
 * Enhanced useMutation with error handling and offline support
 */
export function useEnhancedMutation<
  TData = unknown,
  TError = unknown,
  TVariables = void,
>(
  options: UseMutationOptions<TData, TError, TVariables> & {
    successMessage?: string;
    errorMessage?: string;
    offlineAction?: string;
    optimisticUpdate?: (variables: TVariables) => void;
    rollbackUpdate?: (variables: TVariables) => void;
  }
) {
  const queryClient = useQueryClient();
  const wasQueuedRef = React.useRef(false);
  const {
    successMessage,
    errorMessage,
    offlineAction,
    optimisticUpdate,
    rollbackUpdate,
    ...mutationOptions
  } = options;

  return useMutation({
    ...mutationOptions,
    mutationFn: async (variables) => {
      wasQueuedRef.current = false;

      // If offline and offline action is specified, queue the action
      if (!offlineManager.isDeviceOnline() && offlineAction) {
        await offlineManager.queueOfflineAction(offlineAction, variables);

        // Apply optimistic update
        optimisticUpdate?.(variables);

        wasQueuedRef.current = true;

        // Return a placeholder result (onSuccess treats this specially)
        return {} as TData;
      }

      // Execute the original mutation
      return await (mutationOptions.mutationFn as any)?.(variables);
    },
    onSuccess: (data, variables, onMutateResult, context) => {
      if (wasQueuedRef.current) {
        // Queued for later sync - don't claim success and don't run the
        // original onSuccess (the placeholder result would poison caches)
        showInfoToast(
          "Saved offline",
          "Your change will be synced when you're back online."
        );
        return;
      }

      // Show success message
      if (successMessage) {
        showSuccessToast(successMessage);
      }

      // Call original onSuccess
      mutationOptions.onSuccess?.(data, variables, onMutateResult, context);
    },
    onError: (error, variables, onMutateResult, context) => {
      // Handle error
      const message = errorMessage || "Operation failed";
      ErrorHandler.handle(error, message);

      // Rollback optimistic update if needed
      if (rollbackUpdate) {
        rollbackUpdate(variables);
      }

      // Call original onError
      mutationOptions.onError?.(error, variables, onMutateResult, context);
    },
  });
}

/**
 * Hook for managing loading states across multiple queries
 */
export function useLoadingState(queryKeys: string[][]) {
  const queryClient = useQueryClient();

  const isLoading = queryKeys.some((key) => {
    const query = queryClient.getQueryState(key);
    return query?.status === "pending";
  });

  const hasError = queryKeys.some((key) => {
    const query = queryClient.getQueryState(key);
    return query?.status === "error";
  });

  const refetchAll = () => {
    queryKeys.forEach((key) => {
      queryClient.invalidateQueries({ queryKey: key });
    });
  };

  return {
    isLoading,
    hasError,
    refetchAll,
  };
}

/**
 * Hook for optimistic updates with rollback
 */
export function useOptimisticUpdate<T>(queryKey: string[]) {
  const queryClient = useQueryClient();

  const updateOptimistically = (updater: (old: T | undefined) => T) => {
    const previousData = queryClient.getQueryData<T>(queryKey);

    queryClient.setQueryData<T>(queryKey, updater);

    return () => {
      queryClient.setQueryData<T>(queryKey, previousData);
    };
  };

  return { updateOptimistically };
}

/**
 * Hook for infinite queries with enhanced error handling
 */
export function useEnhancedInfiniteQuery<TData = unknown, TError = unknown>(
  options: any & {
    errorMessage?: string;
    offlineKey?: string;
  }
) {
  const { errorMessage, offlineKey, ...queryOptions } = options;

  return useQuery({
    ...queryOptions,
    queryFn: async (context) => {
      try {
        const result = await queryOptions.queryFn(context);

        // Cache pages if offline key is provided
        if (offlineKey && result) {
          await offlineManager.cacheData(
            `${offlineKey}_page_${context.pageParam || 0}`,
            result
          );
        }

        return result;
      } catch (error) {
        handleQueryError(error, errorMessage || "Failed to load more data");
        throw error;
      }
    },
  });
}

/**
 * Hook for background sync when coming back online
 */
export function useOfflineSync() {
  const queryClient = useQueryClient();

  React.useEffect(() => {
    const unsubscribe = offlineManager.addNetworkListener((isOnline) => {
      if (isOnline) {
        // Refetch all queries when coming back online
        queryClient.invalidateQueries();
      }
    });

    return unsubscribe;
  }, [queryClient]);

  const syncNow = () => {
    if (offlineManager.isDeviceOnline()) {
      queryClient.invalidateQueries();
    }
  };

  const pendingActions = offlineManager.getPendingActionsCount();

  return {
    isOnline: offlineManager.isDeviceOnline(),
    pendingActions,
    syncNow,
  };
}

/**
 * Hook for prefetching data
 */
export function usePrefetch() {
  const queryClient = useQueryClient();

  const prefetchQuery = async <TData>(
    queryKey: string[],
    queryFn: () => Promise<TData>,
    staleTime: number = 5 * 60 * 1000 // 5 minutes
  ) => {
    await queryClient.prefetchQuery({
      queryKey,
      queryFn,
      staleTime,
    });
  };

  return { prefetchQuery };
}

/**
 * Hook for managing query cache
 */
export function useQueryCache() {
  const queryClient = useQueryClient();

  const clearCache = (queryKey?: string[]) => {
    if (queryKey) {
      queryClient.removeQueries({ queryKey });
    } else {
      queryClient.clear();
    }
  };

  const getCacheSize = () => {
    const cache = queryClient.getQueryCache();
    return cache.getAll().length;
  };

  const invalidateAll = () => {
    queryClient.invalidateQueries();
  };

  return {
    clearCache,
    getCacheSize,
    invalidateAll,
  };
}
