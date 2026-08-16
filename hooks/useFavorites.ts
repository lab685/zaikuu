// ==================================================================
// FAVORITES HOOKS
// ==================================================================

import { favoritesClient } from "@/api/favorites/FavouritesClient";
import { CreateFavoriteRequest } from "@/models/request";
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
    }) =>
      favoritesClient.removeFromFavoritesByItem(userId, storeId, productId),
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
    },
  });
}
