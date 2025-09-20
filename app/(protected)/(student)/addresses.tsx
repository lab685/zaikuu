import { ThemedText } from "@/components/theme/ThemedText";
import { ThemedView } from "@/components/theme/ThemedView";
import { Colors } from "@/constants/Colors";
import {
  useAddressByUserId,
  useAddressUpdate,
  useDeleteAddress,
} from "@/hooks/useAddress";
import { showErrorToast, showSuccessToast } from "@/lib/toastUtils";
import { Address } from "@/models/addressModel";
import { router } from "expo-router";
import React from "react";
import {
  Alert,
  FlatList,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AddressesScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const { data: addresses, isLoading } = useAddressByUserId();
  const { mutateAsync: deleteAddress } = useDeleteAddress();
  const { mutateAsync: updateAddress } = useAddressUpdate();

  const handleDeleteAddress = (address: any) => {
    Alert.alert(
      "Delete Address",
      `Are you sure you want to delete "${address.address_name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAddress(address.id);
              showSuccessToast("Success", "Address deleted successfully!");
            } catch (error) {
              showErrorToast("Error", "Failed to delete address");
            }
          },
        },
      ]
    );
  };

  const handleSetDefault = async (address: any) => {
    try {
      await updateAddress({
        addressId: address.id,
        request: { is_default: true },
      });
      showSuccessToast("Success", "Default address updated!");
    } catch (error) {
      showErrorToast("Error", "Failed to update default address");
    }
  };

  const renderAddressItem = ({ item }: { item: Address }) => (
    <ThemedView className="rounded-2xl p-4 mb-3 border border-gray-200 dark:border-gray-700">
      <View className="flex-row justify-between items-start mb-2">
        <View className="flex-1">
          <View className="flex-row items-center mb-1">
            <ThemedText type="defaultSemiBold">{item.name}</ThemedText>
            {item.is_default && (
              <View className="ml-2 bg-green-500 px-2 py-1 rounded-full">
                <ThemedText className="text-white text-xs">Default</ThemedText>
              </View>
            )}
          </View>
          <ThemedText className="opacity-70 text-sm">
            {item.address.street}, {item.address.landmark}, {item.address.city}
          </ThemedText>
        </View>
      </View>

      <View className="flex-row justify-between items-center mt-3">
        <View className="flex-row gap-x-3">
          <TouchableOpacity
            onPress={() =>
              router.push("/address-form", {
                addressId: item.id,
              })
            }
          >
            <ThemedText className="text-blue-500 text-sm">Edit</ThemedText>
          </TouchableOpacity>

          {!item.is_default && (
            <TouchableOpacity onPress={() => handleSetDefault(item)}>
              <ThemedText className="text-green-500 text-sm">
                Set Default
              </ThemedText>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity onPress={() => handleDeleteAddress(item)}>
          <ThemedText className="text-red-500 text-sm">Delete</ThemedText>
        </TouchableOpacity>
      </View>
    </ThemedView>
  );

  if (!addresses) {
    return (
      <SafeAreaView className="flex-1">
        <ThemedView className="flex-1 justify-center items-center">
          <ThemedText>Please log in to manage your addresses</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <TouchableOpacity onPress={() => router.back()}>
            <ThemedText className="text-blue-500">Back</ThemedText>
          </TouchableOpacity>
          <ThemedText type="subtitle">Delivery Addresses</ThemedText>
          <TouchableOpacity onPress={() => router.push("/address-form")}>
            <ThemedText className="text-blue-500 font-semibold">Add</ThemedText>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View className="flex-1 px-4 pt-4">
          {isLoading ? (
            <View className="flex-1 justify-center items-center">
              <ThemedText>Loading addresses...</ThemedText>
            </View>
          ) : addresses.length === 0 ? (
            <View className="flex-1 justify-center items-center">
              <ThemedText className="text-center opacity-70 mb-4">
                No delivery addresses found.{"\n"}Add your first address to get
                started!
              </ThemedText>
              <TouchableOpacity
                onPress={() => router.push("/address-form")}
                className="bg-blue-500 px-6 py-3 rounded-lg"
              >
                <ThemedText className="text-white font-semibold">
                  Add Address
                </ThemedText>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              data={addresses}
              renderItem={renderAddressItem}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
            />
          )}
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}
