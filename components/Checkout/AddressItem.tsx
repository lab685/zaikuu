import { ThemedText } from "@/components/ThemedText";
import { DeliveryAddress } from "@/models/usersModels";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { TouchableOpacity, View } from "react-native";

interface AddressItemProps {
  address: DeliveryAddress;
  isSelected: boolean;
  onSelect: (addressId: string) => void;
}

export default function AddressItem({
  address,
  isSelected,
  onSelect,
}: AddressItemProps) {
  return (
    <TouchableOpacity
      onPress={() => onSelect(address.id)}
      className={`p-4 rounded-2xl border-2 mb-3 ${
        isSelected
          ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
          : "border-gray-200 dark:border-gray-700"
      }`}
    >
      <View className="flex-row items-start justify-between">
        <View className="flex-1">
          <View className="flex-row items-center mb-2">
            <ThemedText type="defaultSemiBold">
              {address.address_name}
            </ThemedText>
            {address.is_default && (
              <View className="ml-2 bg-primary-500 px-2 py-1 rounded-full">
                <ThemedText className="text-white text-xs">Default</ThemedText>
              </View>
            )}
          </View>
          <ThemedText className="text-sm opacity-70 mb-1">
            {address.full_address}
          </ThemedText>
        </View>

        <View
          className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
            isSelected
              ? "border-primary-500 bg-primary-500"
              : "border-gray-300 dark:border-gray-600"
          }`}
        >
          {isSelected && <Ionicons name="checkmark" size={14} color="white" />}
        </View>
      </View>
    </TouchableOpacity>
  );
}
