import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import React, { useState } from "react";
import { TouchableOpacity, View } from "react-native";

interface OrderIdDisplayProps {
  orderIds: string | string[];
}

export default function OrderIdDisplay({ orderIds }: OrderIdDisplayProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const [expandedOrderIds, setExpandedOrderIds] = useState<Set<string>>(
    new Set()
  );

  const handleCopyOrderId = async (orderId: string) => {
    await Clipboard.setStringAsync(orderId);
    showSuccessToast("Copied", "Order ID copied to clipboard");
  };

  const toggleOrderIdExpansion = (orderId: string) => {
    const newExpanded = new Set(expandedOrderIds);
    if (newExpanded.has(orderId)) {
      newExpanded.delete(orderId);
    } else {
      newExpanded.add(orderId);
    }
    setExpandedOrderIds(newExpanded);
  };

  const getDisplayOrderId = (orderId: string) => {
    const isExpanded = expandedOrderIds.has(orderId);
    if (isExpanded) {
      return orderId.toUpperCase();
    }
    const shortId = orderId.split("-")[0];
    return shortId.toUpperCase() + "...";
  };

  const renderOrderIdItem = (id: string) => {
    const isExpanded = expandedOrderIds.has(id);

    return (
      <View key={id} className="flex-row items-center gap-1 mb-1">
        <ThemedText
          className="flex-1 font-space-mono"
          style={{ fontSize: isExpanded ? 12 : 14, textAlign: "right" }}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
        >
          #{getDisplayOrderId(id)}
        </ThemedText>

        <TouchableOpacity
          onPress={() => toggleOrderIdExpansion(id)}
          className="p-1 bg-gray-100 dark:bg-gray-700 rounded-md ml-2"
        >
          <Ionicons
            name={isExpanded ? "chevron-up" : "chevron-down"}
            size={14}
            color={colors.text}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleCopyOrderId(id)}
          className="p-1 bg-primary-100 dark:bg-primary-900/30 rounded-md"
        >
          <Ionicons name="copy-outline" size={14} color={colors.primary} />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View>
      {Array.isArray(orderIds)
        ? orderIds.map((id: string) => renderOrderIdItem(id))
        : renderOrderIdItem(orderIds)}
    </View>
  );
}
