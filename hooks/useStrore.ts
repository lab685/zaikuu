import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createStore,
  getStoreById,
  getStoreByUserId,
  updateStore,
} from "@/clients/storeClient";
import Toast from "react-native-toast-message";
import { router } from "expo-router";
import { StoreUpdateInteraction } from "@/models/storeModel";

export function useStoreById(storeId: string) {
  return useQuery({
    queryKey: ["store", storeId],
    queryFn: () => getStoreById(storeId),
    enabled: Boolean(storeId),
  });
}

export function useStoreByUserId() {
  return useQuery({
    queryKey: ["stores"],
    queryFn: getStoreByUserId,
  });
}

export function useStoreCreate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: any) => createStore(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stores"] });
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Store created successfully!",
      });
      router.push("/(v-tabs)/profile");
    },
    onError: (error) => {
      console.error("Store create error:", error);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
      router.push("/(v-tabs)/profile");
    },
  });
}

export function useStoreUpdate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      storeId,
      request,
    }: {
      storeId: string;
      request: StoreUpdateInteraction;
    }) => updateStore(storeId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stores"] });
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Store updated successfully!",
      });
      router.push("/(v-tabs)/profile");
    },
    onError: (error) => {
      console.error("Store update error:", error);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
      router.push("/(v-tabs)/profile");
    },
  });
}
