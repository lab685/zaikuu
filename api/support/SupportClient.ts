// ==================================================================
// SUPPORT API CLIENT
// ==================================================================

import { TABLES } from "@/constants/constants";
import { CreateSupportTicketRequest } from "@/models/chatModels";
import { AdminSupportTicket, SupportMessage } from "@/models/database";
import {
  CreateSupportMessageRequest,
  UpdateSupportTicketRequest,
} from "@/models/request";
import { supabase } from "@/utils/supabase";
import { ISupportClient, SupportTicketStats } from "./ISupportClient";
import { RealtimePostgresChangesPayload } from "@supabase/supabase-js";

export class SupportClient implements ISupportClient {
  /**
   * Get support tickets for user
   */
  async getSupportTickets(userId: string): Promise<AdminSupportTicket[]> {
    // NOTE: no embedded relations here -- support_messages.sender_id has an FK
    // to users, not profiles, so embedding "sender:profiles(*)" fails with a
    // PostgREST relationship error and makes the whole ticket list fail.
    const { data, error } = await supabase
      .from(TABLES.ADMIN_SUPPORT_TICKETS)
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  }

  /**
   * Get support ticket by ID
   */
  async getSupportTicket(ticketId: string): Promise<AdminSupportTicket | null> {
    const { data, error } = await supabase
      .from(TABLES.ADMIN_SUPPORT_TICKETS)
      .select("*")
      .eq("id", ticketId)
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Create support ticket
   */
  async createSupportTicket(
    userId: string,
    ticket: CreateSupportTicketRequest
  ): Promise<AdminSupportTicket> {
    const { data, error } = await supabase
      .from(TABLES.ADMIN_SUPPORT_TICKETS)
      .insert({
        ...ticket,
        user_id: userId,
        status: 0, // OPEN
        priority: ticket.priority || 1, // MEDIUM
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Update support ticket
   */
  async updateSupportTicket(
    ticketId: string,
    updates: UpdateSupportTicketRequest
  ): Promise<AdminSupportTicket> {
    const { data, error } = await supabase
      .from(TABLES.ADMIN_SUPPORT_TICKETS)
      .update(updates)
      .eq("id", ticketId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Delete support ticket
   */
  async deleteSupportTicket(ticketId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.ADMIN_SUPPORT_TICKETS)
      .delete()
      .eq("id", ticketId);

    if (error) throw error;
  }

  /**
   * Get support messages
   */
  async getSupportMessages(ticketId: string): Promise<SupportMessage[]> {
    // NOTE: no "sender:profiles(*)" embed -- there is no FK from
    // support_messages to profiles (sender_id references users), so the
    // embedded query errors out and messages never load.
    const { data, error } = await supabase
      .from(TABLES.SUPPORT_MESSAGES)
      .select("*")
      .eq("ticket_id", ticketId)
      .order("created_at", { ascending: true });

    if (error) throw error;
    return data || [];
  }

  /**
   * Create support message
   */
  async createSupportMessage(
    senderId: string,
    message: CreateSupportMessageRequest
  ): Promise<SupportMessage> {
    const { data, error } = await supabase
      .from(TABLES.SUPPORT_MESSAGES)
      .insert({
        ...message,
        sender_id: senderId,
        sender_type: 0, // USER (will be determined by context)
      })
      .select()
      .single();

    if (error) throw error;

    // Update ticket's updated_at timestamp
    await supabase
      .from(TABLES.ADMIN_SUPPORT_TICKETS)
      .update({ updated_at: new Date().toISOString() })
      .eq("id", message.ticket_id);

    return data;
  }

  /**
   * Close support ticket
   */
  async closeSupportTicket(ticketId: string): Promise<AdminSupportTicket> {
    const { data, error } = await supabase
      .from(TABLES.ADMIN_SUPPORT_TICKETS)
      .update({ status: 3 }) // CLOSED
      .eq("id", ticketId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Get support ticket statistics
   */
  async getSupportTicketStats(userId: string): Promise<SupportTicketStats> {
    const countFor = async (status?: number): Promise<number> => {
      let query = supabase
        .from(TABLES.ADMIN_SUPPORT_TICKETS)
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId);

      if (status !== undefined) {
        query = query.eq("status", status);
      }

      const { count, error } = await query;
      if (error) throw error;
      return count || 0;
    };

    const [total, open, in_progress, resolved, closed] = await Promise.all([
      countFor(),
      countFor(0),
      countFor(1),
      countFor(2),
      countFor(3),
    ]);

    return { total, open, in_progress, resolved, closed };
  }

  /**
   * Subscribe to real-time support messages
   */
  subscribeToSupportMessages(
    ticketId: string,
    callback: (payload: RealtimePostgresChangesPayload<SupportMessage>) => void
  ): () => void {
    const channel = supabase
      .channel(`support-messages-${ticketId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "support_messages",
          filter: `ticket_id=eq.${ticketId}`,
        },
        callback
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }
}

export const supportClient = new SupportClient();
