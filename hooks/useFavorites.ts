// ==================================================================
// FAVORITES HOOKS
// ==================================================================

import { favoritesClient } from "@/api/favorites/FavouritesClient";
import { CreateFavoriteRequest } from "@/models/request";
import type { UserFavorite } from "@/models/usersModels";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// Get all favorites for user
export function useUserFavoritesList(userId: string | undefined | null) {
  return useQuery({
    queryKey: ["favorites", "all", userId],
    queryFn: () => favoritesClient.getUserFavorites(userId as string),
    enabled: Boolean(userId),
  });
}

// Get favorite stores for user
export function useFavoriteStores(userId: string | undefined | null) {
  return useQuery({
    queryKey: ["favorites", "stores", userId],
    queryFn: () => favoritesClient.getFavoriteStores(userId as string),
    enabled: Boolean(userId),
  });
}

// Get favorite products for user
export function useFavoriteProducts(userId: string | undefined | null) {
  return useQuery({
    queryKey: ["favorites", "products", userId],
    queryFn: () => favoritesClient.getFavoriteProducts(userId as string),
    enabled: Boolean(userId),
  });
}

// Check if item is favorited
export function useCheckIfFavorited(
  userId: string | undefined | null,
  storeId?: string,
  productId?: string
) {
  return useQuery({
    queryKey: ["favorites", "check", userId, { storeId, productId }],
    queryFn: () =>
      favoritesClient.checkIfFavorited(userId as string, storeId, productId),
    enabled: Boolean(userId) && (Boolean(storeId) || Boolean(productId)),
  });
}

// Get favorite statistics
export function useFavoriteStats(userId: string | undefined | null) {
  return useQuery({
    queryKey: ["favorites", "stats", userId],
    queryFn: () => favoritesClient.getFavoriteStats(userId as string),
    enabled: Boolean(userId),
  });
}

// Add to favorites
export function useAddToFavorites() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      favorite,
    }: {
      userId: string;
      favorite: CreateFavoriteRequest;
    }) => favoritesClient.addToFavorites(userId, favorite),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["favorites"],
      });
      queryClient.invalidateQueries({
        queryKey: ["users", variables.userId, "favorites"],
      });
      if (variables.favorite.store_id) {
        queryClient.invalidateQueries({
          queryKey: ["stores", variables.favorite.store_id],
        });
      }
      if (variables.favorite.product_id) {
        queryClient.invalidateQueries({
          queryKey: ["products", variables.favorite.product_id],
        });
      }
    },
  });
}

// Remove from favorites
export function useRemoveFromFavorites() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (favoriteId: string) =>
      favoritesClient.removeFromFavorites(favoriteId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["favorites"],
      });
      queryClient.invalidateQueries({
        queryKey: ["users"],
      });
      queryClient.invalidateQueries({
        queryKey: ["stores"],
      });
      queryClient.invalidateQueries({
        queryKey: ["products"],
      });
    },
  });
}

// Remove from favorites by item
export function useRemoveFromFavoritesByItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      storeId,
      productId,
    }: {
      userId: string;
      storeId?: string;
      productId?: string;
    }) => favoritesClient.removeFromFavoritesByItem(userId, storeId, productId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["favorites"],
      });
      queryClient.invalidateQueries({
        queryKey: ["users", variables.userId],
      });
      if (variables.storeId) {
        queryClient.invalidateQueries({
          queryKey: ["stores", variables.storeId],
        });
      }
      if (variables.productId) {
        queryClient.invalidateQueries({
          queryKey: ["products", variables.productId],
        });
      }
    },
  });
}

// Toggle favorite
export function useToggleFavorite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      storeId,
      productId,
    }: {
      userId: string;
      storeId?: string;
      productId?: string;
    }) => favoritesClient.toggleFavorite(userId, storeId, productId),
    onMutate: async ({ userId, storeId, productId }) => {
      const checkKey = ["favorites", "check", userId, { storeId, productId }];
      const previousCheck = queryClient.getQueryData<UserFavorite | null>(
        checkKey
      );
      const isRemoving = !!previousCheck;

      // Snapshot every favorites list cache for rollback
      const listKeys = [
        ["favorites", "all", userId],
        ["favorites", "stores", userId],
        ["favorites", "products", userId],
      ] as const;
      const snapshots = listKeys.map((key) => ({
        key,
        data: queryClient.getQueryData(key),
      }));

      await queryClient.cancelQueries({ queryKey: ["favorites"] });

      if (isRemoving) {
        // Optimistically remove the favorite everywhere
        for (const { key } of snapshots) {
          const list = queryClient.getQueryData<UserFavorite[]>(key);
          if (list) {
            queryClient.setQueryData(
              key,
              list.filter((favorite) => {
                if (previousCheck.id && favorite.id === previousCheck.id) {
                  return false;
                }
                if (storeId) return favorite.store_id !== storeId;
                if (productId) return favorite.product_id !== productId;
                return true;
              })
            );
          }
        }
        queryClient.setQueryData(checkKey, null);
      } else {
        // Optimistically add a placeholder favorite
        const placeholder = {
          id: `optimistic-${Date.now()}`,
          user_id: userId,
          store_id: storeId ?? null,
          product_id: productId ?? null,
          created_at: new Date().toISOString(),
        } as UserFavorite;

        for (const { key } of snapshots) {
          const isStoreList = key[1] === "stores";
          const isProductList = key[1] === "products";
          if (isStoreList && !storeId) continue;
          if (isProductList && !productId) continue;

          const list = queryClient.getQueryData<UserFavorite[]>(key);
          queryClient.setQueryData(key, [placeholder, ...(list || [])]);
        }
        queryClient.setQueryData(checkKey, placeholder);
      }

      return { checkKey, snapshots, previousCheck };
    },
    onError: (_error, _variables, context) => {
      if (!context) return;

      restoreFavoritesCaches(queryClient, context.snapshots);
      queryClient.setQueryData(context.checkKey, context.previousCheck);
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["favorites"],
      });
      queryClient.invalidateQueries({
        queryKey: ["users", variables.userId],
      });
      if (variables.storeId) {
        queryClient.invalidateQueries({
          queryKey: ["stores", variables.storeId],
        });
      }
      if (variables.productId) {
        queryClient.invalidateQueries({
          queryKey: ["products", variables.productId],
        });
      }

      // Keep the per-item check cache in sync with the server result
      queryClient.setQueryData(
        [
          "favorites",
          "check",
          variables.userId,
          { storeId: variables.storeId, productId: variables.productId },
        ],
        data.favorited ? (data.favorite ?? null) : null
      );
    },
  });
}

function restoreFavoritesCaches(
  queryClient: ReturnType<typeof useQueryClient>,
  snapshots: { key: readonly unknown[]; data: unknown }[]
) {
  for (const snapshot of snapshots) {
    queryClient.setQueryData(snapshot.key, snapshot.data);
  }
}
