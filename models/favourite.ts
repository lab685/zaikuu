// types/common.ts

export enum UserType {
  STUDENT = "STUDENT",
  SELLER = "SELLER",
  ADMIN = "ADMIN",
}

export enum OrderStatus {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
  PREPARING = "PREPARING",
  READY = "READY",
  OUT_FOR_DELIVERY = "OUT_FOR_DELIVERY",
  DELIVERED = "DELIVERED",
  CANCELLED = "CANCELLED",
  REJECTED = "REJECTED",
}

export enum StoreCategory {
  FOOD_BEVERAGE = "FOOD_BEVERAGE",
  BOOKS_STATIONERY = "BOOKS_STATIONERY",
  ELECTRONICS = "ELECTRONICS",
  CLOTHING_FASHION = "CLOTHING_FASHION",
  HEALTH_BEAUTY = "HEALTH_BEAUTY",
  SPORTS_FITNESS = "SPORTS_FITNESS",
  HOME_GARDEN = "HOME_GARDEN",
  SERVICES = "SERVICES",
  OTHER = "OTHER",
}

export enum ProductCategory {
  FOOD_BEVERAGE = "FOOD_BEVERAGE",
  BOOKS_STATIONERY = "BOOKS_STATIONERY",
  ELECTRONICS = "ELECTRONICS",
  CLOTHING_FASHION = "CLOTHING_FASHION",
  HEALTH_BEAUTY = "HEALTH_BEAUTY",
  SPORTS_FITNESS = "SPORTS_FITNESS",
  HOME_GARDEN = "HOME_GARDEN",
  SERVICES = "SERVICES",
  OTHER = "OTHER",
}

export enum DayOfWeek {
  MONDAY = "MONDAY",
  TUESDAY = "TUESDAY",
  WEDNESDAY = "WEDNESDAY",
  THURSDAY = "THURSDAY",
  FRIDAY = "FRIDAY",
  SATURDAY = "SATURDAY",
  SUNDAY = "SUNDAY",
}

export interface SocialLink {
  platform:
    | "facebook"
    | "instagram"
    | "twitter"
    | "youtube"
    | "website"
    | "whatsapp";
  url: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: "asc" | "desc";
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    current_page: number;
    per_page: number;
    total: number;
    total_pages: number;
    has_next_page: boolean;
    has_prev_page: boolean;
  };
}
