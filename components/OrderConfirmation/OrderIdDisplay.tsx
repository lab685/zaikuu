import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Alert, TouchableOpacity, View } from "react-native";

interface OrderIdDisplayProps {
  orderIds: string | string[];
}

export default function OrderIdDisplay({ orderIds }: OrderIdDisplayProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const [expandedOrderIds, setExpandedOrderIds] = useState<Set<string>>(
    new Set()
  );

  const handleCopyOrderId = (orderId: string) => {
    Alert.alert("Order ID", orderId, [{ text: "OK", style: "default" }]);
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

  const renderOrderIdItem = (id: string) => (
    <View key={id} className="flex-row items-center justify-end gap-1 mb-1">
      <ThemedText className="font-mono text-sm">
        #{getDisplayOrderId(id)}
      </ThemedText>

      <TouchableOpacity
        onPress={() => toggleOrderIdExpansion(id)}
        className="p-1 bg-gray-100 dark:bg-gray-700 rounded-md ml-2"
      >
        <Ionicons
          name={expandedOrderIds.has(id) ? "chevron-up" : "chevron-down"}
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

  return (
    <View className="items-end">
      {Array.isArray(orderIds)
        ? orderIds.map((id: string) => renderOrderIdItem(id))
        : renderOrderIdItem(orderIds)}
    </View>
  );
}
