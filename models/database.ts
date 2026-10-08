// types/database.ts
// Core database entity types - direct mappings to database tables

import {
  CartStatus,
  MessageType,
  NotificationStatus,
  NotificationType,
  OrderStatus,
  ProductCategoryEnum,
  SenderType,
  StoreCategory,
  SupportTicketCategory,
  SupportTicketPriority,
  SupportTicketStatus,
  UserStatus,
  UserType,
} from "./enums";

// Base entity interfaces
interface BaseEntity {
  id: string;
  created_at: string;
  updated_at: string;
}

interface BaseEntityWithoutUpdate {
  id: string;
  created_at: string;
}

// Social link interface
export interface SocialLink {
  platform: string;
  url: string;
}

// Profile table
export interface Profile extends BaseEntity {
  user_id: string; // References auth.users(id)
  email: string;
  user_type: UserType;
  status: UserStatus;
  first_name?: string;
  last_name?: string;
  phone_no?: string;
  profile_image?: string;
  is_email_verified: boolean;
  is_active: boolean;
  student_id?: string;
  vendor_business_name?: string;
  vendor_license_number?: string;
  last_login_at?: string;
  email_verified_at?: string;
  phone_verified_at?: string;
  google_id?: string;
  google_access_token?: string;
  google_refresh_token?: string;
}

// Re-exported from feature models for single source of truth
export type { DeliveryAddress, UserFavorite } from "./usersModels";
export type { Store } from "./storesModels";
export type { Product } from "./productsModels";
export type { SpecialDeal } from "./dealsModels";
export type { Order, OrderItem, OrderStatusHistory } from "./ordersModels";
export type { Notification, PushNotificationToken } from "./notificationsModels";

// Reviews table
export interface Review extends BaseEntity {
  order_id?: string; // Required for product reviews
  product_id?: string; // Present for product reviews (mutually exclusive with store_id)
  store_id?: string; // Present for store reviews (mutually exclusive with product_id)
  buyer_id: string;
  seller_id: string;
  rating: number; // 0-10 scale
  review_text?: string;
  seller_response?: string;
  helpful_votes: number;
  is_active: boolean;
  is_verified_purchase: boolean;
}

// Chat rooms table
export interface ChatRoom extends BaseEntity {
  order_id: string;
  student_id: string;
  vendor_id: string;
  is_active: boolean;
}

// Chat messages table
export interface ChatMessage extends BaseEntityWithoutUpdate {
  room_id: string;
  sender_id: string;
  sender_type: SenderType;
  message: string;
  message_type: MessageType;
  image_url?: string;
  read_at?: string;
  reply_to_id?: string;
  reply_snippet?: string;
}

// Admin support tickets table
export interface AdminSupportTicket extends BaseEntity {
  user_id: string;
  subject: string;
  description?: string;
  status: SupportTicketStatus;
  priority: SupportTicketPriority;
  category: SupportTicketCategory;
}

// Support messages table
export interface SupportMessage extends BaseEntityWithoutUpdate {
  ticket_id: string;
  sender_id: string;
  sender_type: SenderType; // 0: user, 1: admin
  message: string;
  attachments: string[];
}

// UNUSED: Not currently referenced in the project (see NotificationPreferences in notificationsModels.ts)
export interface NotificationPreference extends BaseEntity {
  user_id: string; // Unique
  push_notifications: boolean;
  email_notifications: boolean;
  order_updates: boolean;
  new_orders: boolean;
  chat_messages: boolean;
  system_announcements: boolean;
  store_updates: boolean;
  payment_updates: boolean;
  sound_enabled: boolean;
  vibration_enabled: boolean;
  quiet_hours_enabled: boolean;
  quiet_hours_start?: string; // TIME format
  quiet_hours_end?: string; // TIME format
}

// Cart tables
export interface CartBasket extends BaseEntity {
  user_id: string;
  store_id: string;
  status: CartStatus;
  subtotal: number;
  delivery_fee: number;
  tax_amount: number;
  total_amount: number;
  delivery_address_id?: string;
  custom_instructions?: string;
  expires_at: string;
  last_activity_at: string;
}

export interface CartItem extends BaseEntity {
  cart_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  discounted_price?: number;
  item_total: number;
  special_instructions?: string;
  added_at: string;
}

// Feedback table
export interface Feedback extends BaseEntityWithoutUpdate {
  user_id?: string; // null = anonymous feedback
  category: "bug" | "idea" | "general" | "other";
  message: string;
}
