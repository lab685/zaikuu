// ==================================================================
// CHAT HOOKS
// ==================================================================

import { chatClient } from "@/api/chat/ChatClient";
import type { SendMessageRequest } from "@/models/chatModels";
import { SenderType, UserType } from "@/models/enums";
import { realtimeService } from "@/utils/realtimeService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { ChatMessage } from "@/models/database";
import { useEffect, useRef } from "react";

export function useChatRoom(orderId: string) {
  return useQuery({
    queryKey: ["chat", "room", orderId],
    queryFn: () => chatClient.getOrCreateChatRoom(orderId),
    enabled: !!orderId,
  });
}

export function useChatRooms(
  userId: string,
  userType: UserType = UserType.STUDENT
) {
  return useQuery({
    queryKey: ["chat", "rooms", userId, userType],
    queryFn: () => chatClient.getChatRooms(userId, userType, userId),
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

/**
 * Real-time chat subscription hook using useEffect for proper cleanup.
 * Subscribes to INSERT events on chat_messages for the given room.
 * Uses realtimeService for centralized channel management with deduplication.
 */
export function useChatMessagesSubscription(
  roomId: string,
  onMessage: (payload: RealtimePostgresChangesPayload<ChatMessage>) => void
) {
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  useEffect(() => {
    if (!roomId) return;

    const unsubscribe = realtimeService.subscribeToChatMessages(
      roomId,
      (payload) => onMessageRef.current(payload)
    );

    return () => {
      unsubscribe();
    };
  }, [roomId]);
}