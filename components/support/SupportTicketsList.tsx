import EmptyState from "@/components/EmptyState";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import SupportTicketItem from "@/components/support/SupportTicketItem";
import { Shimmer } from "@/components/ui/Skeleton/Shimmer";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { AdminSupportTicket } from "@/models/database";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { FlatList, Text, TouchableOpacity, View } from "react-native";

export const SUPPORT_ACCENT = "#6366F1";

// Deterministic row count so the placeholder never re-lays out between renders.
const SUPPORT_TICKET_SKELETONS = [0, 1, 2] as const;

interface SupportTicketsListProps {
  tickets: AdminSupportTicket[];
  loading: boolean;
  onTicketPress: (ticket: AdminSupportTicket) => void;
  onNewTicket: () => void;
  onBack: () => void;
}

const SupportTicketsList: React.FC<SupportTicketsListProps> = ({
  tickets,
  loading,
  onTicketPress,
  onNewTicket,
  onBack,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <ThemedView className="flex-1">
      {/* Header */}
      <View
        className="flex-row items-center justify-between p-4 border-b"
        style={{
          borderColor: colors.border,
          backgroundColor: SUPPORT_ACCENT + "10",
        }}
      >
        <View className="flex-row items-center">
          <TouchableOpacity onPress={onBack} className="mr-4">
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <View
            className="w-9 h-9 rounded-full items-center justify-center mr-2"
            style={{ backgroundColor: SUPPORT_ACCENT }}
          >
            <Ionicons name="headset-outline" size={20} color="white" />
          </View>
          <View>
            <ThemedText className="text-xl font-bold">Support</ThemedText>
            <ThemedText className="text-xs text-gray-600 dark:text-gray-400">
              Help center • Tickets
            </ThemedText>
          </View>
        </View>
        <TouchableOpacity
          onPress={onNewTicket}
          className="px-3 py-2 rounded-lg flex-row items-center"
          style={{ backgroundColor: SUPPORT_ACCENT }}
        >
          <Ionicons name="add" size={16} color="white" />
          <Text className="text-white text-sm font-medium ml-1">New</Text>
        </TouchableOpacity>
      </View>

      {/* Tickets List */}
      {loading ? (
        <View className="flex-1">
          {SUPPORT_TICKET_SKELETONS.map((index) => (
            <View
              key={index}
              className="p-4 border-b"
              style={{ borderColor: colors.border }}
            >
              <View className="flex-row items-start justify-between mb-2">
                <View className="flex-1 gap-2">
                  <Shimmer width="70%" height={16} />
                  <Shimmer width="40%" height={12} />
                </View>
                <View className="items-end gap-1">
                  <Shimmer width={56} height={22} borderRadius={11} />
                  <Shimmer width={52} height={22} borderRadius={11} />
                </View>
              </View>
              <Shimmer width="100%" height={12} />
            </View>
          ))}
        </View>
      ) : (
        <FlatList
          data={tickets}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <SupportTicketItem
              ticket={item}
              onPress={() => onTicketPress(item)}
              colors={colors}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="help-circle-outline"
              title="No Support Tickets"
              subtitle="You haven't created any support tickets yet."
              actionLabel="Create Ticket"
              onAction={onNewTicket}
            />
          }
        />
      )}
    </ThemedView>
  );
};

export default SupportTicketsList;
