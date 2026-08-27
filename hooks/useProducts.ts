// ==================================================================
// PRODUCTS HOOKS WITH REALTIME
// ==================================================================

import { productsClient } from "@/api/products/ProductsClient";
import { ProductCategoryEnum } from "@/models/enums";
import type {
  CreateProductRequest,
  ProductSearchFilters,
  UpdateProductRequest,
} from "@/models/productsModels";
import { realtimeService } from "@/utils/realtimeService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

export function useProducts(filters?: ProductSearchFilters) {
  return useQuery({
    queryKey: ["products", "list", filters],
    queryFn: () => productsClient.getProducts(filters),
  });
}

export function useProduct(productId: string | undefined, userId?: string) {
  return useQuery({
    queryKey: ["products", productId, { userId }],
    queryFn: () => productsClient.getProductById(productId as string, userId),
    enabled: Boolean(productId),
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      storeId,
      data,
    }: {
      storeId: string;
      data: CreateProductRequest;
    }) => productsClient.createProduct(storeId, data),
    onSuccess: (data) => {
      queryClient.setQueryData(["products", data.id], data);
      queryClient.invalidateQueries({ queryKey: ["products", "list"] });
      queryClient.invalidateQueries({
        queryKey: ["products", "store", data.store_id],
      });
      queryClient.invalidateQueries({ queryKey: ["stores", data.store_id] });
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      productId,
      data,
    }: {
      productId: string;
      data: UpdateProductRequest;
    }) => productsClient.updateProduct(productId, data),
    onSuccess: (data) => {
      queryClient.setQueryData(["products", data.id], data);
      queryClient.invalidateQueries({ queryKey: ["products", "list"] });
      queryClient.invalidateQueries({
        queryKey: ["products", "store", data.store_id],
      });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (productId: string) => productsClient.deleteProduct(productId),
    onSuccess: (_, productId) => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.removeQueries({ queryKey: ["products", productId] });
    },
  });
}

export function useProductsByStore(storeId: string) {
  const queryClient = useQueryClient();

  // Set up realtime subscription for product availability changes
  useEffect(() => {
    if (!storeId) return;

    const unsubscribe = realtimeService.subscribeToProductAvailability(
      storeId,
      (payload) => {
        console.log("[Realtime] Product availability update:", payload);

        // Invalidate queries to refetch data
        queryClient.invalidateQueries({
          queryKey: ["products", "store", storeId],
        });
        queryClient.invalidateQueries({
          queryKey: ["products", "list"],
        });
      }
    );

    return () => {
      unsubscribe();
    };
  }, [storeId, queryClient]);

  return useQuery({
    queryKey: ["products", "store", storeId],
    queryFn: () => productsClient.getProductsByStore(storeId),
    enabled: !!storeId,
  });
}

export function useUploadProductImages() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, files }: { productId: string; files: File[] }) =>
      productsClient.uploadProductImages(productId, files),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["products", variables.productId],
      });
    },
  });
}

export function useDeleteProductImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      productId,
      imageUrl,
    }: {
      productId: string;
      imageUrl: string;
    }) => productsClient.deleteProductImage(productId, imageUrl),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["products", variables.productId],
      });
    },
  });
}

export function useProductCategories() {
  return useQuery({
    queryKey: ["products", "categories"],
    queryFn: () => productsClient.getCategories(),
  });
}

export function useTrendingProducts(limit?: number) {
  return useQuery({
    queryKey: ["products", "trending", limit],
    queryFn: () => productsClient.getTrendingProducts(limit),
  });
}

export function usePromotedProducts(limit?: number) {
  return useQuery({
    queryKey: ["products", "promoted", limit],
    queryFn: () => productsClient.getPromotedProducts(limit),
  });
}

export function useToggleProductAvailability() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (productId: string) =>
      productsClient.toggleAvailability(productId),
    onSuccess: (data) => {
      queryClient.setQueryData(["products", data.id], data);
      queryClient.invalidateQueries({ queryKey: ["products", "list"] });
      queryClient.invalidateQueries({
        queryKey: ["products", "store", data.store_id],
      });
    },
  });
}

export function useProductStats(productId: string) {
  return useQuery({
    queryKey: ["products", productId, "stats"],
    queryFn: () => productsClient.getProductStats(productId),
    enabled: !!productId,
  });
}

export function useSearchProducts(
  query: string,
  filters?: Omit<ProductSearchFilters, "query">
) {
  return useQuery({
    queryKey: ["products", "search", query, filters],
    queryFn: () => productsClient.searchProducts(query, filters),
    enabled: !!query,
  });
}

export function useBulkUpdateAvailability() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      productIds,
      isAvailable,
    }: {
      productIds: string[];
      isAvailable: boolean;
    }) => productsClient.bulkUpdateAvailability(productIds, isAvailable),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useBulkDeleteProducts() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (productIds: string[]) =>
      productsClient.bulkDeleteProducts(productIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useBulkUpdatePromotion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      productIds,
      isPromoted,
    }: {
      productIds: string[];
      isPromoted: boolean;
    }) => productsClient.bulkUpdatePromotion(productIds, isPromoted),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useBulkUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      productIds,
      category,
    }: {
      productIds: string[];
      category: ProductCategoryEnum;
    }) => productsClient.bulkUpdateCategory(productIds, category),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}
