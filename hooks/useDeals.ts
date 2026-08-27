// ==================================================================
// DEALS HOOKS
// ==================================================================

import { dealsClient } from "@/api/deals/DealsClient";
import type {
  CreateSpecialDealRequest,
  UpdateSpecialDealRequest,
} from "@/models/dealsModels";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useStoreDeals(storeId: string) {
  return useQuery({
    queryKey: ["deals", "store", storeId],
    queryFn: () => dealsClient.getStoreDeals(storeId),
    enabled: !!storeId,
  });
}

export function useActiveStoreDeals(storeId: string) {
  return useQuery({
    queryKey: ["deals", "store", storeId, "active"],
    queryFn: () => dealsClient.getActiveStoreDeals(storeId),
    enabled: !!storeId,
  });
}

export function useCreateDeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      storeId,
      data,
    }: {
      storeId: string;
      data: CreateSpecialDealRequest;
    }) => dealsClient.createDeal(storeId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["deals", "store", variables.storeId],
      });
      queryClient.invalidateQueries({
        queryKey: ["deals", "stats", variables.storeId],
      });
    },
  });
}

export function useUpdateDeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      dealId,
      data,
    }: {
      dealId: string;
      data: UpdateSpecialDealRequest;
    }) => dealsClient.updateDeal(dealId, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["deals", "store", data.store_id],
      });
      queryClient.invalidateQueries({
        queryKey: ["deals", "stats", data.store_id],
      });
    },
  });
}

export function useDeleteDeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ dealId, storeId }: { dealId: string; storeId: string }) =>
      dealsClient.deleteDeal(dealId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["deals", "store", variables.storeId],
      });
      queryClient.invalidateQueries({
        queryKey: ["deals", "stats", variables.storeId],
      });
    },
  });
}

export function useToggleDealStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ dealId, isActive }: { dealId: string; isActive: boolean }) =>
      dealsClient.toggleDealStatus(dealId, isActive),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["deals", "store", data.store_id],
      });
      queryClient.invalidateQueries({
        queryKey: ["deals", "stats", data.store_id],
      });
    },
  });
}

export function useDealStats(storeId: string) {
  return useQuery({
    queryKey: ["deals", "stats", storeId],
    queryFn: () => dealsClient.getDealStats(storeId),
    enabled: !!storeId,
  });
}

export function useDealsByProduct(productId: string) {
  return useQuery({
    queryKey: ["deals", "product", productId],
    queryFn: () => dealsClient.getDealsByProduct(productId),
    enabled: !!productId,
  });
}
