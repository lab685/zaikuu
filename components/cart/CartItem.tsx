import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { View, TouchableOpacity, useColorScheme } from "react-native";
import { ThemedText } from "../theme/ThemedText";
import { ThemedView } from "../theme/ThemedView";
import { CartItem } from "@/lib/cartHelpers";
import { Image } from "expo-image";
import { useProductById } from "@/hooks/useProduct";
import { useStoreById } from "@/hooks/useStrore";
import { useRemoveFromCart, useUpdateQuantity } from "@/hooks/useCart";
import { Colors } from "@/constants/Colors";

const CartProductItem = ({ cartItem }: { cartItem: CartItem }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data: product, isLoading } = useProductById(cartItem.product_id);
  const { data: store } = useStoreById(product?.store_id || "");
  const { mutateAsync: removeFromCart } = useRemoveFromCart();
  const { mutateAsync: updateQuantity } = useUpdateQuantity();

  const removeItem = async (itemId: string) => {
    await removeFromCart(itemId);
  };

  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    await updateQuantity({ itemId, quantity: newQuantity });
  };

  const totalPrice = product?.discounted_price
    ? product.discounted_price
    : product?.price;

  const subtotal = cartItem.quantity * totalPrice;

  if (!product) {
    return null;
  }

  return (
    <ThemedView className="bg-white dark:bg-gray-800 rounded-2xl p-4 mb-4 border border-gray-200 dark:border-gray-700">
      <View className="flex-row">
        <Image
          source={{ uri: product.images[0] }}
          style={{ width: 80, height: 80 }}
          className="rounded-xl"
          contentFit="cover"
        />

        <View className="flex-1 ml-4">
          <View className="flex-row justify-between items-start mb-2">
            <View className="flex-1">
              <ThemedText type="defaultSemiBold" className="mb-1">
                {product.name}
              </ThemedText>
              <ThemedText className="text-sm opacity-70 mb-1">
                {store.name}
              </ThemedText>
              <ThemedText
                className="text-sm font-medium"
                style={{ color: colors.primary }}
              >
                ₹{product.price} each
              </ThemedText>
            </View>

            <TouchableOpacity
              onPress={() => removeItem(product.id)}
              className="p-2"
            >
              <Ionicons name="trash-outline" size={20} color={colors.text} />
            </TouchableOpacity>
          </View>

          {!product.is_available && (
            <View className="bg-red-100 dark:bg-red-900/30 px-2 py-1 rounded-lg mb-2">
              <ThemedText className="text-red-600 dark:text-red-400 text-xs">
                Currently unavailable
              </ThemedText>
            </View>
          )}

          <View className="flex-row justify-between items-center">
            <View className="flex-row items-center bg-gray-100 dark:bg-gray-700 rounded-lg">
              <TouchableOpacity
                onPress={() =>
                  handleUpdateQuantity(product.id, cartItem.quantity - 1)
                }
                className="p-2"
                disabled={!product.is_available}
              >
                <Ionicons
                  name="remove"
                  size={16}
                  color={product.is_available ? colors.primary : colors.text}
                />
              </TouchableOpacity>

              <ThemedText className="px-4 font-medium">
                {cartItem.quantity}
              </ThemedText>

              <TouchableOpacity
                onPress={() =>
                  handleUpdateQuantity(product.id, cartItem.quantity + 1)
                }
                className="p-2"
                disabled={!product.is_available}
              >
                <Ionicons
                  name="add"
                  size={16}
                  color={product.is_available ? colors.primary : colors.text}
                />
              </TouchableOpacity>
            </View>

            <ThemedText
              type="defaultSemiBold"
              style={{
                color: product.is_available ? colors.primary : colors.text,
                opacity: product.is_available ? 1 : 0.5,
              }}
            >
              ₹{subtotal}
            </ThemedText>
          </View>
        </View>
      </View>
    </ThemedView>
  );
};

export default CartProductItem;
