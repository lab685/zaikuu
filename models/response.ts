// types/response.ts
// Response models for API endpoints - enhanced versions with computed fields and relations

import {
  AdminSupportTicket,
  ChatMessage,
  ChatRoom,
  Notification,
  Order,
  OrderItem,
  OrderStatusHistory,
  Product,
  Profile,
  Review,
  SpecialDeal,
  Store,
  SupportMessage,
} from "./database";
import { OrderStatus, ProductCategoryEnum } from "./enums";
import { DeliveryAddress } from "./usersModels";

// Re-export AuthResponse from authModels for single source of truth
export type { AuthResponse } from "./authModels";

// UNUSED: Not currently referenced in the project
// Standard API response wrapper
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errors?: Record<string, string[]>;
  meta?: {
    timestamp: string;
    request_id?: string;
    version?: string;
  };
}

// UNUSED: Not currently referenced in the project
// Paginated response
export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  meta?: {
    timestamp: string;
    request_id?: string;
  };
}

// UNUSED: Not currently referenced in the project
export interface RefreshTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  expires_at: number;
}

// UNUSED: Not currently referenced in the project
// Profile responses
export interface ProfileResponse extends Profile {
  full_name?: string; // Computed: first_name + last_name
  delivery_addresses?: DeliveryAddress[];
  store?: StoreResponse;
  total_orders?: number;
  total_spent?: number;
  average_rating_given?: number;
}

// UNUSED: Not currently referenced in the project
export interface PublicProfileResponse {
  id: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  profile_image?: string;
  user_type: number;
  vendor_business_name?: string;
  is_verified?: boolean;
  created_at: string;
}

// UNUSED: Not currently referenced in the project
// Store responses
export interface StoreResponse extends Store {
  owner?: PublicProfileResponse;
  distance?: number; // Computed based on user location
  estimated_delivery_time?: number; // In minutes
  is_open?: boolean; // Computed based on current time and active_days
  is_favorited?: boolean; // For authenticated user
  product_count?: number;
  recent_reviews?: ReviewResponse[];
}

// UNUSED: Not currently referenced in the project
export interface StoreListItemResponse {
  id: string;
  name: string;
  description?: string;
  category: number;
  store_images: string[];
  average_rating: number;
  total_reviews: number;
  opening_time: string;
  closing_time: string;
  is_open: boolean;
  is_verified: boolean;
  distance?: number;
  estimated_delivery_time?: number;
  is_favorited?: boolean;
}

// UNUSED: Not currently referenced in the project
export interface StoreDetailResponse extends StoreResponse {
  products?: ProductResponse[];
  special_deals?: SpecialDealResponse[];
  opening_hours?: {
    day: number;
    is_open: boolean;
    opening_time?: string;
    closing_time?: string;
  }[];
}

// UNUSED: Not currently referenced in the project
// Product responses
export interface ProductResponse extends Product {
  store?: {
    id: string;
    name: string;
    average_rating: number;
    is_verified: boolean;
    estimated_delivery_time?: number;
  };
  is_favorited?: boolean;
  review_count?: number;
  average_rating?: number;
  recent_reviews?: ReviewResponse[];
  special_deal?: SpecialDealResponse;
}

// UNUSED: Not currently referenced in the project
export interface ProductListItemResponse {
  id: string;
  name: string;
  description?: string;
  category: number;
  product_images: string[];
  price: number;
  discount_percentage: number;
  discounted_price: number;
  is_promoted: boolean;
  store_name: string;
  store_rating: number;
  is_favorited?: boolean;
  special_deal?: {
    special_price: number;
    discount_percentage: number;
  };
}

// UNUSED: Not currently referenced in the project
// Special deal responses
export interface SpecialDealResponse extends SpecialDeal {
  product?: {
    id: string;
    name: string;
    product_images: string[];
    price: number;
  };
  store?: {
    id: string;
    name: string;
  };
  is_active_now?: boolean; // Computed based on dates
  time_remaining?: number; // Minutes until deal expires
}

// UNUSED: Not currently referenced in the project
// Order responses
export interface OrderResponse extends Order {
  buyer?: PublicProfileResponse;
  seller?: PublicProfileResponse;
  store?: {
    id: string;
    name: string;
    store_images: string[];
    address: string;
    phone_no?: string;
  };
  delivery_address?: DeliveryAddress;
  order_items?: OrderItemResponse[];
  status_history?: OrderStatusHistory[];
  can_cancel?: boolean; // Computed based on status and time
  can_review?: boolean; // For buyer, if delivered and not reviewed
}

// UNUSED: Not currently referenced in the project
export interface OrderItemResponse extends OrderItem {
  product?: {
    id: string;
    name: string;
    product_images: string[];
    category: number;
  };
}

// UNUSED: Not currently referenced in the project
export interface OrderSummaryResponse {
  id: string;
  store_id: string;
  store_name: string;
  store_image?: string;
  order_status: OrderStatus;
  total_amount: number;
  items_count: number;
  estimated_delivery_time?: string;
  created_at: string;
  can_track?: boolean;
}

