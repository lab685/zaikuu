import { ChatMessage, ChatRoom } from "./database";
import { SupportTicketCategory, SupportTicketPriority } from "./enums";

export type { ChatMessage, ChatRoom };

export interface ChatRoomWithDetails extends ChatRoom {
  order?: {
    id: string;
    order_status: string;
    total_amount: number;
    created_at: string;
  };
  student?: {
    id: string;
    first_name: string;
    last_name: string;
    profile_image?: string;
  };
  vendor?: {
    id: string;
    first_name: string;
    last_name: string;
    profile_image?: string;
  };
  store?: {
    id: string;
    name: string;
  };
  last_message?: ChatMessage | null;
  unread_count?: number;
}

export interface ChatImageFile {
  uri: string;
  name: string;
  type: string;
}

export interface SendMessageRequest {
  order_id: string;
  message: string;
  message_type?: "text" | "image" | "system";
  image_file?: ChatImageFile;
  reply_to_id?: string;
  reply_snippet?: string;
}

export interface CreateSupportTicketRequest {
  subject: string;
  description: string;
  category: SupportTicketCategory;
  priority?: SupportTicketPriority;
}
