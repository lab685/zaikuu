// src/components/OrderHistory/FilterModal.tsx
import { DateFilter, DateFilterType } from "@/Helpers/mapping";
import { getDateOptions, useThemeColors } from "@/Helpers/orderHistoryHelpers";
import { OrderStatus } from "@/models";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// =============================
// TYPES
// =============================
export interface FilterOption {
  key: "all" | OrderStatus;
  label: string;
}

export interface DateFilterOption {
  key: "all" | DateFilter;
  label: string;
}

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  statusOptions: FilterOption[];
  statusFilter: "all" | OrderStatus;
  setStatusFilter: (filter: "all" | OrderStatus) => void;
  dateFilter: DateFilterType; // use union type
  setDateFilter: (filter: DateFilterType) => void;
}

// =============================
// COMPONENT
// =============================
const FilterModal: React.FC<FilterModalProps> = ({
  visible,
  onClose,
  statusOptions,
  statusFilter,
  setStatusFilter,
  dateFilter,
  setDateFilter,
}) => {
  const { background, card, text, muted, primary, accent, border } =
    useThemeColors();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: background }}>
        {/* Header */}
        <View
          style={{
            borderBottomWidth: 1,
            borderColor: border,
            backgroundColor: background,
          }}
        >
          <View className="flex-row items-center justify-between px-4 py-4">
            <Text className="text-xl font-bold" style={{ color: text }}>
              Filters
            </Text>
            <TouchableOpacity onPress={onClose} className="p-2 -mr-2">
              <Ionicons name="close" size={24} color={muted} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Body */}
        <ScrollView className="flex-1 p-4">
          {/* Status Filters */}
          <View className="mb-6">
            <Text
              className="text-lg font-semibold mb-3"
              style={{ color: text }}
            >
              Order Status
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {statusOptions.map((option) => {
                const selected = statusFilter === option.key;
                return (
                  <TouchableOpacity
                    key={option.key}
                    onPress={() => {
                      setStatusFilter(option.key as "all" | OrderStatus);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    style={{
                      backgroundColor: selected ? primary : card,
                      borderColor: selected ? primary : border,
                      borderWidth: 1,
                      borderRadius: 20,
                      paddingVertical: 8,
                      paddingHorizontal: 16,
                    }}
                  >
                    <Text
                      style={{
                        color: selected ? "#fff" : text,
                        fontSize: 14,
                        fontWeight: "500",
                      }}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View className="mb-6">
            <Text
              className="text-lg font-semibold mb-3"
              style={{ color: text }}
            >
              Time Period
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {getDateOptions().map((option) => {
                const selected = dateFilter === option.key;
                return (
                  <TouchableOpacity
                    key={String(option.key)} // safe for React keys
                    onPress={() => {
                      setDateFilter(option.key);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    style={{
                      backgroundColor: selected ? primary : card,
                      borderColor: selected ? primary : border,
                      borderWidth: 1,
                      borderRadius: 20,
                      paddingVertical: 8,
                      paddingHorizontal: 16,
                    }}
                  >
                    <Text
                      style={{
                        color: selected ? "#fff" : text,
                        fontSize: 14,
                        fontWeight: "500",
                      }}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Clear Filters */}
          <TouchableOpacity
            onPress={() => {
              setStatusFilter("all");
              setDateFilter("all");
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }}
            style={{
              backgroundColor: card,
              borderColor: border,
              borderWidth: 1,
              borderRadius: 12,
              paddingVertical: 12,
              paddingHorizontal: 24,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="refresh" size={20} color={accent} />
            <Text style={{ color: text, fontWeight: "500", marginLeft: 8 }}>
              Clear All Filters
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

export default FilterModal;
