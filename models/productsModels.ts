import { ProductCategoryEnum } from "./enums";
import type { ActiveDealInfo } from "@/utils/dealPricing";

/** Optional add-on shown on the product detail page (products.customizations) */
export interface ProductCustomization {
  name: string;
  /** Extra price in ₹ added when selected */
  price?: number;
}

/** products.nutritional_info */
export interface ProductNutritionalInfo {
  calories?: number;
  protein?: string;
  carbs?: string;
  fat?: string;
}

export interface Product {
  id: string;
  store_id: string;
  // user_id: string;
  name: string;
  description?: string;
  category: ProductCategoryEnum;
  product_images: string[];
  price: number;
  discount_percentage: number;
  discounted_price: number;
  trending_score: number;
  /** Denormalized 0-5 rating kept in sync by the update_product_rating trigger */
  average_rating: number;
  total_reviews: number;
  is_promoted: boolean;
  is_available: boolean;
  is_active: boolean;
  ingredients?: string[];
  allergens?: string[];
  customizations?: ProductCustomization[];
  nutritional_info?: ProductNutritionalInfo | null;
  preparation_time?: string;
  created_at: string;
  updated_at: string;
  /** Lowest active deal for this product, computed client-side by
   *  ProductsClient from the deal_products embed (not a DB column). */
  active_deal?: ActiveDealInfo | null;
}

export interface ProductWithStore extends Product {
  store?: {
    id: string;
    name: string;
    average_rating: number;
    is_verified: boolean;
    address: string;
  };
  is_favorited?: boolean;
}

export interface CreateProductRequest {
  name: string;
  description?: string;
  category: ProductCategoryEnum;
  price: number;
  discount_percentage?: number;
  is_promoted?: boolean;
  product_images?: string[];
  ingredients?: string[];
  allergens?: string[];
  customizations?: ProductCustomization[];
  nutritional_info?: ProductNutritionalInfo | null;
  preparation_time?: string;
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  category?: ProductCategoryEnum;
  price?: number;
  discount_percentage?: number;
  is_promoted?: boolean;
  is_available?: boolean;
  is_active?: boolean;
  product_images?: string[];
  ingredients?: string[];
  allergens?: string[];
  customizations?: ProductCustomization[];
  nutritional_info?: ProductNutritionalInfo | null;
  preparation_time?: string;
}

export interface ProductSearchFilters {
  query?: string;
  category?: ProductCategoryEnum;
  store_id?: string;
  min_price?: number;
  max_price?: number;
  is_available?: boolean;
  is_promoted?: boolean;
  sort_by?: "price" | "name" | "rating" | "newest" | "trending";
  sort_order?: "asc" | "desc";
  /** Max rows to return (default 100) */
  limit?: number;
  /** Rows to skip, for pagination */
  offset?: number;
}

export interface ProductCategory {
  id: string;
  name: string;
  description?: string;
  image?: string;
  product_count: number;
}

export interface TrendingProduct extends Product {
  store_name: string;
  order_count: number;
  revenue: number;
}

export interface ProductStats {
  total_orders: number;
  total_revenue: number;
  average_rating: number;
  total_reviews: number;
  views_count: number;
}

// Product detail view interfaces
export interface ProductDetails {
  id: string;
  name: string;
  price: number;
  images: string[];
  vendor: string;
  vendor_id: string;
  category: string;
  rating: number;
  reviews: number;
  inStock: boolean;
  description: string;
  ingredients: string[];
  preparationTime: string;
  vendorLocation: string;
  discount?: number;
  nutritionalInfo?: {
    calories: number;
    protein: string;
    carbs: string;
    fat: string;
  };
}

export type { Review } from "./database";
