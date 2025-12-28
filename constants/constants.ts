// api/constants.ts
// Shared constants for API and database operations

// Database table names
export const TABLES = {
  PUBLIC_PROFILES: "users", // Using existing table name
  USERS: "users",
  DELIVERY_ADDRESSES: "delivery_addresses",
  STORES: "stores",
  PRODUCTS: "products",
  SPECIAL_DEALS: "special_deals",
  ORDERS: "orders",
  ORDER_ITEMS: "order_items",
  ORDER_STATUS_HISTORY: "order_status_history",
  REVIEWS: "reviews",
  USER_FAVORITES: "user_favorites",
  CHAT_ROOMS: "chat_rooms",
  CHAT_MESSAGES: "chat_messages",
  ADMIN_SUPPORT_TICKETS: "admin_support_tickets",
  SUPPORT_MESSAGES: "support_messages",
  NOTIFICATIONS: "notifications",
  NOTIFICATION_PREFERENCES: "notification_preferences",
  PUSH_NOTIFICATION_TOKENS: "push_notification_tokens",
} as const;

// Storage bucket names
export const STORAGE_BUCKETS = {
  USER_PROFILES: "user-profiles",
  STORE_IMAGES: "store-images",
  PRODUCT_IMAGES: "product-images",
  CHAT_IMAGES: "chat-images",
} as const;
