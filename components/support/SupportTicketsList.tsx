import EmptyState from "@/components/EmptyState";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import SupportTicketItem from "@/components/support/SupportTicketItem";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { AdminSupportTicket } from "@/models/database";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from "react-native";

export const SUPPORT_ACCENT = "#6366F1";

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
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={colors.tint} />
          <ThemedText className="mt-4">Loading tickets...</ThemedText>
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
