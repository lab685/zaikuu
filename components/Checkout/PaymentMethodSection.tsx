import { ThemedText } from "@/components/ThemedText";
import React from "react";
import { View } from "react-native";
import PaymentMethodItem from "./PaymentMethodItem";

interface PaymentMethod {
  id: string;
  type: "card" | "upi" | "wallet" | "cod";
  name: string;
  details: string;
  icon: string;
}

interface PaymentMethodSectionProps {
  paymentMethods: PaymentMethod[];
  selectedPayment: string;
  onSelectPayment: (methodId: string) => void;
}

export default function PaymentMethodSection({
  paymentMethods,
  selectedPayment,
  onSelectPayment,
}: PaymentMethodSectionProps) {
  return (
    <View className="px-4 py-6 border-t border-gray-200 dark:border-gray-700">
      <ThemedText type="subtitle" className="mb-4">
        Payment Method
      </ThemedText>

      {paymentMethods.map((method) => (
        <PaymentMethodItem
          key={method.id}
          method={method}
          isSelected={selectedPayment === method.id}
          onSelect={onSelectPayment}
        />
      ))}
    </View>
  );
}
