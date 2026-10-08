import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import SupportTicketChat, {
  SUPPORT_ACCENT,
} from "@/components/support/SupportTicketChat";
import SupportTicketsList from "@/components/support/SupportTicketsList";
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
  SupportTicketPriority,
} from "@/models/enums";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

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

  const { ticket_id } = useLocalSearchParams<{ ticket_id?: string }>();
  const ticketParamHandled = useRef(false);

  useEffect(() => {
    if (ticketParamHandled.current || !ticket_id || !tickets) return;
    ticketParamHandled.current = true;
    const match = tickets.find((t) => t.id === ticket_id);
    if (match) setSelectedTicket(match);
  }, [ticket_id, tickets]);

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

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      {selectedTicket ? (
        <SupportTicketChat
          ticket={selectedTicket}
          messages={messages || []}
          loading={messagesLoading}
          userId={user?.user_id || ""}
          messageText={messageText}
          onChangeText={setMessageText}
          onSend={handleSendMessage}
          sending={isTyping}
          onBack={() => setSelectedTicket(null)}
          listRef={flatListRef}
        />
      ) : (
        <SupportTicketsList
          tickets={tickets || []}
          loading={ticketsLoading}
          onTicketPress={(ticket) => setSelectedTicket(ticket)}
          onNewTicket={() => setShowNewTicketModal(true)}
          onBack={() => router.back()}
        />
      )}

      {/* New Ticket Modal */}
      <Modal
        visible={showNewTicketModal}
        animationType="slide"
        presentationStyle="pageSheet"
        statusBarTranslucent
      >
        <ThemedView
          className="flex-1"
          style={{ backgroundColor: colors.background }}
        >
          <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
            <KeyboardAvoidingView
              className="flex-1"
              behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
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
                        <ThemedText
                          style={{
                            color:
                              newTicket.category === category.value
                                ? colors.tint
                                : colors.text,
                          }}
                        >
                          {category.label}
                        </ThemedText>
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
                        <ThemedText
                          style={{
                            color:
                              newTicket.priority === priority.value
                                ? colors.tint
                                : colors.text,
                          }}
                        >
                          {priority.label}
                        </ThemedText>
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
            </KeyboardAvoidingView>
          </SafeAreaView>
        </ThemedView>
      </Modal>
    </SafeAreaView>
  );
}
