// models/vendorModels.ts
// Vendor/Store related UI and form models

import { DayOfWeek } from "./enums";

// Lightweight product interface for vendor detail views
export interface VendorProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  is_available: boolean;
  discount?: number;
}

export interface Vendor {
  id: string;
  name: string;
  description: string;
  category: string;
  image: string;
  rating: number;
  reviews: number;
  distance: number;
  estimatedDelivery: string;
  isOpen: boolean;
  openingTime: string;
  closingTime: string;
  specialOffers?: string;
}

export interface DealFormData {
  /** Selected product ids (campaign products, in selection order) */
  product_ids: string[];
  /** product_id → special price string */
  special_prices: Record<string, string>;
  deal_title: string;
  deal_description: string;
  start_date: string;
  end_date: string;
}

export interface DaySchedule {
  day: DayOfWeek;
  displayName: string;
  isActive: boolean;
  openTime: string;
  closeTime: string;
}

export interface StoreFormData {
  name: string;
  description: string;
  category: number;
  address: string;
  social_links: { platform: string; url: string }[];
}

export interface ProductFormData {
  name: string;
  description: string;
  category: number;
  price: string;
  discount_percentage: string;
  is_available?: boolean;
  is_promoted: boolean;
  product_images: string[];
  /** Comma-separated ingredient names */
  ingredients: string;
  /** Comma-separated allergen names */
  allergens: string;
  preparation_time: string;
  nutritional_info: {
    calories: string;
    protein: string;
    carbs: string;
    fat: string;
  };
  customizations: { name: string; price: string }[];
}

// Vendor detail view interfaces
export interface VendorDetails {
  id: string;
  name: string;
  description: string;
  category: string;
  images: string[];
  rating: number;
  reviews: number;
  distance: number;
  estimatedDelivery: string;
  isOpen: boolean;
  openingTime: string;
  closingTime: string;
  phone: string;
  address: string;
  minimumOrder: number;
  deliveryFee: number;
  specialOffers?: string;
  products: VendorProduct[];
}

export interface PopularVendor {
  id: string;
  name: string;
  category: string;
  rating: number;
  image: string;
  distance: number;
  deliveryTime: string;
  estimatedDelivery: string;
  minimumOrder: number;
  isOpen: boolean;
}
