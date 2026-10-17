// ==================================================================
// DEALS HOOKS
// ==================================================================

import { dealsClient } from "@/api/deals/DealsClient";
import type {
  CreateDealCampaignRequest,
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
    mutationFn: (request: CreateDealCampaignRequest) =>
      dealsClient.createDeal(request),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["deals", "store", variables.storeId],
      });
      queryClient.invalidateQueries({
        queryKey: ["deals", "stats", variables.storeId],
      });
      // Student surfaces read deal prices through product queries
      queryClient.invalidateQueries({ queryKey: ["products"] });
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
      // Student surfaces read deal prices through product queries
      queryClient.invalidateQueries({ queryKey: ["products"] });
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
      // Student surfaces read deal prices through product queries
      queryClient.invalidateQueries({ queryKey: ["products"] });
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
      // Student surfaces read deal prices through product queries
      queryClient.invalidateQueries({ queryKey: ["products"] });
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
