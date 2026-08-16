// api/chat/queries.ts
// Chat related database operations

import { supabase } from "@/utils/supabase";
import { TABLES } from "../../constants/constants";
import { SendMessageRequest } from "@/models/chatModels";
import { ChatRoom, ChatMessage } from "@/models/database";
import { CreateChatRoomRequest } from "@/models/request";

export const chatQueries = {
  // Get chat rooms for user -- UNUSED
  async getChatRooms(
    userId: string,
    userType: "student" | "vendor"
  ): Promise<ChatRoom[]> {
    const column = userType === "student" ? "student_id" : "vendor_id";

    const { data, error } = await supabase
      .from(TABLES.CHAT_ROOMS)
      .select(
        `
        *,
        student:profiles!chat_rooms_student_id_fkey(*),
        vendor:profiles!chat_rooms_vendor_id_fkey(*),
        order:orders(*),
        last_message:chat_messages(
          *,
          sender:profiles(*)
        )
      `
      )
      .eq(column, userId)
      .eq("is_active", true)
      .order("updated_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Get chat room by ID -- UNUSED
  async getChatRoom(roomId: string): Promise<ChatRoom | null> {
    const { data, error } = await supabase
      .from(TABLES.CHAT_ROOMS)
      .select(
        `
        *,
        student:profiles!chat_rooms_student_id_fkey(*),
        vendor:profiles!chat_rooms_vendor_id_fkey(*),
        order:orders(*)
      `
      )
      .eq("id", roomId)
      .single();

    if (error) throw error;
    return data;
  },

  // Create chat room -- UNUSED
  async createChatRoom(room: CreateChatRoomRequest): Promise<ChatRoom> {
    const { data, error } = await supabase
      .from(TABLES.CHAT_ROOMS)
      .insert(room)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Get chat messages -- UNUSED
  async getChatMessages(
    roomId: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<ChatMessage[]> {
    const { data, error } = await supabase
      .from(TABLES.CHAT_MESSAGES)
      .select(
        `
        *,
        sender:profiles(*)
      `
      )
      .eq("room_id", roomId)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;
    return (data || []).reverse(); // Reverse to show oldest first
  },

  // Send message -- UNUSED
  async sendMessage(
    senderId: string,
    message: SendMessageRequest
  ): Promise<ChatMessage> {
    const { data, error } = await supabase
      .from(TABLES.CHAT_MESSAGES)
      .insert({
        ...message,
        sender_id: senderId,
        sender_type: 0, // Will be determined by user type
        message_type: message.message_type || 0, // TEXT
      })
      .select()
      .single();

    if (error) throw error;

    // Update chat room's updated_at timestamp
    await supabase
      .from(TABLES.CHAT_ROOMS)
      .update({ updated_at: new Date().toISOString() })
      .eq("id", message.room_id);

    return data;
  },

  // Mark message as read -- UNUSED -- UNIQUE
  async markMessageAsRead(messageId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.CHAT_MESSAGES)
      .update({ read_at: new Date().toISOString() })
      .eq("id", messageId);

    if (error) throw error;
  },

  // Mark all messages in room as read -- UNUSED -- UNIQUE
  async markRoomMessagesAsRead(roomId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.CHAT_MESSAGES)
      .update({ read_at: new Date().toISOString() })
      .eq("room_id", roomId)
      .neq("sender_id", userId)
      .is("read_at", null);

    if (error) throw error;
  },

  // Get unread message count -- UNUSED -- UNIQUE
  async getUnreadMessageCount(roomId: string, userId: string): Promise<number> {
    const { count, error } = await supabase
      .from(TABLES.CHAT_MESSAGES)
      .select("*", { count: "exact", head: true })
      .eq("room_id", roomId)
      .neq("sender_id", userId)
      .is("read_at", null);

    if (error) throw error;
    return count || 0;
  },

  // Get total unread messages for user -- UNUSED -- UNIQUE
  async getTotalUnreadMessages(
    userId: string,
    userType: "student" | "vendor"
  ): Promise<number> {
    // First get all chat rooms for the user
    const rooms = await this.getChatRooms(userId, userType);
    const roomIds = rooms.map((room) => room.id);

    if (roomIds.length === 0) return 0;

    const { count, error } = await supabase
      .from(TABLES.CHAT_MESSAGES)
      .select("*", { count: "exact", head: true })
      .in("room_id", roomIds)
      .neq("sender_id", userId)
      .is("read_at", null);

    if (error) throw error;
    return count || 0;
  },

  // Delete chat room -- UNUSED -- UNIQUE
  async deleteChatRoom(roomId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.CHAT_ROOMS)
      .update({ is_active: false })
      .eq("id", roomId);

    if (error) throw error;
  },
};
