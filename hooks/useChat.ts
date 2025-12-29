// ==================================================================
// CHAT HOOKS
// ==================================================================

import { chatClient } from "@/api/chat/client";
import { SenderType } from "@/models";
import type {
  CreateSupportTicketRequest,
  SendMessageRequest,
} from "@/models/chatModels";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useChatRoom(orderId: string) {
  return useQuery({
    queryKey: ["chat", "room", orderId],
    queryFn: () => chatClient.getOrCreateChatRoom(orderId),
    enabled: !!orderId,
  });
}

export function useChatRooms(userId: string, userType: "student" | "vendor") {
  return useQuery({
    queryKey: ["chat", "rooms", userId, userType],
    queryFn: () => chatClient.getChatRooms(userId, userType),
    enabled: !!userId,
  });
}

export function useChatMessages(roomId: string, limit?: number) {
  return useQuery({
    queryKey: ["chat", "messages", roomId, limit],
    queryFn: () => chatClient.getChatMessages(roomId, limit),
    enabled: !!roomId,
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      roomId,
      senderId,
      senderType,
      data,
    }: {
      roomId: string;
      senderId: string;
      senderType: SenderType;
      data: Omit<SendMessageRequest, "order_id">;
    }) => chatClient.sendMessage(roomId, senderId, senderType, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["chat", "messages", variables.roomId],
      });
      queryClient.invalidateQueries({ queryKey: ["chat", "rooms"] });
    },
  });
}

export function useMarkMessagesAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ roomId, userId }: { roomId: string; userId: string }) =>
      chatClient.markMessagesAsRead(roomId, userId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["chat", "messages", variables.roomId],
      });
      queryClient.invalidateQueries({ queryKey: ["chat", "rooms"] });
      queryClient.invalidateQueries({
        queryKey: ["chat", "unread", variables.roomId],
      });
    },
  });
}

export function useUnreadCount(roomId: string, userId: string) {
  return useQuery({
    queryKey: ["chat", "unread", roomId, userId],
    queryFn: () => chatClient.getUnreadCount(roomId, userId),
    enabled: !!roomId && !!userId,
    refetchInterval: 30000, // Check every 30 seconds
  });
}

// Support ticket hooks
export function useCreateSupportTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      data,
    }: {
      userId: string;
      data: CreateSupportTicketRequest;
    }) => chatClient.createSupportTicket(userId, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["support", "tickets", data.user_id],
      });
    },
  });
}

export function useSupportTickets(userId: string) {
  return useQuery({
    queryKey: ["support", "tickets", userId],
    queryFn: () => chatClient.getSupportTickets(userId),
    enabled: !!userId,
  });
}

export function useSupportMessages(ticketId: string) {
  return useQuery({
    queryKey: ["support", "messages", ticketId],
    queryFn: () => chatClient.getSupportMessages(ticketId),
    enabled: !!ticketId,
  });
}

export function useSendSupportMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      ticketId,
      senderId,
      message,
    }: {
      ticketId: string;
      senderId: string;
      message: string;
    }) => chatClient.sendSupportMessage(ticketId, senderId, message),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["support", "messages", data.ticket_id],
      });
    },
  });
}

// Real-time chat subscription
export function useChatMessagesSubscription(
  roomId: string,
  onMessage: (payload: any) => void
) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: ["chat", "subscription", roomId],
    queryFn: () => {
      console.log(
        "[SUBSCRIPTION] Setting up real-time subscription for room:",
        roomId
      );

      // Wrap the callback to invalidate queries when new message arrives
      const wrappedCallback = (payload: any) => {
        console.log("[SUBSCRIPTION] Received payload:", {
          event: payload.eventType,
          table: payload.table,
          new: payload.new,
        });

        onMessage(payload);

        // Refetch messages query immediately to show new message
        console.log(
          "[SUBSCRIPTION] Refetching messages query for room:",
          roomId
        );
        queryClient.refetchQueries({
          queryKey: ["chat", "messages", roomId],
        });
      };

      const subscription = chatClient.subscribeToMessages(
        roomId,
        wrappedCallback
      );

      console.log("[SUBSCRIPTION] Subscription created successfully");
      return subscription;
    },
    enabled: !!roomId,
    staleTime: Infinity,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
}
