// OrderSummaryCard.tsx
import { useThemeColor } from "@/hooks/useThemeColor";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";

interface OrderSummaryCardProps {
  subtotal: number;
  tax: number;
  deliveryFee: number;
  total: number;
}

export const OrderSummaryCard: React.FC<OrderSummaryCardProps> = ({
  subtotal,
  tax,
  deliveryFee,
  total,
}) => {
  const surfaceColor = useThemeColor({}, "background");
  const textPrimary = useThemeColor({}, "text");
  const textSecondary = useThemeColor({}, "secondary");

  const summaryItems = [
    {
      label: "Subtotal",
      value: subtotal,
      icon: "receipt-outline",
      color: "#FB923C",
    },
    { label: "Tax", value: tax, icon: "calculator-outline", color: "#F97316" },
    {
      label: "Delivery Fee",
      value: deliveryFee,
      icon: "car-outline",
      color: "#EA580C",
    },
  ];

  return (
    <View
      className="rounded-3xl shadow-lg border border-orange-100 overflow-hidden"
      style={{ backgroundColor: surfaceColor }}
    >
      {/* Header */}
      <View
        className="rounded-t-3xl p-6 pb-4"
        style={{ backgroundColor: "rgba(251,146,60,0.1)" }}
      >
        <View className="flex-row items-center mb-4">
          <View className="w-12 h-12 bg-orange-100 rounded-2xl items-center justify-center mr-4 shadow-sm">
            <Ionicons name="document-text" size={20} color="#EA580C" />
          </View>
          <View>
            <Text className="text-xl font-bold" style={{ color: textPrimary }}>
              Order Summary
            </Text>
            <Text className="text-sm mt-1" style={{ color: textSecondary }}>
              Breakdown of your order
            </Text>
          </View>
        </View>
      </View>

      {/* Summary Items */}
      <View className="px-6">
        {summaryItems.map((item, index) => (
          <View
            key={index}
            className="flex-row items-center justify-between py-4 border-b border-orange-50"
          >
            <View className="flex-row items-center">
              <View
                className="w-10 h-10 rounded-xl items-center justify-center mr-3"
                style={{ backgroundColor: `${item.color}20` }}
              >
                <Ionicons
                  name={item.icon as any}
                  size={16}
                  color={item.color}
                />
              </View>
              <Text
                className="text-base font-medium"
                style={{ color: textSecondary }}
              >
                {item.label}
              </Text>
            </View>
            <View className="bg-orange-50 rounded-lg px-3 py-2">
              <Text className="text-base font-bold text-orange-700">
                ${item.value.toFixed(2)}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <View
        className="rounded-b-3xl p-6 bg-white shadow-md"
        style={{ backgroundColor: surfaceColor }}
      >
        <View className="flex-row justify-between items-center">
          {/* Left side: total info */}
          <View className="flex-row items-center">
            <View>
              <Text
                className="text-xl font-bold"
                style={{ color: textSecondary }}
              >
                Total Amount
              </Text>
              <Text className="text-gray-500 text-sm mt-1">
                Including all charges
              </Text>
            </View>
          </View>

          {/* Right side: total value */}
          <View className="flex-row items-center bg-gray-100 rounded-2xl px-5 py-3 shadow-sm">
            <Ionicons name="wallet" size={22} color="#F97316" />
            <Text className="text-2xl font-bold ml-2 text-gray-800">
              ${total.toFixed(2)}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};
