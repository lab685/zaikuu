import { ThemedText } from "@/components/theme/ThemedText";
import { ThemedView } from "@/components/theme/ThemedView";
import { Colors } from "@/constants/Colors";
import { showSuccessToast } from "@/lib/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CartProductItem from "@/components/cart/CartItem";
import { useOrderCreate } from "@/hooks/useOrders";
import { useGetCartItems } from "@/hooks/useCart";
import { OrderStatus } from "@/models/orders";
import { useGetAuthUser } from "@/hooks/useAuth";

export default function Cart() {
  const colorScheme = useColorScheme();
  const {data : user} = useGetAuthUser();
  const colors = Colors[colorScheme ?? "light"];
  const { mutateAsync: createOrder, isPending: isCreatingOrder } =
    useOrderCreate();
  const { data: cartItems, isLoading: isLoadingCartItems } = useGetCartItems();
  const [customInstructions, setCustomInstructions] = useState("Nothing ");

  const clearCart = () => {
    Alert.alert(
      "Clear Cart",
      "Are you sure you want to remove all items from your cart?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: () => {
            clearCart();
            showSuccessToast("Success", "Cart cleared");
          },
        },
      ]
    );
  };

  const handleCheckout = async () => {
    if (!cartItems || !user) return;
    createOrder({
      buyer_id: user.id,
      store_id: "f15ff0e7-0a6f-4740-b271-66416e4b9d94",
      address_id: "0306786b-37f0-4bc0-9cb7-b0351338c745",
      total_price: cartItems.reduce(
        (acc, item) => acc + item.price * item.quantity,
        0
      ),
      delivery_fee: 0,
      custom_instructions: customInstructions,
      order_status: OrderStatus.Innitiated,
      product_ids: cartItems.map((item) => item.product_id),
      delivery_time: "2023-04-01T00:00:00.000Z",
    });
  };

  if (isLoadingCartItems) {
    return (
      <ThemedView className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color={colors.primary} />
        <ThemedText className="mt-4">Loading cart...</ThemedText>
      </ThemedView>
    );
  }

  if (!cartItems) {
    return (
      <ThemedView className="flex-1 justify-center items-center">
        <ThemedText className="text-center opacity-70 mb-6">
          No items in cart
        </ThemedText>
        <TouchableOpacity
          onPress={() => router.push("/(protected)/(tabs)")}
          className="bg-primary-500 px-8 py-3 rounded-2xl"
        >
          <ThemedText className="text-white font-semibold">
            Start Shopping
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  const calculateTotal = () => {
    if (!cartItems) return 0;
    let total = 0;
    cartItems.forEach((item) => {
      total += item.price * item.quantity;
    });
    return total;
  };

  const total = calculateTotal();

  console.log(total);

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
            <TouchableOpacity onPress={clearCart}>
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
              onPress={() => router.push("/addresses")}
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
              renderItem={({ item }) => <CartProductItem cartItem={item} />}
              keyExtractor={(item) => item.product_id}
              contentContainerStyle={{ padding: 16 }}
              showsVerticalScrollIndicator={false}
              // ListFooterComponent={
              //   unavailableItems.length > 0 ? (
              //     <View className="mt-4 p-4 bg-orange-50 dark:bg-orange-900/20 rounded-2xl">
              //       <ThemedText className="font-medium text-orange-600 dark:text-orange-400 mb-2">
              //         ⚠️ Some items are currently unavailable
              //       </ThemedText>
              //       <ThemedText className="text-sm text-orange-600 dark:text-orange-400">
              //         Unavailable items will not be included in your order
              //       </ThemedText>
              //     </View>
              //   ) : null
              // }
            />

            {/* Order Summary */}
            <View className="px-4 py-4 border-t border-gray-200 dark:border-gray-700">
              <ThemedView className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 mb-4">
                <ThemedText type="subtitle" className="mb-3">
                  Order Summary
                </ThemedText>

                <View className="gap-y-2">
                  <View className="flex-row justify-between">
                    <ThemedText>Subtotal ({cartItems.length} items)</ThemedText>
                    <ThemedText>₹{total.toFixed(2)}</ThemedText>
                  </View>

                  {/* <View className="flex-row justify-between">
                    <ThemedText>Delivery Fee</ThemedText>
                    <ThemedText>₹{deliveryFee.toFixed(2)}</ThemedText>
                  </View>

                  <View className="flex-row justify-between">
                    <ThemedText>Tax (5%)</ThemedText>
                    <ThemedText>₹{tax.toFixed(2)}</ThemedText>
                  </View> */}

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
                disabled={cartItems.length === 0 || isCreatingOrder}
                className={`py-4 rounded-2xl ${
                  cartItems.length === 0
                    ? "bg-gray-300 dark:bg-gray-600"
                    : "bg-primary-500"
                }`}
              >
                <ThemedText
                  className={`text-center font-semibold ${
                    cartItems.length === 0 ? "text-gray-500" : "text-white"
                  }`}
                >
                  {isCreatingOrder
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
