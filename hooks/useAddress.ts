import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createAddress,
  deleteAddress,
  getAddressById,
  getAddressByUserId,
  updateAddress,
} from "@/clients/addressClient";
import Toast from "react-native-toast-message";
import { router } from "expo-router";
import {
  AddressCreateInteraction,
  AddressUpdateInteraction,
} from "@/models/addressModel";

export function useAddressById(addressId: string) {
  return useQuery({
    queryKey: ["address", addressId],
    queryFn: () => getAddressById(addressId),
    enabled: Boolean(addressId),
  });
}

export function useAddressByUserId() {
  return useQuery({
    queryKey: ["addresses"],
    queryFn: () => getAddressByUserId(),
  });
}

export function useAddressCreate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: AddressCreateInteraction) => createAddress(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Address created successfully!",
      });
      // router.push("/(v-tabs)/profile");
    },
    onError: (error) => {
      console.error("Address create error:", error);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
      // router.push("/(v-tabs)/profile");
    },
  });
}

export function useAddressUpdate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      addressId,
      request,
    }: {
      addressId: string;
      request: AddressUpdateInteraction;
    }) => updateAddress(addressId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Address updated successfully!",
      });
      // router.push("/(v-tabs)/profile");
    },
    onError: (error) => {
      console.error("Address update error:", error);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
      // router.push("/(v-tabs)/profile");
    },
  });
}

export function useDeleteAddress() {
  return useMutation({
    mutationFn: (addressId: string) => deleteAddress(addressId),
    onSuccess: () => {
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Address deleted successfully!",
      });
      router.push("/addresses");
    },
    onError: (error) => {
      console.error("Address delete error:", error);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
      router.push("/(v-tabs)/profile");
    },
  });
}