// UNUSED: Not currently referenced in the project
// Review responses
export interface ReviewResponse extends Review {
  buyer?: {
    id: string;
    first_name?: string;
    profile_image?: string;
  };
  product?: {
    id: string;
    name: string;
    product_images: string[];
  };
  store?: {
    id: string;
    name: string;
  };
  time_ago?: string; // Computed relative time
  is_helpful?: boolean; // If current user found it helpful
}

// UNUSED: Not currently referenced in the project
// Chat responses
export interface ChatRoomResponse extends ChatRoom {
  student?: PublicProfileResponse;
  vendor?: PublicProfileResponse;
  order?: {
    id: string;
    order_status: OrderStatus;
    total_amount: number;
  };
  last_message?: ChatMessageResponse;
  unread_count?: number; // For current user
}

// UNUSED: Not currently referenced in the project
export interface ChatMessageResponse extends ChatMessage {
  sender?: {
    id: string;
    first_name?: string;
    profile_image?: string;
  };
  is_own_message?: boolean; // If sent by current user
  time_ago?: string;
}

// UNUSED: Not currently referenced in the project
// Support responses
export interface SupportTicketResponse extends AdminSupportTicket {
  messages?: SupportMessageResponse[];
  unread_count?: number;
  last_message?: SupportMessageResponse;
}

// UNUSED: Not currently referenced in the project
export interface SupportMessageResponse extends SupportMessage {
  sender?: {
    id: string;
    first_name?: string;
    is_admin: boolean;
  };
  time_ago?: string;
}

// UNUSED: Not currently referenced in the project
// Notification responses
export interface NotificationResponse extends Notification {
  time_ago?: string;
  action_url?: string; // Deep link or URL for the notification
}

// UNUSED: Not currently referenced in the project
// Dashboard responses
export interface VendorDashboardResponse {
  store: StoreResponse;
  stats: {
    total_orders: number;
    pending_orders: number;
    today_orders: number;
    total_revenue: number;
    today_revenue: number;
    average_rating: number;
    total_products: number;
    active_products: number;
  };
  recent_orders: OrderSummaryResponse[];
  recent_reviews: ReviewResponse[];
  pending_actions: {
    orders_to_confirm: number;
    orders_to_prepare: number;
    reviews_to_respond: number;
  };
  revenue_chart?: {
    date: string;
    revenue: number;
    orders: number;
  }[];
}

// UNUSED: Not currently referenced in the project
export interface StudentDashboardResponse {
  user: ProfileResponse;
  stats: {
    total_orders: number;
    favorite_stores: number;
    favorite_products: number;
    total_spent: number;
    total_saved: number; // From discounts
  };
  recent_orders: OrderSummaryResponse[];
  favorite_stores: StoreListItemResponse[];
  recommended_products: ProductListItemResponse[];
  active_chats?: ChatRoomResponse[];
}

// UNUSED: Not currently referenced in the project
// Search and filter responses
export interface SearchResponse<T> extends PaginatedResponse<T> {
  filters_applied: {
    category?: number;
    price_range?: { min: number; max: number };
    rating_min?: number;
    location?: { latitude: number; longitude: number; radius: number };
    is_open?: boolean;
    has_deals?: boolean;
  };
  sorting: {
    sort_by: string;
    sort_order: string;
  };
}

// UNUSED: Not currently referenced in the project
// Analytics responses
export interface AnalyticsResponse {
  period: {
    start_date: string;
    end_date: string;
  };
  metrics: {
    total_orders: number;
    total_revenue: number;
    average_order_value: number;
    total_customers: number;
    repeat_customers: number;
    average_rating: number;
    total_reviews: number;
  };
  trends: {
    date: string;
    orders: number;
    revenue: number;
    customers: number;
  }[];
  top_products?: {
    product: ProductListItemResponse;
    orders: number;
    revenue: number;
  }[];
  top_categories?: {
    category: ProductCategoryEnum;
    orders: number;
    revenue: number;
  }[];
}

// UNUSED: Not currently referenced in the project
// File upload responses
export interface FileUploadResponse {
  url: string;
  path: string;
  bucket: string;
  size: number;
  mime_type: string;
  uploaded_at: string;
}

// UNUSED: Not currently referenced in the project
// Location responses
export interface LocationResponse {
  address: string;
  latitude: number;
  longitude: number;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
}

// UNUSED: Not currently referenced in the project
// Validation error response
export interface ValidationErrorResponse {
  success: false;
  error: string;
  errors: Record<string, string[]>;
  error_code: string;
}

// UNUSED: Not currently referenced in the project
// Real-time responses (for websockets/subscriptions)
export interface OrderUpdateResponse {
  order_id: string;
  status: OrderStatus;
  estimated_delivery_time?: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  message?: string;
  timestamp: string;
}

// UNUSED: Not currently referenced in the project
export interface ChatMessageUpdateResponse {
  room_id: string;
  message: ChatMessageResponse;
  unread_count: number;
}

// UNUSED: Not currently referenced in the project
// Health check response
export interface HealthCheckResponse {
  status: "healthy" | "unhealthy";
  timestamp: string;
  version: string;
  uptime: number;
  database: "connected" | "disconnected";
  storage: "available" | "unavailable";
}
