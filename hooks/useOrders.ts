import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createOrder,
  getOrderByBuyerId,
  getOrderById,
  getOrderBySellerId,
  getOrdersByStoreId,
  updateOrder,
} from "@/clients/orderClient";
import Toast from "react-native-toast-message";
import { router } from "expo-router";
import {
  OrderCreateInteraction,
  OrderUpdateInteraction,
} from "@/models/orders";

export function useOrderById(orderId: string) {
  return useQuery({
    queryKey: ["order", orderId],
    queryFn: () => getOrderById(orderId),
    enabled: Boolean(orderId),
  });
}

export function useOrderByBuyerId() {
  return useQuery({
    queryKey: ["orders", "buyer"],
    queryFn: () => getOrderByBuyerId(),
  });
}

export function useOrderBySellerId() {
  return useQuery({
    queryKey: ["orders", "seller"],
    queryFn: () => getOrderBySellerId(),
  });
}

export function useOrdersByStoreId(storeId: string) {
  return useQuery({
    queryKey: ["orders", storeId],
    queryFn: () => getOrdersByStoreId(storeId),
  });
}

export function useOrderCreate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: OrderCreateInteraction) => createOrder(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Order created successfully!",
      });
    //   router.push("/(v-tabs)/profile");
    },
    onError: (error) => {
      console.error("Order create error:", error);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
    //   router.push("/(v-tabs)/profile");
    },
  });
}

export function useOrderUpdate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      orderId,
      request,
    }: {
      orderId: string;
      request: OrderUpdateInteraction;
    }) => updateOrder(orderId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Order updated successfully!",
      });
    //   router.push("/(v-tabs)/profile");
    },
    onError: (error) => {
      console.error("Order update error:", error);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
    //   router.push("/(v-tabs)/profile");
    },
  });
}
