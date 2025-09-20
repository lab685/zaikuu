import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createProduct,
  deleteProduct,
  getAllProducts,
  getProductById,
  getProductByUserId,
  getProductsByCategory,
  getProductsByStoreId,
  toggleProductAvailability,
  updateProduct,
} from "@/clients/productClient";
import Toast from "react-native-toast-message";
import { router } from "expo-router";
import { ProductUpdateInteraction } from "@/models/productModel";

export function useProductById(productId: string) {
  return useQuery({
    queryKey: ["product", productId],
    queryFn: () => getProductById(productId),
    enabled: Boolean(productId),
  });
}

export function useProductByUserId(userId: string) {
  return useQuery({
    queryKey: ["products", userId],
    queryFn: () => getProductByUserId(userId),
    enabled: Boolean(userId),
  });
}

export function useProductsByStoreId(storeId: string) {
  return useQuery({
    queryKey: ["products", storeId],
    queryFn: () => getProductsByStoreId(storeId),
    enabled: Boolean(storeId),
  });
}

export function useProductCreate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: any) => createProduct(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Product created successfully!",
      });
      router.push("/(v-tabs)/profile");
    },
    onError: (error) => {
      console.error("Product create error:", error);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
      router.push("/(v-tabs)/profile");
    },
  });
}

export function useProductUpdate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      productId,
      request,
    }: {
      productId: string;
      request: ProductUpdateInteraction;
    }) => updateProduct(productId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Product updated successfully!",
      });
      router.push("/(v-tabs)/profile");
    },
    onError: (error) => {
      console.error("Product update error:", error);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
      router.push("/(v-tabs)/profile");
    },
  });
}

export function useGetAllProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: getAllProducts,
  });
}

export function useGetProductsByCategory(category: number) {
  return useQuery({
    queryKey: ["products", category],
    queryFn: () => getProductsByCategory(category),
    enabled: Boolean(category),
  });
}

export function useProductDelete() {
  return useMutation({
    mutationFn: (productId: string) => deleteProduct(productId),
    onSuccess: () => {
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Product deleted successfully!",
      });
    },
    onError: (error) => {
      console.error("Product delete error:", error);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
    },
  });
}

export function useProductToggleAvailability() {
  return useMutation({
    mutationFn: (productId: string) => toggleProductAvailability(productId),
    onSuccess: () => {
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Product availability updated!",
      });
    },
    onError: (error) => {
      console.error("Product toggle availability error:", error);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
    },
  });
}
