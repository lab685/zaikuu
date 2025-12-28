// types/database.ts
// Core database entity types - direct mappings to database tables

import {
  CartStatus,
  DayOfWeek,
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

// Base entity interface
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

// // Delivery addresses table
// export interface DeliveryAddress extends BaseEntity {
//   user_id: string;
//   address_name: string;
//   full_address: string;
//   latitude?: number;
//   longitude?: number;
//   is_default: boolean;
// }

// Stores table
export interface Store extends BaseEntity {
  user_id: string;
  name: string;
  description?: string;
  address: string;
  latitude?: number;
  longitude?: number;
  social_links: SocialLink[];
  category: StoreCategory;
  opening_time: string; // TIME format
  closing_time: string; // TIME format
  active_days: DayOfWeek[];
  store_images: string[];
  average_rating: number;
  total_reviews: number;
  is_verified: boolean;
  is_active: boolean;
}

// Products table
export interface Product extends BaseEntity {
  store_id: string;
  name: string;
  description?: string;
  category: ProductCategoryEnum;
  product_images: string[];
  price: number;
  discount_percentage: number;
  discounted_price: number; // Generated column
  trending_score: number;
  is_promoted: boolean;
  is_available: boolean;
  is_active: boolean;
}

// Special deals table
export interface SpecialDeal extends BaseEntity {
  store_id: string;
  product_id: string;
  deal_title: string;
  deal_description?: string;
  original_price: number;
  special_price: number;
  discount_percentage: number; // Generated column
  start_date: string;
  end_date: string;
  is_active: boolean;
}

// Orders table
export interface Order extends BaseEntity {
  buyer_id: string;
  seller_id: string;
  store_id: string;
  delivery_address_id?: string;
  subtotal: number;
  delivery_fee: number;
  tax_amount: number;
  total_amount: number;
  custom_instructions?: string;
  order_status: OrderStatus;
  rejection_reason?: string;
  estimated_delivery_time?: string;
  actual_delivery_time?: string;
}

// Order items table
export interface OrderItem extends BaseEntityWithoutUpdate {
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  item_total: number; // Generated column
}

// Order status history table
export interface OrderStatusHistory extends BaseEntityWithoutUpdate {
  order_id: string;
  status: OrderStatus;
  notes?: string;
}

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
}

// User favorites table
export interface UserFavorite extends BaseEntityWithoutUpdate {
  user_id: string;
  store_id?: string;
  product_id?: string;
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

// Notifications table
export interface Notification extends BaseEntity {
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, any>; // JSONB
  status: NotificationStatus;
  read_at?: string;
}

// Notification preferences table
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

// Push notification tokens table
export interface PushNotificationToken extends BaseEntity {
  user_id: string;
  token: string; // Unique
  platform: string;
  is_active: boolean;
}

// Add to types/database.ts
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
