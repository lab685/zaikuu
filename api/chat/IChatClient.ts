import {
  ChatRoomWithDetails,
  CreateSupportTicketRequest,
  SendMessageRequest,
} from "@/models/chatModels";
import {
  AdminSupportTicket,
  ChatMessage,
  SupportMessage,
} from "@/models/database";

export interface IChatClient {
  getOrCreateChatRoom: (orderId: string) => Promise<ChatRoomWithDetails>;
  getChatRooms: (
    userId: string,
    userType: "student" | "vendor",
  ) => Promise<ChatRoomWithDetails[]>;
  getChatMessages: (roomId: string, limit?: number) => Promise<ChatMessage[]>;
  sendMessage: (
    roomId: string,
    senderId: string,
    senderType: "student" | "vendor",
    request: Omit<SendMessageRequest, "order_id">,
  ) => Promise<ChatMessage>;
  markMessagesAsRead: (roomId: string, userId: string) => Promise<void>;
  getUnreadCount: (roomId: string, userId: string) => Promise<number>;
  subscribeToMessages: (
    roomId: string,
    callback: (payload: any) => void,
  ) => any;
  createSupportTicket: (
    userId: string,
    request: CreateSupportTicketRequest,
  ) => Promise<AdminSupportTicket>;
  getSupportTickets: (userId: string) => Promise<AdminSupportTicket[]>;
  getSupportMessages: (ticketId: string) => Promise<SupportMessage[]>;
  sendSupportMessage: (
    ticketId: string,
    senderId: string,
    message: string,
  ) => Promise<SupportMessage>;

  // Private
  uploadChatImage: (roomId: string, file: File) => Promise<string>;
  enrichChatRoom: (room: any) => Promise<ChatRoomWithDetails>;
}
