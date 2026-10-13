import {
  CheckoutOrderSummary,
  DeliveryAddressSection,
  PaymentMethodSection,
  PlaceOrderButton,
  SpecialInstructionsSection,
} from "@/components/Checkout";
import { ScreenHeader } from "@/components/Common";
import { ThemedView } from "@/components/ThemedView";
import {
  useConvertCartToOrder,
  useCurrentUser,
  useDeliveryAddresses,
} from "@/hooks";
import { ConvertCartToOrderRequest } from "@/models/cartModels";
import { PaymentMethod } from "@/models/paymentsModels";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { KeyboardAvoidingView } from "@/components/Common/AppKeyboardAvoidingView";
import { SafeAreaView } from "react-native-safe-area-context";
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
    comingSoon: true,
  },
  {
    id: "card",
    type: "card",
    name: "Credit/Debit Card",
    details: "Visa, Mastercard, RuPay",
    icon: "card-outline",
    comingSoon: true,
  },
  {
    id: "wallet",
    type: "wallet",
    name: "Digital Wallet",
    details: "Paytm, PhonePe, Amazon Pay",
    icon: "wallet-outline",
    comingSoon: true,
  },
];

export default function CheckoutScreen() {
  const { cartId, total } = useLocalSearchParams();
  const { data } = useCurrentUser();
  const user = data?.user;

  const { data: deliveryAddresses } = useDeliveryAddresses(user?.user_id);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");

  // Keep a valid address selected as the list loads/changes (e.g. after
  // returning from the addresses page where the user just created one)
  useEffect(() => {
    if (!deliveryAddresses?.length) {
      setSelectedAddressId("");
      return;
    }
    const stillExists = deliveryAddresses.some(
      (address) => address.id === selectedAddressId
    );
    if (!stillExists) {
      const defaultAddress =
        deliveryAddresses.find((address) => address.is_default) ||
        deliveryAddresses[0];
      setSelectedAddressId(defaultAddress.id);
    }
  }, [deliveryAddresses, selectedAddressId]);
  const { mutateAsync: convertCartToOrder, isPending: loading } =
    useConvertCartToOrder();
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

    const convertCartToOrderRequest: ConvertCartToOrderRequest = {
      cart_id: parsedCartId,
      custom_instructions: customInstructions,
      delivery_address_id: selectedAddressId,
      payment_method: selectedPayment,
    };

    try {
      const orderResponse = await convertCartToOrder(convertCartToOrderRequest);
      showSuccessToast("Success", "Order placed successfully!");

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

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        <ScreenHeader title="Checkout" />

        <KeyboardAvoidingView className="flex-1" behavior="padding">
          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            <DeliveryAddressSection
              addresses={deliveryAddresses || []}
              selectedAddressId={selectedAddressId}
              onSelectAddress={setSelectedAddressId}
              onAddNew={() => router.push("/profile/addresses")}
            />

            <PaymentMethodSection
              paymentMethods={paymentMethods}
              selectedPayment={selectedPayment}
              onSelectPayment={setSelectedPayment}
            />

            <SpecialInstructionsSection
              value={customInstructions}
              onChangeText={setCustomInstructions}
            />

            <CheckoutOrderSummary orderTotal={orderTotal} />

            <View className="h-6" />
          </ScrollView>

          <PlaceOrderButton
            onPress={handlePlaceOrder}
            loading={loading}
            orderTotal={orderTotal}
          />
        </KeyboardAvoidingView>
      </ThemedView>
    </SafeAreaView>
  );
}
