import SelectableItem from "@/components/Common/SelectableItem";
import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { PaymentMethod } from "@/models/paymentsModels";
import React from "react";
import { View } from "react-native";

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
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="px-4 py-6 border-t border-gray-200 dark:border-gray-700">
      <ThemedText type="subtitle" className="mb-4">
        Payment Method
      </ThemedText>

      {paymentMethods.map((method) => (
        <SelectableItem
          key={method.id}
          isSelected={selectedPayment === method.id}
          onSelect={() => {
            if (!method.comingSoon) {
              onSelectPayment(method.id);
            }
          }}
          title={method.name}
          subtitle={method.details}
          icon={method.icon}
          iconColor={colors.primary}
          badge={method.comingSoon ? "Coming Soon" : undefined}
          disabled={method.comingSoon}
        />
      ))}
    </View>
  );
}
