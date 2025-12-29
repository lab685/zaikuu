// types/index.ts
// Main export file for all TypeScript types and interfaces

import {
  OrderStatus,
  ProductCategoryEnum,
  StoreCategory,
  UserType,
} from "./enums";

// Export all enums
export * from "./enums";

// Export database types
export * from "./database";

// Export all request types
export * from "./request";

// Export all response types
export * from "./response";

// Export all utility types
export * from "./utility";

// Export notification types
export * from "./notificationsModels";

// Export payment types
export * from "./paymentsModels";

// Export vendor types
export * from "./vendorModels";

// Export UI types
export * from "./uiModels";

// Export user types
export * from "./usersModels";

// Export store types
export * from "./storesModels";

// Export product types
export * from "./productsModels";

// Export order types
export * from "./ordersModels";

// Export cart types
export * from "./cartModels";

// Export chat types
export * from "./chatModels";

// Export auth types
export * from "./authModels";

// Export deals types
export * from "./dealsModels";

// Re-export commonly used types for convenience
// export type {
// ApiResponse,
// Utility types
// CartItem,
// ChatMessage,
// ChatRoom,
// // Coordinates,
// // CreateOrderRequest,
// // CreateProductRequest,
// // Request types
// // CreateStoreRequest,
// // DeliveryTracking,
// Order,
// // OrderResponse,
// // PaginatedResponse,
// Product,
// // ProductResponse,
// // Core database entities
// Profile,
// // Enhanced response types
// // ProfileResponse,
// Review,
// // SearchFilters,
// // Common interfaces
// SocialLink,
// Store,
// StoreResponse,
// UpdateProfileRequest,
// } from "./database";

// Type helper utilities
export type ID = string;
export type Timestamp = string;
export type Email = string;
export type PhoneNumber = string;
export type URL = string;
export type ImageURL = string;

// Common type guards
export const isValidEmail = (email: string): email is Email => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidPhoneNumber = (phone: string): phone is PhoneNumber => {
  const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
  return phoneRegex.test(phone);
};

export const isValidURL = (url: string): url is URL => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// Enum helper functions
export const getUserTypeLabel = (userType: UserType | undefined): string => {
  if (userType === undefined) {
    return "Other";
  }
  switch (userType) {
    case 0:
      return "Student";
    case 1:
      return "Vendor";
    default:
      return "Unknown";
  }
};

export const getOrderStatusLabel = (
  status: OrderStatus | undefined
): string => {
  if (status === undefined) {
    return "Other";
  }

  const labels = [
    "Initiated",
    "Confirmed",
    "Preparing",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
    "Rejected",
  ];
  return labels[status] || "Unknown";
};

export const getStoreCategoryLabel = (
  category: StoreCategory | undefined
): string => {
  if (category === undefined) {
    return "Other";
  }

  const labels = [
    "Restaurant",
    "Cafe",
    "Fast Food",
    "Grocery",
    "Bakery",
    "Beverages",
    "Snacks",
    "Pharmacy",
    "Stationery",
    "Clothing",
    "Electronics",
    "Books",
    "Other",
  ];
  return labels[category] || "Other";
};

export const getProductCategoryLabel = (
  category: ProductCategoryEnum | undefined
): string => {
  if (category === undefined) {
    return "Other";
  }
  const labels = [
    "Food",
    "Beverages",
    "Snacks",
    "Desserts",
    "Groceries",
    "Medicines",
    "Stationery",
    "Clothing",
    "Electronics",
    "Books",
    "Accessories",
    "Other",
  ];
  return labels[category] || "Other";
};

// Common validation schemas (if using a validation library like Yup or Zod)
export const ValidationSchemas = {
  email: (value: string) =>
    isValidEmail(value) || "Please enter a valid email address",
  phone: (value: string) =>
    isValidPhoneNumber(value) || "Please enter a valid phone number",
  required: (value: any) =>
    (value !== null && value !== undefined && value !== "") ||
    "This field is required",
  minLength: (min: number) => (value: string) =>
    value.length >= min || `Minimum ${min} characters required`,
  maxLength: (max: number) => (value: string) =>
    value.length <= max || `Maximum ${max} characters allowed`,
  price: (value: number) => value > 0 || "Price must be greater than 0",
  rating: (value: number) =>
    (value >= 0 && value <= 10) || "Rating must be between 0 and 10",
};

// Default values for forms
export const DefaultValues = {
  profile: {
    first_name: "",
    last_name: "",
    phone_no: "",
    profile_image: null,
  },
  store: {
    name: "",
    description: "",
    address: "",
    category: 0,
    opening_time: "09:00",
    closing_time: "21:00",
    active_days: [0, 1, 2, 3, 4, 5, 6], // All days
    social_links: [],
    store_images: [],
  },
  product: {
    name: "",
    description: "",
    category: 0,
    price: 0,
    discount_percentage: 0,
    product_images: [],
    is_promoted: false,
  },
  deliveryAddress: {
    address_name: "",
    full_address: "",
    latitude: null,
    longitude: null,
    is_default: false,
  },
  searchFilters: {
    category: undefined,
    price_min: undefined,
    price_max: undefined,
    rating_min: undefined,
    is_open: undefined,
    has_deals: undefined,
    distance_max: undefined,
    sort_by: "rating",
    sort_order: "desc",
  },
};

// API endpoints (if you want to centralize them)
export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    LOGOUT: "/auth/logout",
    REFRESH: "/auth/refresh",
    PROFILE: "/auth/profile",
  },

  // Profiles
  PROFILES: {
    BASE: "/profiles",
    UPDATE: (id: string) => `/profiles/${id}`,
    UPLOAD_IMAGE: (id: string) => `/profiles/${id}/upload-image`,
  },

  // Stores
  STORES: {
    BASE: "/stores",
    DETAIL: (id: string) => `/stores/${id}`,
    PRODUCTS: (id: string) => `/stores/${id}/products`,
    SEARCH: "/stores/search",
  },

  // Products
  PRODUCTS: {
    BASE: "/products",
    DETAIL: (id: string) => `/products/${id}`,
    REVIEWS: (id: string) => `/products/${id}/reviews`,
    SEARCH: "/products/search",
  },

  // Orders
  ORDERS: {
    BASE: "/orders",
    DETAIL: (id: string) => `/orders/${id}`,
    STATUS: (id: string) => `/orders/${id}/status`,
    TRACKING: (id: string) => `/orders/${id}/tracking`,
  },

  // Chat
  CHAT: {
    ROOMS: "/chat/rooms",
    MESSAGES: (roomId: string) => `/chat/rooms/${roomId}/messages`,
    SEND: (roomId: string) => `/chat/rooms/${roomId}/send`,
  },

  // Support
  SUPPORT: {
    TICKETS: "/support/tickets",
    MESSAGES: (ticketId: string) => `/support/tickets/${ticketId}/messages`,
  },

  // Notifications
  NOTIFICATIONS: {
    BASE: "/notifications",
    MARK_READ: "/notifications/mark-read",
    PREFERENCES: "/notifications/preferences",
  },
} as const;

// Storage paths
export const STORAGE_PATHS = {
  USER_PROFILES: (userId: string) => `${userId}/profile`,
  STORE_IMAGES: (storeId: string) => `${storeId}/images`,
  PRODUCT_IMAGES: (productId: string) => `${productId}/images`,
  CHAT_IMAGES: (roomId: string) => `${roomId}/images`,
} as const;
