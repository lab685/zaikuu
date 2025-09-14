// src/components/OrderHistory/ActiveFilters.tsx
import { Colors } from "@/constants/Colors";
import { DateFilter, OrderStatusDisplay } from "@/Helpers/mapping";
import { useColorScheme } from "@/hooks/useColorScheme";
import { OrderStatus } from "@/models";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

export interface ActiveFiltersProps {
  statusFilter: "all" | OrderStatus;
  setStatusFilter: (filter: "all" | OrderStatus) => void;
  dateFilter: "all" | DateFilter;
  setDateFilter: (filter: "all" | DateFilter) => void;
}

const ActiveFilters: React.FC<ActiveFiltersProps> = ({
  statusFilter,
  setStatusFilter,
  dateFilter,
  setDateFilter,
}) => {
  const colorScheme = useColorScheme();
  const themeColors = Colors[colorScheme];

  const dateLabels: Record<"all" | DateFilter, string> = {
    all: "All Time",
    [DateFilter.Today]: "Today",
    [DateFilter.Week]: "This Week",
    [DateFilter.Month]: "This Month",
  };

  const isFilterActive = statusFilter !== "all" || dateFilter !== "all";
  if (!isFilterActive) return null;

  return (
    <View className="flex-row mx-4 mt-2 gap-2">
      {statusFilter !== "all" && (
        <TouchableOpacity
          onPress={() => setStatusFilter("all")}
          className="flex-row items-center rounded-full px-3 py-1"
          style={{ backgroundColor: themeColors.card }}
        >
          <Text className="text-sm" style={{ color: themeColors.text }}>
            {OrderStatusDisplay[statusFilter as OrderStatus]}
          </Text>
          <Ionicons
            name="close"
            size={16}
            style={{ marginLeft: 4 }}
            color={themeColors.icon}
          />
        </TouchableOpacity>
      )}

      {dateFilter !== "all" && (
        <TouchableOpacity
          onPress={() => setDateFilter("all")}
          className="flex-row items-center rounded-full px-3 py-1"
          style={{ backgroundColor: themeColors.card }}
        >
          <Text className="text-sm" style={{ color: themeColors.text }}>
            {dateLabels[dateFilter]}
          </Text>
          <Ionicons
            name="close"
            size={16}
            style={{ marginLeft: 4 }}
            color={themeColors.icon}
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default ActiveFilters;
