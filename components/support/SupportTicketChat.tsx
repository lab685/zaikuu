import MessageBubble from "@/components/chat/MessageBubble";
import MessageInputBar from "@/components/chat/MessageInputBar";
import EmptyState from "@/components/EmptyState";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { AdminSupportTicket, SupportMessage } from "@/models/database";
import { SupportTicketStatusLabels } from "@/models/enums";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "@/components/Common/AppKeyboardAvoidingView";

export const SUPPORT_ACCENT = "#6366F1";

interface SupportTicketChatProps {
  ticket: AdminSupportTicket;
  messages: SupportMessage[];
  loading: boolean;
  userId: string;
  messageText: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  sending: boolean;
  onBack: () => void;
  listRef: React.RefObject<FlatList<SupportMessage> | null>;
}

const SupportTicketChat: React.FC<SupportTicketChatProps> = ({
  ticket,
  messages,
  loading,
  userId,
  messageText,
  onChangeText,
  onSend,
  sending,
  onBack,
  listRef,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <KeyboardAvoidingView className="flex-1" behavior="padding">
      <ThemedView className="flex-1">
        {/* Header */}
        <View
          className="flex-row items-center p-4 border-b"
          style={{
            borderColor: colors.border,
            backgroundColor: SUPPORT_ACCENT + "10",
          }}
        >
          <TouchableOpacity onPress={onBack} className="mr-4">
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <View
            className="w-9 h-9 rounded-full items-center justify-center mr-2"
            style={{ backgroundColor: SUPPORT_ACCENT }}
          >
            <Ionicons name="headset-outline" size={18} color="white" />
          </View>
          <View className="flex-1">
            <ThemedText className="text-lg font-semibold">
              {ticket.subject}
            </ThemedText>
            <ThemedText className="text-xs text-gray-600 dark:text-gray-400">
              Support Ticket #{ticket.id.slice(-6)} •{" "}
              {SupportTicketStatusLabels[ticket.status].toUpperCase()}
            </ThemedText>
          </View>
        </View>

        {/* Support notice */}
        <View
          className="flex-row items-center px-4 py-2 border-b"
          style={{
            borderColor: colors.border,
            backgroundColor: SUPPORT_ACCENT + "10",
          }}
        >
          <Ionicons
            name="information-circle"
            size={14}
            color={SUPPORT_ACCENT}
          />
          <Text
            className="text-xs ml-1 flex-1"
            style={{ color: SUPPORT_ACCENT }}
          >
            This conversation is with the Zaikuu support team, not a vendor.
          </Text>
        </View>

        {/* Messages */}
        {loading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color={colors.tint} />
            <ThemedText className="mt-4">Loading messages...</ThemedText>
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <MessageBubble
                message={item}
                isOwn={item.sender_id === userId}
                accentColor={SUPPORT_ACCENT}
              />
            )}
            className="flex-1"
            contentContainerStyle={{ paddingVertical: 16 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <EmptyState
                icon="chatbubbles-outline"
                title="No messages yet"
                subtitle="Our support team will respond soon!"
              />
            }
          />
        )}

        {/* Message Input */}
        <MessageInputBar
          value={messageText}
          onChangeText={onChangeText}
          onSend={onSend}
          sending={sending}
          placeholder="Type your message..."
          accentColor={SUPPORT_ACCENT}
        />
      </ThemedView>
    </KeyboardAvoidingView>
  );
};

export default SupportTicketChat;
