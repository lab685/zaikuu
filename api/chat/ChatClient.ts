// ==================================================================
// CHAT API CLIENT
// ==================================================================

import {
  AdminSupportTicket,
  ChatMessage,
  SupportMessage,
} from "@/models/database";
import { supabase } from "@/utils/supabase";
import type {
  ChatRoomWithDetails,
  CreateSupportTicketRequest,
  SendMessageRequest,
} from "@/models/chatModels";
import {
  MessageType,
  SenderType,
  SupportTicketPriority,
  SupportTicketStatus,
  UserType,
} from "@/models/enums";

const MESSAGE_TYPE_MAP: Record<string, MessageType> = {
  text: MessageType.TEXT,
  image: MessageType.IMAGE,
  system: MessageType.SYSTEM,
};

// FUnction to get a singleChatROom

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
        ),
        student:users!chat_rooms_student_id_fkey(
          id, first_name, last_name, profile_image
        ),
        vendor:users!chat_rooms_vendor_id_fkey(
          id, first_name, last_name, profile_image
        )
      `
      )
      .eq("order_id", orderId)
      .single();

    if (existingRoom && !roomError) {
      const [enriched] = await this.attachStoreDetails([existingRoom]);
      return enriched;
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

    const [enriched] = await this.attachStoreDetails([newRoom]);
    return enriched;
  }

  /**
   * Get chat rooms for a user
   */
  async getChatRooms(
    userId: string,
    userType: UserType
  ): Promise<ChatRoomWithDetails[]> {
    const userField =
      userType === UserType.STUDENT ? "student_id" : "vendor_id";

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
        ),
        last_message:chat_messages(
          id,
          message,
          sender_type,
          message_type,
          created_at
        ),
        student:users!chat_rooms_student_id_fkey(
          id, first_name, last_name, profile_image
        ),
        vendor:users!chat_rooms_vendor_id_fkey(
          id, first_name, last_name, profile_image
        )
      `
      )
      .eq(userField, userId)
      .eq("is_active", true)
      .order("updated_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    // Attach store details with a single batched lookup
    return this.attachStoreDetails(data || []);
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

    // Create message (message_type is an integer column in the DB)
    const { data, error } = await supabase
      .from("chat_messages")
      .insert({
        room_id: roomId,
        sender_id: senderId,
        sender_type: senderType,
        message: request.message,
        message_type:
          MESSAGE_TYPE_MAP[request.message_type || "text"] ?? MessageType.TEXT,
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
    const { count, error } = await supabase
      .from("chat_messages")
      .select("id", { count: "exact", head: true })
      .eq("room_id", roomId)
      .neq("sender_id", userId)
      .is("read_at", null);

    if (error) {
      throw new Error(error.message);
    }

    return count || 0;
  }

  /**
   * Subscribe to real-time messages
   */
  subscribeToMessages(roomId: string, callback: (payload: any) => void) {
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
        callback
      )
      .subscribe();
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
   * Upload chat image -- UNUSED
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
   * Attach store details to rooms with a single batched lookup
   */
  private async attachStoreDetails(
    rooms: any[]
  ): Promise<ChatRoomWithDetails[]> {
    const vendorIds = [
      ...new Set(rooms.map((room) => room.vendor_id).filter(Boolean)),
    ];

    const storesByVendorId = new Map<string, { id: string; name: string }>();
    if (vendorIds.length > 0) {
      const { data: stores } = await supabase
        .from("stores")
        .select("id, name, user_id")
        .in("user_id", vendorIds);

      for (const store of stores || []) {
        storesByVendorId.set(store.user_id, { id: store.id, name: store.name });
      }
    }

    return rooms.map((room) => {
      // Normalize last_message if it's returned as an array from the relation
      const lastMessage = Array.isArray(room.last_message)
        ? room.last_message[0] || null
        : room.last_message || null;

      const store = storesByVendorId.get(room.vendor_id);

      return {
        ...room,
        last_message: lastMessage,
        store: store || undefined,
        // Get unread count (this would need the current user context)
        unread_count: 0, // Placeholder
      };
    });
  }
}

export const chatClient = new ChatClient();
