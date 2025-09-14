// src/components/OrderHistory/OrdersSummary.tsx
import { useThemeColors } from "@/Helpers/orderHistoryHelpers";
import React from "react";
import { Text } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

interface OrdersSummaryProps {
  filteredCount: number;
  totalCount: number;
}

const OrdersSummary: React.FC<OrdersSummaryProps> = ({
  filteredCount,
  totalCount,
}) => {
  const { text, muted, card, primary } = useThemeColors();

  return (
    <Animated.View
      entering={FadeInDown.delay(50)}
      className="mx-4 mb-3 rounded-xl p-4 shadow-sm"
      style={{ backgroundColor: card }}
    >
      <Text className="text-sm" style={{ color: muted }}>
        Showing{" "}
        <Text style={{ fontWeight: "700", color: text }}>{filteredCount}</Text>{" "}
        of <Text style={{ fontWeight: "700", color: text }}>{totalCount}</Text>{" "}
        orders
      </Text>

      {/* Optional subtle progress bar */}
      <Animated.View
        entering={FadeInDown.delay(100)}
        className="h-2 mt-3 rounded-full overflow-hidden"
        style={{ backgroundColor: muted, opacity: 0.3 }}
      >
        <Animated.View
          className="h-2 rounded-full"
          style={{
            backgroundColor: primary,
            width: `${(filteredCount / totalCount) * 100}%`,
          }}
        />
      </Animated.View>
    </Animated.View>
  );
};

export default OrdersSummary;
