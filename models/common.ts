// ==================================================================
// COMMON TYPES & ENUMS
// ==================================================================

// User-related enums
export enum UserType {
  STUDENT = "student",
  VENDOR = "vendor",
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
  RESTAURANT = "restaurant",
  CAFE = "cafe",
  FAST_FOOD = "fast_food",
  GROCERY = "grocery",
  BAKERY = "bakery",
  BEVERAGES = "beverages",
  SNACKS = "snacks",
  PHARMACY = "pharmacy",
  STATIONERY = "stationery",
  CLOTHING = "clothing",
  ELECTRONICS = "electronics",
  BOOKS = "books",
  OTHER = "other",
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
  MONDAY = "monday",
  TUESDAY = "tuesday",
  WEDNESDAY = "wednesday",
  THURSDAY = "thursday",
  FRIDAY = "friday",
  SATURDAY = "saturday",
  SUNDAY = "sunday",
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
