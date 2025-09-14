// ==================================================================
// COMMON TYPES & ENUMS
// ==================================================================

export enum UserType {
  Student = 0,
  Vendor = 1,
}

export enum OrderStatus {
  Initiated = 0,
  Confirmed = 1,
  Preparing = 2,
  OutForDelivery = 3,
  Delivered = 4,
  Cancelled = 5,
  Rejected = 6,
}

export enum DayOfWeek {
  Monday = 0,
  Tuesday = 1,
  Wednesday = 2,
  Thursday = 3,
  Friday = 4,
  Saturday = 5,
  Sunday = 6,
}

export enum StoreCategory {
  Restaurant = 0,
  Cafe = 1,
  FastFood = 2,
  Grocery = 3,
  Bakery = 4,
  Beverages = 5,
  Snacks = 6,
  Pharmacy = 7,
  Stationery = 8,
  Clothing = 9,
  Electronics = 10,
  Books = 11,
  Other = 12,
}

export enum ProductCategory {
  Food = 0,
  Beverages = 1,
  Snacks = 2,
  Desserts = 3,
  Groceries = 4,
  Medicines = 5,
  Stationery = 6,
  Clothing = 7,
  Electronics = 8,
  Books = 9,
  Accessories = 10,
  Other = 11,
}

// Social Link Interface
export interface SocialLink {
  platform: string;
  url: string;
}
