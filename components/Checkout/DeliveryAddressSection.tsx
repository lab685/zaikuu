import SelectableItem from "@/components/Common/SelectableItem";
import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { DeliveryAddress } from "@/models/usersModels";
import React from "react";
import { TouchableOpacity, View } from "react-native";

interface DeliveryAddressSectionProps {
  addresses: DeliveryAddress[];
  selectedAddressId: string;
  onSelectAddress: (addressId: string) => void;
  onAddNew?: () => void;
}

export default function DeliveryAddressSection({
  addresses,
  selectedAddressId,
  onSelectAddress,
  onAddNew,
}: DeliveryAddressSectionProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="px-4 py-6">
      <View className="flex-row items-center justify-between mb-4">
        <ThemedText type="subtitle">Delivery Address</ThemedText>
        {onAddNew && (
          <TouchableOpacity onPress={onAddNew}>
            <ThemedText
              className="font-medium"
              style={{ color: colors.primary }}
            >
              Add New
            </ThemedText>
          </TouchableOpacity>
        )}
      </View>

      {addresses?.length === 0 && (
        <TouchableOpacity
          onPress={onAddNew}
          className="border border-dashed border-gray-300 dark:border-gray-600 rounded-2xl p-6 items-center"
        >
          <ThemedText className="opacity-70 text-center">
            No delivery address yet
          </ThemedText>
          <ThemedText
            className="font-medium mt-2"
            style={{ color: colors.primary }}
          >
            + Create a delivery address
          </ThemedText>
        </TouchableOpacity>
      )}

      {addresses?.map((address) => (
        <SelectableItem
          key={address.id}
          isSelected={selectedAddressId === address.id}
          onSelect={() => onSelectAddress(address.id)}
          title={address.address_name}
          subtitle={address.full_address}
          badge={address.is_default ? "Default" : undefined}
        />
      ))}
    </View>
  );
}
