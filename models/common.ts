// ==================================================================
// COMMON TYPES & ENUMS
// ==================================================================

// User-related enums
export enum UserType {
  STUDENT = 0,
  VENDOR = 1,
}

export enum UserStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  SUSPENDED = "suspended",
  PENDING_VERIFICATION = "pending_verification",
}

// Order-related enums
export enum OrderStatus {
  INITIATED = "initiated",
  CONFIRMED = "confirmed",
  PREPARING = "preparing",
  OUT_FOR_DELIVERY = "out_for_delivery",
  DELIVERED = "delivered",
  CANCELLED = "cancelled",
  REJECTED = "rejected",
}

export enum PaymentStatus {
  PENDING = "pending",
  PAID = "paid",
  FAILED = "failed",
  REFUNDED = "refunded",
  PARTIALLY_REFUNDED = "partially_refunded",
}

// Store-related enums
export enum StoreStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  SUSPENDED = "suspended",
  PENDING_APPROVAL = "pending_approval",
  TEMPORARILY_CLOSED = "temporarily_closed",
}

export enum StoreCategory {
  RESTAURANT = 0,
  CAFE = 1,
  FAST_FOOD = 2,
  GROCERY = 3,
  BAKERY = 4,
  BEVERAGES = 5,
  SNACKS = 6,
  PHARMACY = 7,
  STATIONERY = 8,
  CLOTHING = 9,
  ELECTRONICS = 10,
  BOOKS = 11,
}

// Product-related enums
export enum ProductStatus {
  AVAILABLE = "available",
  OUT_OF_STOCK = "out_of_stock",
  DISCONTINUED = "discontinued",
  TEMPORARILY_UNAVAILABLE = "temporarily_unavailable",
}

export enum ProductCategory {
  FOOD = "food",
  BEVERAGES = "beverages",
  SNACKS = "snacks",
  DESSERTS = "desserts",
  GROCERIES = "groceries",
  MEDICINES = "medicines",
  STATIONERY = "stationery",
  CLOTHING = "clothing",
  ELECTRONICS = "electronics",
  BOOKS = "books",
  ACCESSORIES = "accessories",
  OTHER = "other",
}

// Time-related enums
export enum DayOfWeek {
  MONDAY = 0,
  TUESDAY = 1,
  WEDNESDAY = 2,
  THURSDAY = 3,
  FRIDAY = 4,
  SATURDAY = 5,
  SUNDAY = 6,
}

// Notification-related enums
export enum NotificationType {
  ORDER_UPDATE = "order_update",
  NEW_ORDER = "new_order",
  PAYMENT_UPDATE = "payment_update",
  STORE_UPDATE = "store_update",
  SYSTEM_ANNOUNCEMENT = "system_announcement",
  CHAT_MESSAGE = "chat_message",
}

export enum NotificationStatus {
  UNREAD = "unread",
  READ = "read",
  ARCHIVED = "archived",
}

// Address-related enums
export enum AddressType {
  HOME = "home",
  WORK = "work",
  DORM = "dorm",
  OTHER = "other",
}

// Legacy type exports for backward compatibility
export type UserTypeString = "student" | "vendor";
export type OrderStatusString =
  | "initiated"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "rejected";
export type DayOfWeekString =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";
export type StoreCategoryString =
  | "restaurant"
  | "cafe"
  | "fast_food"
  | "grocery"
  | "bakery"
  | "beverages"
  | "snacks"
  | "pharmacy"
  | "stationery"
  | "clothing"
  | "electronics"
  | "books"
  | "other";
export type ProductCategoryString =
  | "food"
  | "beverages"
  | "snacks"
  | "desserts"
  | "groceries"
  | "medicines"
  | "stationery"
  | "clothing"
  | "electronics"
  | "books"
  | "accessories"
  | "other";

// Social Link Interface
export interface SocialLink {
  platform: string;
  url: string;
}
