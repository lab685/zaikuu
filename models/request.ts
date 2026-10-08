// types/request.ts
// Request models for API endpoints - used when creating or updating data

import {
  MessageType,
  NotificationType,
  OrderStatus,
  ProductCategoryEnum,
  StoreCategory,
  SupportTicketCategory,
  SupportTicketPriority,
  SupportTicketStatus,
  UserType,
} from "./enums";

// Re-export requests from authoritative feature models for deduplication
export type {
  CreateStoreRequest,
  UpdateStoreRequest,
} from "./storesModels";

export type {
  CreateProductRequest,
  UpdateProductRequest,
} from "./productsModels";

export type {
  CreateSpecialDealRequest,
  UpdateSpecialDealRequest,
} from "./dealsModels";

export type {
  CreateOrderRequest,
} from "./ordersModels";

export type {
  CreateNotificationRequest,
  UpdateNotificationRequest,
  UpdateNotificationPreferencesRequest,
  RegisterPushTokenRequest,
} from "./notificationsModels";

export type {
  CreateDeliveryAddressRequest,
  UpdateDeliveryAddressRequest,
  UpdateProfileRequest,
} from "./usersModels";

export type {
  CreateSupportTicketRequest,
  SendMessageRequest,
} from "./chatModels";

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

// UNUSED: Not currently referenced in the project
export interface UpdateOrderRequest {
  order_status?: OrderStatus;
  rejection_reason?: string;
  estimated_delivery_time?: string;
  actual_delivery_time?: string;
}

// UNUSED: Not currently referenced in the project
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
  seller_id?: string; // Store owner user_id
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

// UNUSED: Not currently referenced in the project
export interface CreateChatRoomRequest {
  order_id: string;
  student_id: string;
  vendor_id: string;
}

// UNUSED: Not currently referenced in the project
export interface MarkMessageReadRequest {
  message_id: string;
}

// UNUSED: Not currently referenced in the project
export interface UpdateSupportTicketRequest {
  subject?: string;
  description?: string;
  status?: SupportTicketStatus;
  priority?: SupportTicketPriority;
  category?: SupportTicketCategory;
}

// UNUSED: Not currently referenced in the project
export interface CreateSupportMessageRequest {
  ticket_id: string;
  message: string;
  attachments?: string[];
}

// UNUSED: Not currently referenced in the project
export interface MarkNotificationReadRequest {
  notification_ids: string[];
}

// UNUSED: Not currently referenced in the project
export interface UpdatePushTokenRequest {
  is_active?: boolean;
}

// UNUSED: Not currently referenced in the project
export interface FileUploadRequest {
  file: File;
  folder?: string;
}

// UNUSED: Not currently referenced in the project
export interface BulkUpdateProductsRequest {
  product_ids: string[];
  updates: Partial<import("./productsModels").UpdateProductRequest>;
}

// UNUSED: Not currently referenced in the project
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

// UNUSED: Not currently referenced in the project
export interface AnalyticsRequest {
  start_date?: string;
  end_date?: string;
  store_id?: string;
  metric_type?: "orders" | "revenue" | "reviews" | "customers";
  group_by?: "day" | "week" | "month";
}
