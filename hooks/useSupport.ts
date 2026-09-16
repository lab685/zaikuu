// ==================================================================
// SUPPORT HOOKS
// ==================================================================

import { supportClient } from "@/api/support/SupportClient";
import { CreateSupportTicketRequest } from "@/models/chatModels";
import { SupportMessage } from "@/models/database";
import {
  CreateSupportMessageRequest,
  UpdateSupportTicketRequest,
} from "@/models/request";
import { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

// Get support tickets for user
export function useSupportTickets(userId: string | undefined | null) {
  return useQuery({
    queryKey: ["support", "tickets", userId],
    queryFn: () => supportClient.getSupportTickets(userId as string),
    enabled: Boolean(userId),
  });
}

// Get support ticket by ID
export function useSupportTicket(ticketId: string | undefined | null) {
  return useQuery({
    queryKey: ["support", "ticket", ticketId],
    queryFn: () => supportClient.getSupportTicket(ticketId as string),
    enabled: Boolean(ticketId),
  });
}

// Get support messages
export function useSupportMessages(ticketId: string | undefined | null) {
  return useQuery({
    queryKey: ["support", "messages", ticketId],
    queryFn: () => supportClient.getSupportMessages(ticketId as string),
    enabled: Boolean(ticketId),
  });
}

// Get support ticket statistics
export function useSupportTicketStats(userId: string | undefined | null) {
  return useQuery({
    queryKey: ["support", "stats", userId],
    queryFn: () => supportClient.getSupportTicketStats(userId as string),
    enabled: Boolean(userId),
  });
}

// Create support ticket
export function useCreateSupportTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      ticket,
      data,
    }: {
      userId: string;
      ticket?: CreateSupportTicketRequest;
      data?: CreateSupportTicketRequest;
    }) => {
      const payload = (ticket || data) as CreateSupportTicketRequest;
      return supportClient.createSupportTicket(userId, payload);
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["support", "tickets", variables.userId],
      });
      queryClient.invalidateQueries({
        queryKey: ["support", "stats", variables.userId],
      });
    },
  });
}

// Update support ticket
export function useUpdateSupportTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      ticketId,
      updates,
    }: {
      ticketId: string;
      updates: UpdateSupportTicketRequest;
    }) => supportClient.updateSupportTicket(ticketId, updates),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["support", "ticket", data.id],
      });
      queryClient.invalidateQueries({
        queryKey: ["support", "tickets", data.user_id],
      });
      queryClient.invalidateQueries({
        queryKey: ["support", "stats", data.user_id],
      });
    },
  });
}

// Delete support ticket
export function useDeleteSupportTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ticketId: string) => supportClient.deleteSupportTicket(ticketId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["support"],
      });
    },
  });
}

// Send support message (convenience for chat screen)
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
    }) =>
      supportClient.createSupportMessage(senderId, {
        ticket_id: ticketId,
        message,
      }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["support", "messages", data.ticket_id],
      });
      queryClient.invalidateQueries({
        queryKey: ["support", "ticket", data.ticket_id],
      });
    },
  });
}

// Create support message (full request)
export function useCreateSupportMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      senderId,
      message,
    }: {
      senderId: string;
      message: CreateSupportMessageRequest;
    }) => supportClient.createSupportMessage(senderId, message),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["support", "messages", variables.message.ticket_id],
      });
      queryClient.invalidateQueries({
        queryKey: ["support", "ticket", variables.message.ticket_id],
      });
    },
  });
}

// Close support ticket
export function useCloseSupportTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ticketId: string) => supportClient.closeSupportTicket(ticketId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["support", "ticket", data.id],
      });
      queryClient.invalidateQueries({
        queryKey: ["support", "tickets", data.user_id],
      });
      queryClient.invalidateQueries({
        queryKey: ["support", "stats", data.user_id],
      });
    },
  });
}

/**
 * Real-time support messages subscription hook using useEffect for proper cleanup.
 * Subscribes to INSERT events on support_messages for the given ticket.
 */
export function useSupportMessagesSubscription(
  ticketId: string,
  onMessage: (payload: RealtimePostgresChangesPayload<SupportMessage>) => void
) {
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  useEffect(() => {
    if (!ticketId) return;

    const unsubscribe = supportClient.subscribeToSupportMessages(
      ticketId,
      (payload) => onMessageRef.current(payload)
    );

    return () => {
      unsubscribe();
    };
  }, [ticketId]);
}
