import {
  ChatImageFile,
  ChatRoomWithDetails,
  SendMessageRequest,
} from "@/models/chatModels";
import { ChatMessage } from "@/models/database";

import { SenderType, UserType } from "@/models/enums";

export interface IChatClient {
  getOrCreateChatRoom: (orderId: string) => Promise<ChatRoomWithDetails>;
  getChatRooms: (
    userId: string,
    userType: UserType,
    viewerId?: string
  ) => Promise<ChatRoomWithDetails[]>;
  getChatMessages: (roomId: string, limit?: number) => Promise<ChatMessage[]>;
  sendMessage: (
    roomId: string,
    senderId: string,
    senderType: SenderType,
    request: Omit<SendMessageRequest, "order_id">
  ) => Promise<ChatMessage>;
  markMessagesAsRead: (roomId: string, userId: string) => Promise<void>;
  getUnreadCount: (roomId: string, userId: string) => Promise<number>;
  subscribeToMessages: (
    roomId: string,
    callback: (payload: any) => void
  ) => any;

  // Private
  uploadChatImage: (roomId: string, file: ChatImageFile) => Promise<string>;
  attachStoreDetails: (
    rooms: any[],
    viewerId?: string
  ) => Promise<ChatRoomWithDetails[]>;
}