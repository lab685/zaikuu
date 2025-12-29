// ==================================================================
// CHAT API CLIENT
// ==================================================================

// import { CreateSupportTicketRequest, SendMessageRequest } from "@/models";
import {
  MessageType,
  SenderType,
  SupportTicketPriority,
  SupportTicketStatus,
} from "@/models";
import type {
  // AdminSupportTicket,
  // ChatMessage,
  ChatRoomWithDetails,
  CreateSupportTicketRequest,
  SendMessageRequest,
} from "@/models/chatModels";
import {
  AdminSupportTicket,
  ChatMessage,
  SupportMessage,
} from "@/models/database";
import { supabase } from "@/utils/supabase";

export class ChatClient {
  /**
   * Get or create chat room for an order
   */
  async getOrCreateChatRoom(orderId: string): Promise<ChatRoomWithDetails> {
    // First, try to get existing chat room
    const { data: existingRoom, error: roomError } = await supabase
      .from("chat_rooms")
      .select(
        `
        *,
        order:orders!chat_rooms_order_id_fkey(
          id,
          order_status,
          total_amount,
          created_at,
          buyer_id,
          seller_id,
          store_id
        )
      `
      )
      .eq("order_id", orderId)
      .single();

    if (existingRoom && !roomError) {
      return this.enrichChatRoom(existingRoom);
    }

    // Get order details to create chat room
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("buyer_id, seller_id, store_id")
      .eq("id", orderId)
      .single();

    if (orderError || !order) {
      throw new Error("Order not found");
    }

    // Create new chat room
    const { data: newRoom, error: createError } = await supabase
      .from("chat_rooms")
      .insert({
        order_id: orderId,
        student_id: order.buyer_id,
        vendor_id: order.seller_id,
        is_active: true,
      })
      .select(
        `
        *,
        order:orders!chat_rooms_order_id_fkey(
          id,
          order_status,
          total_amount,
          created_at
        )
      `
      )
      .single();

    if (createError) {
      throw new Error(createError.message);
    }

    return this.enrichChatRoom(newRoom);
  }

