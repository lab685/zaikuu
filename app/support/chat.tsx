import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import {
  useCreateSupportTicket,
  useSendSupportMessage,
  useSupportMessages,
  useSupportMessagesSubscription,
  useSupportTickets,
} from "@/hooks/useSupport";
import { useColorScheme } from "@/hooks/useColorScheme";
import { AdminSupportTicket, SupportMessage } from "@/models/database";
import { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { queryClient } from "@/utils/queryClient";
import {
  SupportTicketCategory,
  SupportTicketCategoryLabels,
  SupportTicketPriority,
  SupportTicketPriorityLabels,
  SupportTicketStatusLabels,
} from "@/models/enums";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

const SUPPORT_ACCENT = "#6366F1"; // Indigo to visually separate support from order chats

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

interface MessageBubbleProps {
  message: any;
  isOwn: boolean;
  colors: any;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isOwn,
  colors,
}) => {
  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <View
      className={`mb-3 ${isOwn ? "items-end" : "items-start"}`}
      style={{ paddingHorizontal: 16 }}
    >
      <View
        className={`max-w-[80%] px-4 py-3 rounded-2xl ${
          isOwn ? "rounded-br-md" : "rounded-bl-md"
        }`}
        style={{
          backgroundColor: isOwn ? colors.tint : colors.surface,
        }}
      >
        <Text
          className="text-sm"
          style={{ color: isOwn ? "white" : colors.text }}
        >
          {message.message}
        </Text>
        <Text
          className="text-xs mt-1"
          style={{
            color: isOwn ? "rgba(255,255,255,0.7)" : colors.textSecondary,
          }}
        >
          {formatTime(message.created_at)}
        </Text>
      </View>
    </View>
  );
};

