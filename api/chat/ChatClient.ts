// ==================================================================
// CHAT API CLIENT
// ==================================================================

import { ChatMessage } from "@/models/database";
import { supabase } from "@/utils/supabase";
import type {
  ChatImageFile,
  ChatRoomWithDetails,
  SendMessageRequest,
} from "@/models/chatModels";
import { MessageType, SenderType, UserType } from "@/models/enums";
import * as ImageManipulator from "expo-image-manipulator";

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
   * Get chat rooms for a user with real unread counts
   */
  async getChatRoomsWithUnread(
    userId: string,
    userType: UserType
  ): Promise<ChatRoomWithDetails[]> {
    return this.getChatRooms(userId, userType, userId);
  }

  /**
   * Get chat rooms for a user
   */
  async getChatRooms(
    userId: string,
    userType: UserType,
    viewerId?: string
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

    // Attach store details + real unread counts with a single batched lookup
    return this.attachStoreDetails(data || [], viewerId);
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
        reply_to_id: request.reply_to_id,
        reply_snippet: request.reply_snippet,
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

  // TODO: chat-images is a PRIVATE bucket and the signed URL below expires after 7 days —
  // chat history images will break after expiry. Fix: re-sign URLs when loading messages
  // (or switch to a longer expiry / public bucket).
  private async uploadChatImage(
    roomId: string,
    file: ChatImageFile
  ): Promise<string> {
    const fileExt = file.type?.split("/")[1] || "jpg";
    const fileName = `${roomId}/image_${Date.now()}.${fileExt}`;

    // Compress local picks before upload (http(s) URIs are assumed pre-sized)
    let uploadUri = file.uri;
    let uploadName = file.name;
    let uploadType = file.type;
    if (/^(file:|content:)/.test(file.uri)) {
      const compressed = await ImageManipulator.manipulateAsync(
        file.uri,
        [{ resize: { width: 1080 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
      );
      uploadUri = compressed.uri;
      uploadName = `chat-${Date.now()}.jpg`;
      uploadType = "image/jpeg";
    }

    const formData = new FormData();
    formData.append("file", {
      uri: uploadUri,
      name: uploadName,
      type: uploadType,
    } as any);

    const { error: uploadError } = await supabase.storage
      .from("chat-images")
      .upload(fileName, formData, {
        contentType: uploadType || "image/jpeg",
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    // Bucket is private — members-only access via signed URLs
    const { data, error: signError } = await supabase.storage
      .from("chat-images")
      .createSignedUrl(fileName, 60 * 60 * 24 * 7);

    if (signError) {
      throw new Error(signError.message);
    }

    return data.signedUrl;
  }

  /**
   * Attach store details and per-room unread counts with batched lookups
   */
  private async attachStoreDetails(
    rooms: any[],
    viewerId?: string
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

    // Single batched query for unread message rows across all rooms
    const unreadByRoomId = new Map<string, number>();
    if (viewerId && rooms.length > 0) {
      const roomIds = rooms.map((room) => room.id);
      const { data: unread } = await supabase
        .from("chat_messages")
        .select("room_id")
        .in("room_id", roomIds)
        .neq("sender_id", viewerId)
        .is("read_at", null);

      for (const row of unread || []) {
        unreadByRoomId.set(
          row.room_id,
          (unreadByRoomId.get(row.room_id) || 0) + 1
        );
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
        unread_count: unreadByRoomId.get(room.id) || 0,
      };
    });
  }
}

export const chatClient = new ChatClient();