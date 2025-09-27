// ==================================================================
// STORES HOOKS
// ==================================================================

import { storesClient } from "@/api/stores/client";
import type {
  CreateStoreRequest,
  StoreSearchFilters,
  UpdateStoreRequest,
} from "@/api/stores/interfaces";
import { storeQueries } from "@/database/queries/stores";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useStores(filters?: StoreSearchFilters) {
  return useQuery({
    queryKey: ["stores", "list", filters],
    queryFn: () => storesClient.getStores(filters),
  });
}

export function useStore(storeId: string, userId?: string) {
  return useQuery({
    queryKey: ["stores", storeId, { userId }],
    queryFn: () => storesClient.getStoreById(storeId, userId),
    enabled: !!storeId,
  });
}

export function useCreateStore() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      data,
    }: {
      userId: string;
      data: CreateStoreRequest;
    }) => storesClient.createStore(userId, data),
    onSuccess: (data) => {
      queryClient.setQueryData(["stores", data.id], data);
      queryClient.setQueryData(["stores", "user", data.user_id], data);
      queryClient.invalidateQueries({ queryKey: ["stores", "list"] });
    },
  });
}

export function useUpdateStore() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      storeId,
      data,
    }: {
      storeId: string;
      data: UpdateStoreRequest;
    }) => storesClient.updateStore(storeId, data),
    onSuccess: (data) => {
      queryClient.setQueryData(["stores", data.id], data);
      queryClient.invalidateQueries({ queryKey: ["stores", "list"] });
      queryClient.invalidateQueries({ queryKey: ["stores", "user"] });
    },
  });
}

export function useStoreByUser(userId: string | undefined | null) {
  return useQuery({
    queryKey: ["stores", "user", userId],
    queryFn: () => storesClient.getStoreByUserId(userId as string),
    enabled: Boolean(userId),
  });
}

export function useUploadStoreImages() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ storeId, files }: { storeId: string; files: File[] }) =>
      storesClient.uploadStoreImages(storeId, files),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["stores", variables.storeId],
      });
      queryClient.invalidateQueries({ queryKey: ["stores", "user"] });
    },
  });
}

export function useDeleteStoreImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      storeId,
      imageUrl,
    }: {
      storeId: string;
      imageUrl: string;
    }) => storesClient.deleteStoreImage(storeId, imageUrl),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["stores", variables.storeId],
      });
      queryClient.invalidateQueries({
        queryKey: ["stores", "user"],
      });
    },
  });
}

export function useStoreStats(storeId: string) {
  return useQuery({
    queryKey: ["stores", storeId, "stats"],
    queryFn: () => storesClient.getStoreStats(storeId),
    enabled: !!storeId,
  });
}

export function useStoresByLocation(
  latitude: number,
  longitude: number,
  radiusKm?: number
) {
  return useQuery({
    queryKey: ["stores", "location", { latitude, longitude, radiusKm }],
    queryFn: () =>
      storesClient.searchStoresByLocation(latitude, longitude, radiusKm),
    enabled: !!latitude && !!longitude,
  });
}

export function useSearchStores(filters: StoreSearchFilters) {
  return useQuery({
    queryKey: ["stores", "search", filters],
    queryFn: () => storesClient.getStores(filters),
    enabled: !!filters.query || !!filters.category,
  });
}
