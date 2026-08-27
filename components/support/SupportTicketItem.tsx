import { ThemedText } from "@/components/ThemedText";
import { AdminSupportTicket } from "@/models/database";
import {
  SupportTicketCategoryLabels,
  SupportTicketPriorityLabels,
  SupportTicketStatusLabels,
} from "@/models/enums";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface SupportTicketItemProps {
  ticket: AdminSupportTicket;
  onPress: () => void;
  colors: any;
}

const SupportTicketItem: React.FC<SupportTicketItemProps> = ({
  ticket,
  onPress,
  colors,
}) => {
  const getStatusColor = (status: number) => {
    switch (status) {
      case 0: // OPEN
        return "#F59E0B";
      case 1: // IN_PROGRESS
        return "#3B82F6";
      case 2: // RESOLVED
        return "#10B981";
      case 3: // CLOSED
        return "#6B7280";
      default:
        return colors.textSecondary;
    }
  };

  const getPriorityColor = (priority: number) => {
    switch (priority) {
      case 3: // URGENT
        return "#EF4444";
      case 2: // HIGH
        return "#F59E0B";
      case 1: // MEDIUM
        return "#3B82F6";
      case 0: // LOW
        return "#10B981";
      default:
        return colors.textSecondary;
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      className="p-4 border-b"
      style={{ borderColor: colors.border }}
    >
      <View className="flex-row items-start justify-between mb-2">
        <View className="flex-1">
          <ThemedText className="font-semibold text-base">
            {ticket.subject}
          </ThemedText>
          <ThemedText className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {(
              SupportTicketCategoryLabels[ticket.category] || "GENERAL"
            ).toUpperCase()}
          </ThemedText>
        </View>
        <View className="items-end">
          <View
            className="px-2 py-1 rounded-full mb-1"
            style={{
              backgroundColor: getStatusColor(ticket.status) + "20",
            }}
          >
            <Text
              className="text-xs font-medium"
              style={{ color: getStatusColor(ticket.status) }}
            >
              {(
                SupportTicketStatusLabels[ticket.status] || "OPEN"
              ).toUpperCase()}
            </Text>
          </View>
          <View
            className="px-2 py-1 rounded-full"
            style={{
              backgroundColor: getPriorityColor(ticket.priority) + "20",
            }}
          >
            <Text
              className="text-xs font-medium"
              style={{ color: getPriorityColor(ticket.priority) }}
            >
              {(
                SupportTicketPriorityLabels[ticket.priority] || "MEDIUM"
              ).toUpperCase()}
            </Text>
          </View>
        </View>
      </View>
      <ThemedText className="text-sm text-gray-600 dark:text-gray-400 mb-2">
        {ticket.description && ticket.description.length > 100
          ? ticket.description.substring(0, 100) + "..."
          : ticket.description || "No description"}
      </ThemedText>
      <ThemedText className="text-xs text-gray-500 dark:text-gray-500">
        Created{" "}
        {ticket.created_at
          ? new Date(ticket.created_at).toLocaleDateString()
          : ""}
      </ThemedText>
    </TouchableOpacity>
  );
};

export default SupportTicketItem;
