import { SupportTicketCategory, SupportTicketPriority } from "./enums";

export interface ChatMessage {
  id: string;
  room_id: string;
  sender_id: string;
  sender_type: "student" | "vendor";
  message: string;
  message_type: "text" | "image" | "system";
  image_url?: string;
  read_at?: string;
  created_at: string;
}

export interface ChatRoom {
  id: string;
  order_id: string;
  student_id: string;
  vendor_id: string;
  last_message?: ChatMessage;
  unread_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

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
}

export interface SendMessageRequest {
  order_id: string;
  message: string;
  message_type?: "text" | "image" | "system";
  image_file?: File;
}

// export interface AdminSupportTicket {
//   id: string;
//   user_id: string;
//   subject: string;
//   description: string;
//   category: string;
//   priority: "low" | "medium" | "high" | "urgent";
//   status: "open" | "in_progress" | "resolved" | "closed";
//   created_at: string;
//   updated_at: string;
// }

export interface CreateSupportTicketRequest {
  subject: string;
  description: string;
  category: SupportTicketCategory;
  priority?: SupportTicketPriority;
}

// export interface SupportMessage {
//   id: string;
//   ticket_id: string;
//   sender_id: string;
//   sender_type: "user" | "admin";
//   message: string;
//   created_at: string;
// }
