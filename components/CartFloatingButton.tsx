// ==================================================================
// CART FLOATING BUTTON
// ==================================================================

import { Colors } from "@/constants/Colors";
import { useCartContext } from "@/contexts/CartContext";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

export default function CartFloatingButton() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { cartCount, totalAmount, hasActiveCart } = useCartContext();

  if (!hasActiveCart || cartCount === 0) {
    return null;
  }

  const handlePress = () => {
    router.push("/cart");
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      className="absolute bottom-44 right-4 z-50"
      activeOpacity={0.8}
    >
      <View
        className="flex-row items-center px-4 py-3 rounded-full shadow-lg"
        style={{
          backgroundColor: colors.primary,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <View className="relative mr-2">
          <Ionicons name="bag" size={24} color="white" />
          {cartCount > 0 && (
            <View
              className="absolute -top-2 -right-2 min-w-[20px] h-5 rounded-full items-center justify-center"
              style={{ backgroundColor: "#FF4444" }}
            >
              <Text className="text-white text-xs font-bold">
                {cartCount > 99 ? "99+" : cartCount}
              </Text>
            </View>
          )}
        </View>

        <View>
          <Text className="text-white font-semibold text-sm">
            {cartCount} item{cartCount !== 1 ? "s" : ""}
          </Text>
          <Text className="text-white text-xs opacity-90">
            ₹{totalAmount.toFixed(2)}
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={16}
          color="white"
          className="ml-2"
        />
      </View>
    </TouchableOpacity>
  );
}
