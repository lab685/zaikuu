// types/enums.ts
// All enums and constant types used across the application

export enum UserType {
  STUDENT = 0,
  VENDOR = 1,
}

export enum UserStatus {
  ACTIVE = 0,
  INACTIVE = 1,
  SUSPENDED = 2,
  PENDING_VERIFICATION = 3,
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
  OTHER = 12,
}

export enum ProductCategoryEnum {
  FOOD = 0,
  BEVERAGES = 1,
  SNACKS = 2,
  DESSERTS = 3,
  GROCERIES = 4,
  MEDICINES = 5,
  STATIONERY = 6,
  CLOTHING = 7,
  ELECTRONICS = 8,
  BOOKS = 9,
  ACCESSORIES = 10,
  OTHER = 11,
}

export enum OrderStatus {
  INITIATED = 0,
  CONFIRMED = 1,
  PREPARING = 2,
  OUT_FOR_DELIVERY = 3,
  DELIVERED = 4,
  CANCELLED = 5,
  REJECTED = 6,
}

export enum MessageType {
  TEXT = 0,
  IMAGE = 1,
  SYSTEM = 2,
}

export enum SenderType {
  STUDENT = 0,
  VENDOR = 1,
  ADMIN = 2,
}

export enum SupportTicketStatus {
  OPEN = 0,
  IN_PROGRESS = 1,
  RESOLVED = 2,
  CLOSED = 3,
}

export enum SupportTicketPriority {
  LOW = 0,
  MEDIUM = 1,
  HIGH = 2,
  URGENT = 3,
}

export enum SupportTicketCategory {
  TECHNICAL = 0,
  ORDER = 1,
  PAYMENT = 2,
  ACCOUNT = 3,
  STORE = 4,
  PRODUCT = 5,
  OTHER = 6,
}

export enum NotificationType {
  ORDER_UPDATE = 0,
  NEW_ORDER = 1,
  CHAT_MESSAGE = 2,
  SYSTEM_ANNOUNCEMENT = 3,
  STORE_UPDATE = 4,
  PAYMENT_UPDATE = 5,
  REVIEW_RECEIVED = 6,
  PROMOTION = 7,
}

export enum NotificationStatus {
  UNREAD = 0,
  READ = 1,
  ARCHIVED = 2,
}

// Day of week represented as numbers (0-6 for Monday-Sunday)
export enum DayOfWeek {
  MONDAY = 0,
  TUESDAY = 1,
  WEDNESDAY = 2,
  THURSDAY = 3,
  FRIDAY = 4,
  SATURDAY = 5,
  SUNDAY = 6,
}

// Storage bucket names
export const STORAGE_BUCKETS = {
  USER_PROFILES: "user-profiles",
  STORE_IMAGES: "store-images",
  PRODUCT_IMAGES: "product-images",
  CHAT_IMAGES: "chat-images",
} as const;

export type StorageBucket =
  (typeof STORAGE_BUCKETS)[keyof typeof STORAGE_BUCKETS];
