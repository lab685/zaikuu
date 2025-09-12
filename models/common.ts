// ==================================================================
// COMMON TYPES & ENUMS
// ==================================================================

export type UserType = "student" | "vendor";
export type OrderStatus =
  | "initiated"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "rejected";
export type DayOfWeek =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";
export type StoreCategory =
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
export type ProductCategory =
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
