// src/components/OrderHistory/EmptyOrders.tsx
import { DateFilter } from "@/Helpers/mapping";
import { useThemeColors } from "@/Helpers/orderHistoryHelpers";
import { OrderStatus } from "@/models";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

interface EmptyOrdersProps {
  searchQuery: string;
  statusFilter: "all" | OrderStatus;
  dateFilter: "all" | DateFilter;
  onStartShopping: () => void;
}
const EmptyOrders: React.FC<EmptyOrdersProps> = ({
  searchQuery,
  statusFilter,
  dateFilter,
  onStartShopping,
}) => {
  const { text, muted, primary, card } = useThemeColors();

  const hasFilters =
    searchQuery || statusFilter !== "all" || dateFilter !== "all";

  return (
    <Animated.View
      entering={FadeInDown}
      className="flex-1 items-center justify-center px-6 py-16"
    >
      {/* Icon inside a rounded background for emphasis */}
      <Animated.View
        entering={FadeInDown.delay(100)}
        className="p-6 rounded-full mb-4"
        style={{ backgroundColor: card }}
      >
        <Ionicons name="receipt-outline" size={64} color={muted} />
      </Animated.View>

      <Text className="text-xl font-bold mt-2" style={{ color: text }}>
        No Orders Found
      </Text>
      <Text
        className="text-center px-6 mt-2 text-base leading-6"
        style={{ color: muted }}
      >
        {hasFilters
          ? "Try adjusting your search or filter criteria to see more results."
          : "Looks like you haven't placed any orders yet."}
      </Text>

      {!hasFilters && (
        <TouchableOpacity
          activeOpacity={0.85}
          className="px-8 py-3 rounded-2xl mt-6 shadow-md"
          style={{ backgroundColor: primary }}
          onPress={onStartShopping}
        >
          <Text className="text-white font-semibold text-base">
            Start Shopping
          </Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );
};

export default EmptyOrders;