export default function SupportChatScreen() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [selectedTicket, setSelectedTicket] =
    useState<AdminSupportTicket | null>(null);
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  // New ticket form state
  const [newTicket, setNewTicket] = useState({
    subject: "",
    description: "",
    category: SupportTicketCategory.TECHNICAL,
    priority: SupportTicketPriority.MEDIUM,
  });

  // Hooks
  const { data: tickets, isLoading: ticketsLoading } = useSupportTickets(
    user?.user_id || ""
  );
  const { data: messages, isLoading: messagesLoading } = useSupportMessages(
    selectedTicket?.id || ""
  );
  const createTicket = useCreateSupportTicket();
  const { mutateAsync: sendSupportMessage } = useSendSupportMessage();

  // Real-time support messages: merge incoming messages into the cache
  const handleNewSupportMessage = useCallback(
    (payload: RealtimePostgresChangesPayload<SupportMessage>) => {
      const newMessage = payload.new as SupportMessage;
      if (!newMessage?.id || !selectedTicket?.id) return;

      queryClient.setQueryData<SupportMessage[]>(
        ["support", "messages", selectedTicket.id],
        (old: SupportMessage[] | undefined) => {
          if (!old) return [newMessage];
          if (old.some((m: SupportMessage) => m.id === newMessage.id))
            return old;
          return [...old, newMessage];
        }
      );

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    },
    [queryClient, selectedTicket?.id]
  );

  useSupportMessagesSubscription(
    selectedTicket?.id || "",
    handleNewSupportMessage
  );

  // Auto-scroll to bottom when messages load
  useEffect(() => {
    if (messages && messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: false });
      }, 100);
    }
  }, [messages]);

  const handleCreateTicket = async () => {
    if (!newTicket.subject.trim() || !newTicket.description.trim() || !user) {
      Toast.show({
        type: "error",
        text1: "Missing Information",
        text2: "Please fill in all required fields",
      });
      return;
    }

    try {
      const ticket = await createTicket.mutateAsync({
        userId: user.user_id,
        data: newTicket,
      });

      setShowNewTicketModal(false);
      setNewTicket({
        subject: "",
        description: "",
        category: SupportTicketCategory.TECHNICAL,
        priority: SupportTicketPriority.MEDIUM,
      });
      setSelectedTicket(ticket);

      Toast.show({
        type: "success",
        text1: "Ticket Created",
        text2: "Your support ticket has been created successfully",
      });
    } catch (err) {
      console.error("Failed to create ticket:", err);
      Toast.show({
        type: "error",
        text1: "Failed to create ticket",
        text2: "Please try again",
      });
    }
  };

  const handleSendMessage = async () => {
    if (!messageText.trim() || !selectedTicket || !user) return;

    const message = messageText.trim();
    setMessageText("");
    setIsTyping(true);

    try {
      await sendSupportMessage({
        ticketId: selectedTicket.id,
        senderId: user.user_id,
        message,
      });

      // Scroll to bottom after sending
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (err) {
      console.error("Failed to send message:", err);
      Toast.show({
        type: "error",
        text1: "Failed to send message",
        text2: "Please try again",
      });
      setMessageText(message); // Restore message text
    } finally {
      setIsTyping(false);
    }
  };

  const renderTicketsList = () => (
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
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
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
          onPress={() => setShowNewTicketModal(true)}
          className="px-3 py-2 rounded-lg flex-row items-center"
          style={{ backgroundColor: SUPPORT_ACCENT }}
        >
          <Ionicons name="add" size={16} color="white" />
          <Text className="text-white text-sm font-medium ml-1">New</Text>
        </TouchableOpacity>
      </View>

      {/* Tickets List */}
      {ticketsLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={colors.tint} />
          <ThemedText className="mt-4">Loading tickets...</ThemedText>
        </View>
      ) : (
        <FlatList
          data={tickets || []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <SupportTicketItem
              ticket={item}
              onPress={() => setSelectedTicket(item)}
              colors={colors}
            />
          )}
          ListEmptyComponent={
            <View className="flex-1 justify-center items-center p-8">
              <Ionicons
                name="help-circle-outline"
                size={64}
                color={colors.textSecondary}
              />
              <ThemedText className="text-xl font-semibold mt-4 mb-2">
                No Support Tickets
              </ThemedText>
              <ThemedText className="text-center text-gray-600 dark:text-gray-400 mb-6">
                You haven&apos;t created any support tickets yet.
              </ThemedText>
              <TouchableOpacity
                onPress={() => setShowNewTicketModal(true)}
                className="px-6 py-3 rounded-lg"
                style={{ backgroundColor: SUPPORT_ACCENT }}
              >
                <Text className="text-white font-medium">Create Ticket</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </ThemedView>
  );

  const renderTicketChat = () => (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ThemedView className="flex-1">
        {/* Header */}
        <View
          className="flex-row items-center p-4 border-b"
          style={{
            borderColor: colors.border,
            backgroundColor: SUPPORT_ACCENT + "10",
          }}
        >
          <TouchableOpacity
            onPress={() => setSelectedTicket(null)}
            className="mr-4"
          >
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
              {selectedTicket?.subject}
            </ThemedText>
            <ThemedText className="text-xs text-gray-600 dark:text-gray-400">
              Support Ticket #{selectedTicket?.id.slice(-6)} •{" "}
              {selectedTicket?.status
                ? SupportTicketStatusLabels[selectedTicket.status].toUpperCase()
                : ""}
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
        {messagesLoading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color={colors.tint} />
            <ThemedText className="mt-4">Loading messages...</ThemedText>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages || []}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <MessageBubble
                message={item}
                isOwn={item.sender_id === user?.user_id}
                colors={colors}
              />
            )}
            className="flex-1"
            contentContainerStyle={{ paddingVertical: 16 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View className="flex-1 justify-center items-center p-8">
                <Ionicons
                  name="chatbubbles-outline"
                  size={48}
                  color={colors.textSecondary}
                />
                <ThemedText className="text-center text-gray-600 dark:text-gray-400 mt-4">
                  No messages yet. Our support team will respond soon!
                </ThemedText>
              </View>
            }
          />
        )}

        {/* Message Input */}
        <View
          className="flex-row items-end p-4 border-t"
          style={{ borderColor: colors.border }}
        >
          <View
            className="flex-1 min-h-[40px] max-h-[100px] px-4 py-2 rounded-full border"
            style={{
              borderColor: colors.border,
              backgroundColor: colors.surface,
            }}
          >
            <TextInput
              value={messageText}
              onChangeText={setMessageText}
              placeholder="Type your message..."
              placeholderTextColor={colors.textSecondary}
              multiline
              style={{
                color: colors.text,
                fontSize: 16,
                maxHeight: 80,
              }}
              editable={!isTyping}
            />
          </View>
          <TouchableOpacity
            onPress={handleSendMessage}
            disabled={!messageText.trim() || isTyping}
            className="p-2 ml-2 rounded-full"
            style={{
              backgroundColor:
                messageText.trim() && !isTyping
                  ? SUPPORT_ACCENT
                  : colors.disabled,
            }}
          >
            {isTyping ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Ionicons name="send" size={20} color="white" />
            )}
          </TouchableOpacity>
        </View>
      </ThemedView>
    </KeyboardAvoidingView>
  );

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      {selectedTicket ? renderTicketChat() : renderTicketsList()}

      {/* New Ticket Modal */}
      <Modal
        visible={showNewTicketModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
          <KeyboardAvoidingView
            className="flex-1"
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            <ThemedView className="flex-1">
              {/* Modal Header */}
              <View
                className="flex-row items-center justify-between p-4 border-b"
                style={{ borderColor: colors.border }}
              >
                <TouchableOpacity onPress={() => setShowNewTicketModal(false)}>
                  <ThemedText
                    className="text-lg"
                    style={{ color: colors.tint }}
                  >
                    Cancel
                  </ThemedText>
                </TouchableOpacity>
                <ThemedText className="text-lg font-semibold">
                  New Support Ticket
                </ThemedText>
                <TouchableOpacity
                  onPress={handleCreateTicket}
                  disabled={createTicket.isPending}
                >
                  {createTicket.isPending ? (
                    <ActivityIndicator size="small" color={SUPPORT_ACCENT} />
                  ) : (
                    <ThemedText
                      className="text-lg font-semibold"
                      style={{ color: SUPPORT_ACCENT }}
                    >
                      Create
                    </ThemedText>
                  )}
                </TouchableOpacity>
              </View>

              <ScrollView className="flex-1 p-4">
                {/* Subject */}
                <View className="mb-4">
                  <ThemedText className="text-base font-medium mb-2">
                    Subject *
                  </ThemedText>
                  <TextInput
                    value={newTicket.subject}
                    onChangeText={(text) =>
                      setNewTicket({ ...newTicket, subject: text })
                    }
                    placeholder="Brief description of your issue"
                    placeholderTextColor={colors.textSecondary}
                    className="p-3 rounded-lg border"
                    style={{
                      borderColor: colors.border,
                      backgroundColor: colors.surface,
                      color: colors.text,
                    }}
                  />
                </View>

                {/* Category */}
                <View className="mb-4">
                  <ThemedText className="text-base font-medium mb-2">
                    Category
                  </ThemedText>
                  <View className="flex-row flex-wrap gap-2">
                    {[
                      {
                        value: SupportTicketCategory.TECHNICAL,
                        label: "Technical",
                      },
                      { value: SupportTicketCategory.ORDER, label: "Order" },
                      {
                        value: SupportTicketCategory.PAYMENT,
                        label: "Payment",
                      },
                      {
                        value: SupportTicketCategory.ACCOUNT,
                        label: "Account",
                      },
                      { value: SupportTicketCategory.OTHER, label: "Other" },
                    ].map((category) => (
                      <TouchableOpacity
                        key={category.value}
                        onPress={() =>
                          setNewTicket({
                            ...newTicket,
                            category: category.value,
                          })
                        }
                        className="px-4 py-2 rounded-full border"
                        style={{
                          borderColor:
                            newTicket.category === category.value
                              ? colors.tint
                              : colors.border,
                          backgroundColor:
                            newTicket.category === category.value
                              ? colors.tint + "20"
                              : colors.surface,
                        }}
                      >
                        <Text
                          style={{
                            color:
                              newTicket.category === category.value
                                ? colors.tint
                                : colors.text,
                          }}
                        >
                          {category.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Priority */}
                <View className="mb-4">
                  <ThemedText className="text-base font-medium mb-2">
                    Priority
                  </ThemedText>
                  <View className="flex-row flex-wrap gap-2">
                    {[
                      { value: SupportTicketPriority.LOW, label: "Low" },
                      { value: SupportTicketPriority.MEDIUM, label: "Medium" },
                      { value: SupportTicketPriority.HIGH, label: "High" },
                      { value: SupportTicketPriority.URGENT, label: "Urgent" },
                    ].map((priority) => (
                      <TouchableOpacity
                        key={priority.value}
                        onPress={() =>
                          setNewTicket({
                            ...newTicket,
                            priority: priority.value,
                          })
                        }
                        className="px-4 py-2 rounded-full border"
                        style={{
                          borderColor:
                            newTicket.priority === priority.value
                              ? colors.tint
                              : colors.border,
                          backgroundColor:
                            newTicket.priority === priority.value
                              ? colors.tint + "20"
                              : colors.surface,
                        }}
                      >
                        <Text
                          style={{
                            color:
                              newTicket.priority === priority.value
                                ? colors.tint
                                : colors.text,
                          }}
                        >
                          {priority.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Description */}
                <View className="mb-4">
                  <ThemedText className="text-base font-medium mb-2">
                    Description *
                  </ThemedText>
                  <TextInput
                    value={newTicket.description}
                    onChangeText={(text) =>
                      setNewTicket({ ...newTicket, description: text })
                    }
                    placeholder="Detailed description of your issue..."
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={6}
                    textAlignVertical="top"
                    className="p-3 rounded-lg border"
                    style={{
                      borderColor: colors.border,
                      backgroundColor: colors.surface,
                      color: colors.text,
                      minHeight: 120,
                    }}
                  />
                </View>
              </ScrollView>
            </ThemedView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}