  /**
   * Get chat rooms for a user
   */
  async getChatRooms(
    userId: string,
    userType: "student" | "vendor"
  ): Promise<ChatRoomWithDetails[]> {
    const userField = userType === "student" ? "student_id" : "vendor_id";

    const { data, error } = await supabase
      .from("chat_rooms")
      .select(
        `
        *,
        order:orders!chat_rooms_order_id_fkey(
          id,
          order_status,
          total_amount,
          created_at
        )
      `
      )
      .eq(userField, userId)
      .eq("is_active", true)
      .order("updated_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    // Enrich with user details
    const enrichedRooms = await Promise.all(
      (data || []).map((room) => this.enrichChatRoom(room))
    );

    return enrichedRooms;
  }

  /**
   * Get messages for a chat room
   */
  async getChatMessages(
    roomId: string,
    limit: number = 50
  ): Promise<ChatMessage[]> {
    const { data, error } = await supabase
      .from("chat_messages")
      .select("*")
      .eq("room_id", roomId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(error.message);
    }

    return (data || []).reverse(); // Return in chronological order
  }

  /**
   * Send message
   */
  async sendMessage(
    roomId: string,
    senderId: string,
    senderType: SenderType,
    request: Omit<SendMessageRequest, "order_id">
  ): Promise<ChatMessage> {
    let imageUrl: string | undefined;

    // Upload image if provided
    if (request.image_file && request.message_type === "image") {
      imageUrl = await this.uploadChatImage(roomId, request.image_file);
    }

    // Convert message_type string to integer enum
    let messageTypeValue: number;
    switch (request.message_type) {
      case "image":
        messageTypeValue = MessageType.IMAGE;
        break;
      case "system":
        messageTypeValue = MessageType.SYSTEM;
        break;
      case "text":
      default:
        messageTypeValue = MessageType.TEXT;
        break;
    }

    // Create message
    const { data, error } = await supabase
      .from("chat_messages")
      .insert({
        room_id: roomId,
        sender_id: senderId,
        sender_type: senderType,
        message: request.message,
        message_type: messageTypeValue,
        image_url: imageUrl,
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    // Update chat room's last message and timestamp
    await supabase
      .from("chat_rooms")
      .update({
        updated_at: new Date().toISOString(),
      })
      .eq("id", roomId);

    return data;
  }

  /**
   * Mark messages as read
   */
  async markMessagesAsRead(roomId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from("chat_messages")
      .update({ read_at: new Date().toISOString() })
      .eq("room_id", roomId)
      .neq("sender_id", userId)
      .is("read_at", null);

    if (error) {
      throw new Error(error.message);
    }
  }

  /**
   * Get unread message count
   */
  async getUnreadCount(roomId: string, userId: string): Promise<number> {
    const { data, error } = await supabase
      .from("chat_messages")
      .select("id")
      .eq("room_id", roomId)
      .neq("sender_id", userId)
      .is("read_at", null);

    if (error) {
      throw new Error(error.message);
    }

    return data?.length || 0;
  }

  /**
   * Subscribe to real-time messages
   */
  subscribeToMessages(roomId: string, callback: (payload: any) => void) {
    console.log("[CHAT_CLIENT] Creating subscription for room:", roomId);

    return supabase
      .channel(`chat-${roomId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          console.log("[CHAT_CLIENT] Received real-time event:", {
            eventType: payload.eventType,
            table: payload.table,
            messageId: payload.new?.id,
            message: payload.new?.message,
          });
          callback(payload);
        }
      )
      .subscribe((status) => {
        console.log("[CHAT_CLIENT] Subscription status:", status);
      });
  }

  /**
   * Create admin support ticket
   */
  async createSupportTicket(
    userId: string,
    request: CreateSupportTicketRequest
  ): Promise<AdminSupportTicket> {
    const { data, error } = await supabase
      .from("admin_support_tickets")
      .insert({
        user_id: userId,
        subject: request.subject,
        description: request.description,
        category: request.category,
        priority: request.priority || SupportTicketPriority.MEDIUM,
        status: SupportTicketStatus.OPEN,
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Get user's support tickets
   */
  async getSupportTickets(userId: string): Promise<AdminSupportTicket[]> {
    const { data, error } = await supabase
      .from("admin_support_tickets")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return data || [];
  }

  /**
   * Get support ticket messages
   */
  async getSupportMessages(ticketId: string): Promise<SupportMessage[]> {
    const { data, error } = await supabase
      .from("support_messages")
      .select("*")
      .eq("ticket_id", ticketId)
      .order("created_at", { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    return data || [];
  }

  /**
   * Send support message
   */
  async sendSupportMessage(
    ticketId: string,
    senderId: string,
    message: string
  ): Promise<SupportMessage> {
    const { data, error } = await supabase
      .from("support_messages")
      .insert({
        ticket_id: ticketId,
        sender_id: senderId,
        sender_type: SenderType.STUDENT,
        message,
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Upload chat image
   */
  private async uploadChatImage(roomId: string, file: File): Promise<string> {
    const fileExt = file.type?.split("/")[1] || "jpg";
    const fileName = `${roomId}/image_${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("chat-images")
      .upload(fileName, file);

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data } = supabase.storage
      .from("chat-images")
      .getPublicUrl(fileName);

    return data.publicUrl;
  }

  /**
   * Enrich chat room with user and store details
   */
  private async enrichChatRoom(room: any): Promise<ChatRoomWithDetails> {
    // Get student details
    const { data: student, error: studentError } = await supabase
      .from("users")
      .select("id, first_name, last_name, profile_image")
      .eq("id", room.student_id)
      .maybeSingle();

    if (studentError) {
      console.error("Error fetching student:", studentError);
    }

    // Get vendor details
    const { data: vendor, error: vendorError } = await supabase
      .from("users")
      .select("id, first_name, last_name, profile_image")
      .eq("id", room.vendor_id)
      .maybeSingle();

    if (vendorError) {
      console.error("Error fetching vendor:", vendorError);
    }

    // Get store details
    const { data: store, error: storeError } = await supabase
      .from("stores")
      .select("id, name")
      .eq("user_id", room.vendor_id)
      .maybeSingle();

    if (storeError) {
      console.error("Error fetching store:", storeError);
    }

    // Get last message
    const { data: lastMessage } = await supabase
      .from("chat_messages")
      .select("id, message, sender_type, message_type, created_at")
      .eq("room_id", room.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    // Get unread count (this would need the current user context)
    const unreadCount = 0; // Placeholder

    return {
      ...room,
      student: student || undefined,
      vendor: vendor || undefined,
      store: store || undefined,
      last_message: lastMessage || undefined,
      unread_count: unreadCount,
    };
  }
}

export const chatClient = new ChatClient();
