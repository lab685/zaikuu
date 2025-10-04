import { CartItemResponse, CartSummaryResponse } from "@/api/cart/interfaces";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import {
  useCart,
  useClearCart,
  useCurrentUser,
  useRemoveCartItem,
  useUpdateCartItem,
  useUserCarts,
} from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useState } from "react";
import { Alert, FlatList, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface CartItem {
  id: string;
  product_id: string;
  name: string;
  price: number;
  image: string;
  vendor: string;
  store_id: string;
  quantity: number;
  total: number;
  is_available: boolean;
}

// Mock cart data - replace with actual cart state management
const mockCartItems: CartItem[] = [
  {
    id: "1",
    product_id: "1",
    name: "Fresh Samosa",
    price: 15,
    image:
      "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300&h=200&fit=crop",
    vendor: "Sharma Snacks",
    store_id: "store1",
    quantity: 2,
    total: 30,
    is_available: true,
  },
  {
    id: "2",
    product_id: "2",
    name: "Masala Chai",
    price: 10,
    image:
      "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=300&h=200&fit=crop",
    vendor: "Chai Corner",
    store_id: "store2",
    quantity: 1,
    total: 10,
    is_available: true,
  },
  {
    id: "3",
    product_id: "3",
    name: "Veg Thali",
    price: 80,
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&h=200&fit=crop",
    vendor: "Home Kitchen",
    store_id: "store3",
    quantity: 1,
    total: 80,
    is_available: false,
  },
];

export default function CartScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data, isLoading } = useCurrentUser();
  const user = data?.user;

  const {
    data: userCarts,
    isLoading: cartsLoading,
    refetch,
  } = useUserCarts(user?.user_id || "");
  const { data: cartData } = useCart(userCarts?.active_carts[0].cart_id);
  const { mutateAsync: updateCartItem } = useUpdateCartItem();
  const { mutateAsync: removeCartItem } = useRemoveCartItem();
  const { mutateAsync: clearCart } = useClearCart();

  console.log("user carts are: ", userCarts);
  // Use actual cart data or fallback to mock data for demo
  const cartItems = cartData?.items || [];
  const [localCartItems, setLocalCartItems] =
    useState<CartItem[]>(mockCartItems);
  const updateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) {
      removeItem(itemId);
      return;
    }

    try {
      await updateCartItem({
        itemId,
        request: { quantity: newQuantity },
      });
      showSuccessToast("Updated", "Item quantity updated");
    } catch (error) {
      showErrorToast("Error", "Failed to update item quantity");
    }
  };

  const removeItem = (itemId: string) => {
    Alert.alert(
      "Remove Item",
      "Are you sure you want to remove this item from your cart?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await removeCartItem(itemId);
              showSuccessToast("Success", "Item removed from cart");
            } catch (error) {
              showErrorToast("Error", "Failed to remove item");
            }
          },
        },
      ]
    );
  };

  const clearAllCarts = () => {
    Alert.alert(
      "Clear Cart",
      "Are you sure you want to remove all items from your cart?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: async () => {
            try {
              // Clear all active carts
              for (const cart of cartItems) {
                await clearCart(cart.cart_id);
              }
              showSuccessToast("Success", "Cart cleared");
            } catch (error) {
              showErrorToast("Error", "Failed to clear cart");
            }
          },
        },
      ]
    );
  };

  const availableItems = cartItems.filter((item) => item.is_available);
  const unavailableItems = cartItems.filter((item) => !item.is_available);

  const subtotal = availableItems.reduce(
    (sum, item) => sum + (item?.discounted_price ?? 0),
    0
  );
  // const subtotal = cartData?.subtotal || 0;
  const deliveryFee = subtotal > 0 ? 20 : 0;
  const tax = subtotal * 0.05; // 5% tax
  const total = subtotal + deliveryFee + tax;

  const handleCheckout = () => {
    if (availableItems.length === 0) {
      showErrorToast("Error", "No available items in cart");
      return;
    }

    // Group items by store for checkout
    const itemsByStore = availableItems.reduce(
      (acc, item) => {
        if (item.product && item.product.store_id) {
          if (!acc[item.product?.store_id]) {
            acc[item.product?.store_id] = [];
          }
          acc[item.product?.store_id].push(item);
        }

        return acc;
      },
      {} as Record<string, CartItemResponse[]>
    );

    // Navigate to checkout with cart data
    router.push({
      pathname: "/checkout",
      params: {
        cartData: JSON.stringify(itemsByStore),
        total: total.toString(),
      },
    });
  };

  const renderCartItem = ({ item }: { item: CartItemResponse }) => (
    <ThemedView className="bg-white dark:bg-gray-800 rounded-2xl p-4 mb-4 border border-gray-200 dark:border-gray-700">
      <View className="flex-row">
        <Image
          source={{ uri: item.product?.product_images[0] }}
          style={{ width: 80, height: 80 }}
          className="rounded-xl"
          contentFit="cover"
        />

        <View className="flex-1 ml-4">
          <View className="flex-row justify-between items-start mb-2">
            <View className="flex-1">
              <ThemedText type="defaultSemiBold" className="mb-1">
                {item.product?.name}
              </ThemedText>
              <ThemedText className="text-sm opacity-70 mb-1">
                {item.product?.store_id}
              </ThemedText>
              <ThemedText
                className="text-sm font-medium"
                style={{ color: colors.primary }}
              >
                ₹{item?.discounted_price} each
              </ThemedText>
            </View>

            <TouchableOpacity
              onPress={() => removeItem(item.id)}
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

          <View className="flex-row justify-between items-center">
            <View className="flex-row items-center bg-gray-100 dark:bg-gray-700 rounded-lg">
              <TouchableOpacity
                onPress={() => updateQuantity(item.id, item.quantity - 1)}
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
                onPress={() => updateQuantity(item.id, item.quantity + 1)}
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
              ₹{item.discounted_price}
            </ThemedText>
          </View>
        </View>
      </View>
    </ThemedView>
  );

  if (!user) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1 justify-center items-center px-4">
          <Ionicons name="cart-outline" size={64} color={colors.text} />
          <ThemedText type="title" className="mt-4 mb-2 text-center">
            Sign in to view your cart
          </ThemedText>
          <ThemedText className="text-center opacity-70 mb-6">
            Please sign in to add items to your cart and place orders
          </ThemedText>
          <TouchableOpacity
            onPress={() => router.push("/auth/login")}
            className="bg-primary-500 px-8 py-3 rounded-2xl"
          >
            <ThemedText className="text-white font-semibold">
              Sign In
            </ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <ThemedText type="title">My Cart</ThemedText>
          </View>

          {cartItems.length > 0 && (
            <TouchableOpacity onPress={clearAllCarts}>
              <ThemedText
                className="font-medium"
                style={{ color: colors.primary }}
              >
                Clear All
              </ThemedText>
            </TouchableOpacity>
          )}
        </View>

        {cartItems.length === 0 ? (
          <View className="flex-1 justify-center items-center px-4">
            <Ionicons name="cart-outline" size={64} color={colors.text} />
            <ThemedText type="title" className="mt-4 mb-2 text-center">
              Your cart is empty
            </ThemedText>
            <ThemedText className="text-center opacity-70 mb-6">
              Add some delicious items from our vendors to get started
            </ThemedText>
            <TouchableOpacity
              onPress={() => router.push("/(tabs)")}
              className="bg-primary-500 px-8 py-3 rounded-2xl"
            >
              <ThemedText className="text-white font-semibold">
                Start Shopping
              </ThemedText>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Cart Items */}
            <FlatList
              data={cartItems}
              renderItem={renderCartItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ padding: 16 }}
              showsVerticalScrollIndicator={false}
              ListFooterComponent={
                unavailableItems.length > 0 ? (
                  <View className="mt-4 p-4 bg-orange-50 dark:bg-orange-900/20 rounded-2xl">
                    <ThemedText className="font-medium text-orange-600 dark:text-orange-400 mb-2">
                      ⚠️ Some items are currently unavailable
                    </ThemedText>
                    <ThemedText className="text-sm text-orange-600 dark:text-orange-400">
                      Unavailable items will not be included in your order
                    </ThemedText>
                  </View>
                ) : null
              }
            />

            {/* Order Summary */}
            <View className="px-4 py-4 border-t border-gray-200 dark:border-gray-700">
              <ThemedView className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 mb-4">
                <ThemedText type="subtitle" className="mb-3">
                  Order Summary
                </ThemedText>

                <View className="gap-y-2">
                  <View className="flex-row justify-between">
                    <ThemedText>
                      Subtotal ({availableItems.length} items)
                    </ThemedText>
                    <ThemedText>₹{subtotal.toFixed(2)}</ThemedText>
                  </View>

                  <View className="flex-row justify-between">
                    <ThemedText>Delivery Fee</ThemedText>
                    <ThemedText>₹{deliveryFee.toFixed(2)}</ThemedText>
                  </View>

                  <View className="flex-row justify-between">
                    <ThemedText>Tax (5%)</ThemedText>
                    <ThemedText>₹{tax.toFixed(2)}</ThemedText>
                  </View>

                  <View className="border-t border-gray-200 dark:border-gray-600 pt-2 mt-2">
                    <View className="flex-row justify-between">
                      <ThemedText type="defaultSemiBold">Total</ThemedText>
                      <ThemedText
                        type="defaultSemiBold"
                        style={{ color: colors.primary }}
                      >
                        ₹{total.toFixed(2)}
                      </ThemedText>
                    </View>
                  </View>
                </View>
              </ThemedView>

              {/* Checkout Button */}
              <TouchableOpacity
                onPress={handleCheckout}
                disabled={availableItems.length === 0 || isLoading}
                className={`py-4 rounded-2xl ${
                  availableItems.length === 0
                    ? "bg-gray-300 dark:bg-gray-600"
                    : "bg-primary-500"
                }`}
              >
                <ThemedText
                  className={`text-center font-semibold ${
                    availableItems.length === 0 ? "text-gray-500" : "text-white"
                  }`}
                >
                  {isLoading
                    ? "Processing..."
                    : `Proceed to Checkout • ₹${total.toFixed(2)}`}
                </ThemedText>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ThemedView>
    </SafeAreaView>
  );
}
