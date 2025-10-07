import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import {
  useConvertCartToOrder,
  useCreateOrder,
  useCurrentUser,
  useDeliveryAddresses,
} from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import {
  CartItemResponse,
  ConvertCartToOrderRequest,
} from "@/models/cartModels";
import { CreateOrderRequest } from "@/models/ordersModels";
import { DeliveryAddress } from "@/models/usersModels";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { ScrollView, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface PaymentMethod {
  id: string;
  type: "card" | "upi" | "wallet" | "cod";
  name: string;
  details: string;
  icon: string;
}
// TODO: option to add phone no. as well (if someone wants to send or someone else (he/she should be able to add a no. as well.))
// const mockAddresses: DeliveryAddress[] = [
//   {
//     id: "1",
//     name: "Hostel Room 204",
//     address: "Boys Hostel Block A, Room 204, University Campus",
//     phone: "+91 9876543210",
//     isDefault: true,
//   },
//   {
//     id: "2",
//     name: "Library Study Area",
//     address: "Central Library, 2nd Floor, Near Reference Section",
//     phone: "+91 9876543210",
//     isDefault: false,
//   },
// ];

const paymentMethods: PaymentMethod[] = [
  {
    id: "cod",
    type: "cod",
    name: "Cash on Delivery",
    details: "Pay when you receive your order",
    icon: "cash-outline",
  },
  {
    id: "upi",
    type: "upi",
    name: "UPI Payment",
    details: "Pay using UPI apps like GPay, PhonePe, Paytm",
    icon: "phone-portrait-outline",
  },
  {
    id: "card",
    type: "card",
    name: "Credit/Debit Card",
    details: "Visa, Mastercard, RuPay",
    icon: "card-outline",
  },
  {
    id: "wallet",
    type: "wallet",
    name: "Digital Wallet",
    details: "Paytm, PhonePe, Amazon Pay",
    icon: "wallet-outline",
  },
];

export default function CheckoutScreen() {
  const { cartId, total } = useLocalSearchParams();
  const colorScheme = useColorScheme();
  const { data } = useCurrentUser();
  const user = data?.user;
  const colors = Colors[colorScheme ?? "light"];

  // mockAddresses.find((addr) => addr.isDefault)?.id || mockAddresses[0]?.id
  const { data: deliveryAddresses } = useDeliveryAddresses(user?.user_id);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    deliveryAddresses?.find((address) => address.is_default)?.id ||
      deliveryAddresses?.[0]?.id ||
      ""
  );
  // const { mutateAsync: createOrder } = useCreateOrder();
  const { mutateAsync: convertCartToOrder, isPending: loading } =
    useConvertCartToOrder();
  console.log("delivery address of user are: ", deliveryAddresses);
  const [selectedPayment, setSelectedPayment] = useState<string>("cod");
  const [customInstructions, setCustomInstructions] = useState("");

  const parsedCartId: string = cartId ? JSON.parse(cartId as string) : {};
  console.log("parsedCartData is: ", parsedCartId);
  const orderTotal = parseFloat((total as string) || "0");

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      showErrorToast("Error", "Please select a delivery address");
      return;
    }

    if (!selectedPayment) {
      showErrorToast("Error", "Please select a payment method");
      return;
    }

    if (!user?.user_id) {
      return;
    }

    // const orderRequest: CreateOrderRequest = {
    //   store_id: "",
    //   items: [],
    //   delivery_address_id: selectedAddressId,
    //   custom_instructions: customInstructions,
    // };

    const convertCartToOrderRequest: ConvertCartToOrderRequest = {
      cart_id: parsedCartId,
      custom_instructions: customInstructions,
      delivery_address_id: selectedAddressId,
      payment_method: selectedPayment,
    };

    try {
      // Simulate order placement
      // await new Promise((resolve) => setTimeout(resolve, 2000));

      // Create order for each store
      // const orderIds = Object.keys(parsedCartData).map(() =>
      //   Math.random().toString(36).substr(2, 9)
      // );

      // await createOrder({ buyerId: user.user_id, data: orderRequest });
      const orderResponse = await convertCartToOrder(convertCartToOrderRequest);
      console.log("order response is: ", orderResponse);

      showSuccessToast("Success", "Order placed successfully!");

      // Navigate to order confirmation
      router.replace({
        pathname: "/order-confirmation",
        params: {
          orderIds: JSON.stringify(orderResponse.order_id),
          total: total as string,
        },
      });
    } catch {
      showErrorToast("Error", "Failed to place order. Please try again.");
    }
  };

  const renderAddressItem = (address: DeliveryAddress) => (
    <TouchableOpacity
      key={address.id}
      onPress={() => setSelectedAddressId(address.id)}
      className={`p-4 rounded-2xl border-2 mb-3 ${
        selectedAddressId === address.id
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
          <ThemedText className="text-sm opacity-70">
            {/* {address.phone} */}
          </ThemedText>
        </View>

        <View
          className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
            selectedAddressId === address.id
              ? "border-primary-500 bg-primary-500"
              : "border-gray-300 dark:border-gray-600"
          }`}
        >
          {selectedAddressId === address.id && (
            <Ionicons name="checkmark" size={14} color="white" />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderPaymentMethod = (method: PaymentMethod) => (
    <TouchableOpacity
      key={method.id}
      onPress={() => setSelectedPayment(method.id)}
      className={`p-4 rounded-2xl border-2 mb-3 ${
        selectedPayment === method.id
          ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
          : "border-gray-200 dark:border-gray-700"
      }`}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center flex-1">
          <View className="bg-gray-100 dark:bg-gray-700 p-3 rounded-xl mr-3">
            <Ionicons
              name={method.icon as any}
              size={24}
              color={colors.primary}
            />
          </View>

          <View className="flex-1">
            <ThemedText type="defaultSemiBold" className="mb-1">
              {method.name}
            </ThemedText>
            <ThemedText className="text-sm opacity-70">
              {method.details}
            </ThemedText>
          </View>
        </View>

        <View
          className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
            selectedPayment === method.id
              ? "border-primary-500 bg-primary-500"
              : "border-gray-300 dark:border-gray-600"
          }`}
        >
          {selectedPayment === method.id && (
            <Ionicons name="checkmark" size={14} color="white" />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <ThemedText type="title">Checkout</ThemedText>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Delivery Address Section */}
          <View className="px-4 py-6">
            <View className="flex-row items-center justify-between mb-4">
              <ThemedText type="subtitle">Delivery Address</ThemedText>
              <TouchableOpacity>
                <ThemedText
                  className="font-medium"
                  style={{ color: colors.primary }}
                >
                  Add New
                </ThemedText>
              </TouchableOpacity>
            </View>

            {deliveryAddresses?.map(renderAddressItem)}
          </View>

          {/* Payment Method Section */}
          <View className="px-4 py-6 border-t border-gray-200 dark:border-gray-700">
            <ThemedText type="subtitle" className="mb-4">
              Payment Method
            </ThemedText>

            {paymentMethods.map(renderPaymentMethod)}
          </View>

          {/* Special Instructions */}
          <View className="px-4 py-6 border-t border-gray-200 dark:border-gray-700">
            <ThemedText type="subtitle" className="mb-4">
              Special Instructions (Optional)
            </ThemedText>

            <TextInput
              value={customInstructions}
              onChangeText={setCustomInstructions}
              placeholder="Any special instructions for the vendor..."
              placeholderTextColor={colors.text + "80"}
              multiline
              numberOfLines={3}
              className="border border-gray-200 dark:border-gray-700 rounded-2xl p-4 text-base"
              style={{ color: colors.text, backgroundColor: colors.background }}
            />
          </View>

          {/* Order Summary */}
          <View className="px-4 py-6 border-t border-gray-200 dark:border-gray-700">
            <ThemedText type="subtitle" className="mb-4">
              Order Summary
            </ThemedText>

            <ThemedView className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4">
              <View className="flex-row justify-between mb-2">
                <ThemedText>Items Total</ThemedText>
                <ThemedText>
                  ₹{(orderTotal - 20 - orderTotal * 0.05).toFixed(2)}
                </ThemedText>
              </View>

              <View className="flex-row justify-between mb-2">
                <ThemedText>Delivery Fee</ThemedText>
                <ThemedText>₹20.00</ThemedText>
              </View>

              <View className="flex-row justify-between mb-3">
                <ThemedText>Tax (5%)</ThemedText>
                <ThemedText>₹{(orderTotal * 0.05).toFixed(2)}</ThemedText>
              </View>

              <View className="border-t border-gray-200 dark:border-gray-600 pt-3">
                <View className="flex-row justify-between">
                  <ThemedText type="defaultSemiBold">Total Amount</ThemedText>
                  <ThemedText
                    type="defaultSemiBold"
                    style={{ color: colors.primary }}
                  >
                    ₹{orderTotal.toFixed(2)}
                  </ThemedText>
                </View>
              </View>
            </ThemedView>
          </View>

          <View className="h-6" />
        </ScrollView>

        {/* Place Order Button */}
        <View className="px-4 py-4 border-t border-gray-200 dark:border-gray-700">
          <TouchableOpacity
            onPress={handlePlaceOrder}
            disabled={loading}
            className={`py-4 rounded-2xl ${
              loading ? "bg-gray-300 dark:bg-gray-600" : "bg-primary-500"
            }`}
          >
            <ThemedText
              className={`text-center font-semibold ${
                loading ? "text-gray-500" : "text-white"
              }`}
            >
              {loading
                ? "Placing Order..."
                : `Place Order • ₹${orderTotal.toFixed(2)}`}
            </ThemedText>
          </TouchableOpacity>
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}
