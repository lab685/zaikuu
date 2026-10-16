import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { CartItemResponse } from "@/models/cartModels";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React from "react";
import { TouchableOpacity, View } from "react-native";

interface CartItemProps {
  item: CartItemResponse;
  onUpdateQuantity: (itemId: string, newQuantity: number) => void;
  onRemoveItem: (itemId: string) => void;
  /** Opens the product page, where customizations are chosen. */
  onPress?: (item: CartItemResponse) => void;
  storeName?: string;
}

export default function CartItem({
  item,
  onUpdateQuantity,
  onRemoveItem,
  onPress,
  storeName,
}: CartItemProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  // Only the options the product page joined into one comma-separated
  // string are shown here; picking them is that page's job.
  const selectedCustomizations = item.special_instructions
    ? item.special_instructions
        .split(",")
        .map((name) => name.trim())
        .filter(Boolean)
    : [];

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => onPress?.(item)}
      disabled={!onPress}
    >
      <ThemedView className="bg-white dark:bg-gray-800 rounded-2xl p-4 mb-4 border border-gray-200 dark:border-gray-700">
        <View className="flex-row">
          <Image
            source={
              item.product?.product_images?.[0]
                ? { uri: item.product.product_images[0] }
                : require("@/assets/images/placeholder.png")
            }
            style={{ width: 80, height: 80, borderRadius: 12 }}
            contentFit="cover"
          />

          <View className="flex-1 ml-4">
            <View className="flex-row justify-between items-start mb-2">
              <View className="flex-1">
                <ThemedText type="defaultSemiBold" className="mb-1">
                  {item.product?.name}
                </ThemedText>
                <ThemedText className="text-sm opacity-70 mb-1">
                  {storeName || "Store"}
                </ThemedText>
                <ThemedText
                  className="text-sm font-medium"
                  style={{ color: colors.primary }}
                >
                  ₹{item?.discounted_price} each
                </ThemedText>
              </View>

              <TouchableOpacity
                onPress={() => onRemoveItem(item.id)}
                className="p-2"
              >
                <Ionicons name="trash-outline" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>

            {!item.is_available && (
              <View className="bg-red-100 dark:bg-red-900/30 px-2 py-1 rounded-lg mb-2">
                <ThemedText className="text-red-600 dark:text-red-400 text-xs">
                  Currently unavailable
                </ThemedText>
              </View>
            )}

            {selectedCustomizations.length > 0 && (
              <View className="flex-row flex-wrap mb-2">
                {selectedCustomizations.map((name) => (
                  <View
                    key={name}
                    className="px-2.5 py-1 rounded-full border mr-1.5 mb-1.5"
                    style={{
                      borderColor: colors.primary + "50",
                      backgroundColor: colors.primary + "10",
                    }}
                  >
                    <ThemedText
                      className="text-xs font-medium"
                      style={{ color: colors.primary }}
                    >
                      {name}
                    </ThemedText>
                  </View>
                ))}
              </View>
            )}

            <View className="flex-row justify-between items-center">
              <View className="flex-row items-center bg-gray-100 dark:bg-gray-700 rounded-lg">
                <TouchableOpacity
                  onPress={() => onUpdateQuantity(item.id, item.quantity - 1)}
                  className="p-2"
                  disabled={!item.is_available}
                >
                  <Ionicons
                    name="remove"
                    size={16}
                    color={item.is_available ? colors.primary : colors.text}
                  />
                </TouchableOpacity>

                <ThemedText className="px-4 font-medium">
                  {item.quantity}
                </ThemedText>

                <TouchableOpacity
                  onPress={() => onUpdateQuantity(item.id, item.quantity + 1)}
                  className="p-2"
                  disabled={!item.is_available}
                >
                  <Ionicons
                    name="add"
                    size={16}
                    color={item.is_available ? colors.primary : colors.text}
                  />
                </TouchableOpacity>
              </View>

              <ThemedText
                type="defaultSemiBold"
                style={{
                  color: item.is_available ? colors.primary : colors.text,
                  opacity: item.is_available ? 1 : 0.5,
                }}
              >
                ₹
                {item.item_total ??
                  (item.discounted_price ?? 0) * (item.quantity ?? 1)}
              </ThemedText>
            </View>
          </View>
        </View>
      </ThemedView>
    </TouchableOpacity>
  );
}
