// types/request.ts
// Request models for API endpoints - used when creating or updating data

import { SocialLink } from "./database";
import {
  DayOfWeek,
  MessageType,
  NotificationType,
  OrderStatus,
  ProductCategoryEnum,
  StoreCategory,
  SupportTicketCategory,
  SupportTicketPriority,
  SupportTicketStatus,
  UserStatus,
  UserType,
} from "./enums";

// Profile requests
export interface CreateProfileRequest {
  user_type: UserType;
  first_name?: string;
  last_name?: string;
  phone_no?: string;
  profile_image?: string;
  student_id?: string;
  vendor_business_name?: string;
  vendor_license_number?: string;
}

export interface UpdateProfileRequest {
  first_name?: string;
  last_name?: string;
  phone_no?: string;
  profile_image?: string;
  status?: UserStatus;
  user_type?: UserType;
  student_id?: string;
  vendor_business_name?: string;
  vendor_license_number?: string;
  is_active?: boolean;
}

// Delivery address requests
export interface CreateDeliveryAddressRequest {
  address_name: string;
  full_address: string;
  latitude?: number;
  longitude?: number;
  is_default?: boolean;
}

export interface UpdateDeliveryAddressRequest {
  address_name?: string;
  full_address?: string;
  latitude?: number;
  longitude?: number;
  is_default?: boolean;
}

// Store requests
export interface CreateStoreRequest {
  name: string;
  description?: string;
  address: string;
  latitude?: number;
  longitude?: number;
  social_links?: SocialLink[];
  category: StoreCategory;
  opening_time: string;
  closing_time: string;
  active_days: DayOfWeek[];
  store_images?: string[];
}

export interface UpdateStoreRequest {
  name?: string;
  description?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  social_links?: SocialLink[];
  category?: StoreCategory;
  opening_time?: string;
  closing_time?: string;
  active_days?: DayOfWeek[];
  store_images?: string[];
  is_verified?: boolean;
  is_active?: boolean;
}

// Product requests
export interface CreateProductRequest {
  store_id: string;
  name: string;
  description?: string;
  category: ProductCategoryEnum;
  product_images?: string[];
  price: number;
  discount_percentage?: number;
  is_promoted?: boolean;
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  category?: ProductCategoryEnum;
  product_images?: string[];
  price?: number;
  discount_percentage?: number;
  trending_score?: number;
  is_promoted?: boolean;
  is_available?: boolean;
  is_active?: boolean;
}

// Special deal requests
export interface CreateSpecialDealRequest {
  store_id: string;
  product_id: string;
  deal_title: string;
  deal_description?: string;
  original_price: number;
  special_price: number;
  start_date: string;
  end_date: string;
}

export interface UpdateSpecialDealRequest {
  deal_title?: string;
  deal_description?: string;
  original_price?: number;
  special_price?: number;
  start_date?: string;
  end_date?: string;
  is_active?: boolean;
}

// Order requests
export interface CreateOrderRequest {
  seller_id: string;
  store_id: string;
  delivery_address_id?: string;
  items: {
    product_id: string;
    quantity: number;
  }[];
  custom_instructions?: string;
}

export interface UpdateOrderRequest {
  order_status?: OrderStatus;
  rejection_reason?: string;
  estimated_delivery_time?: string;
  actual_delivery_time?: string;
}

export interface AddOrderStatusRequest {
  order_id: string;
  status: OrderStatus;
  notes?: string;
}

// Review requests
export interface CreateReviewRequest {
  order_id?: string; // Required for product reviews
  product_id?: string; // Present for product reviews (mutually exclusive with store_id)
  store_id?: string; // Present for store reviews (mutually exclusive with product_id)
  seller_id: string; // Store owner user_id
  rating: number; // 0-10
  review_text?: string;
}

export interface UpdateReviewRequest {
  rating?: number;
  review_text?: string;
  seller_response?: string;
  is_active?: boolean;
}

// Favorite requests
export interface CreateFavoriteRequest {
  store_id?: string;
  product_id?: string;
}

// Chat requests
export interface CreateChatRoomRequest {
  order_id: string;
  student_id: string;
  vendor_id: string;
}

export interface SendMessageRequest {
  room_id: string;
  message: string;
  message_type?: MessageType;
  image_url?: string;
}

export interface MarkMessageReadRequest {
  message_id: string;
}

// Support ticket requests
export interface CreateSupportTicketRequest {
  subject: string;
  description?: string;
  priority?: SupportTicketPriority;
  category: SupportTicketCategory;
}

export interface UpdateSupportTicketRequest {
  subject?: string;
  description?: string;
  status?: SupportTicketStatus;
  priority?: SupportTicketPriority;
  category?: SupportTicketCategory;
}

export interface CreateSupportMessageRequest {
  ticket_id: string;
  message: string;
  attachments?: string[];
}

// Notification requests
export interface CreateNotificationRequest {
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, any>;
}

export interface UpdateNotificationRequest {
  status?: number; // NotificationStatus
  read_at?: string;
}

export interface MarkNotificationReadRequest {
  notification_ids: string[];
}

export interface UpdateNotificationPreferencesRequest {
  push_notifications?: boolean;
  email_notifications?: boolean;
  order_updates?: boolean;
  new_orders?: boolean;
  chat_messages?: boolean;
  system_announcements?: boolean;
  store_updates?: boolean;
  payment_updates?: boolean;
  sound_enabled?: boolean;
  vibration_enabled?: boolean;
  quiet_hours_enabled?: boolean;
  quiet_hours_start?: string;
  quiet_hours_end?: string;
}

// Push notification token requests
export interface RegisterPushTokenRequest {
  token: string;
  platform: string; // 'ios', 'android', 'web'
}

export interface UpdatePushTokenRequest {
  is_active?: boolean;
}

// File upload requests
export interface FileUploadRequest {
  file: File;
  folder?: string;
}

// Bulk operations
export interface BulkUpdateProductsRequest {
  product_ids: string[];
  updates: Partial<UpdateProductRequest>;
}

export interface BulkCreateOrderItemsRequest {
  order_id: string;
  items: {
    product_id: string;
    quantity: number;
    unit_price: number;
  }[];
}

// Search and filter requests
export interface SearchRequest {
  query?: string;
  category?: StoreCategory | ProductCategoryEnum;
  price_min?: number;
  price_max?: number;
  rating_min?: number;
  latitude?: number;
  longitude?: number;
  radius?: number; // in km
  is_open?: boolean;
  has_deals?: boolean;
  sort_by?: "rating" | "distance" | "price" | "popularity" | "newest";
  sort_order?: "asc" | "desc";
  page?: number;
  limit?: number;
}

// Analytics requests
export interface AnalyticsRequest {
  start_date?: string;
  end_date?: string;
  store_id?: string;
  metric_type?: "orders" | "revenue" | "reviews" | "customers";
  group_by?: "day" | "week" | "month";
}
