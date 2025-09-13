// ==================================================================
// PRODUCT TYPES
// ==================================================================
import { ProductCategory } from "./common";
import { Review } from "./review";
import { Store } from "./store";

// Database Model
export interface Product {
  id: string;
  store_id: string;
  name: string;
  description?: string;
  category: ProductCategory;
  product_images: string[];
  price: number;
  discount_percentage: number;
  discounted_price: number;
  trending_score: number;
  is_promoted: boolean;
  is_available: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Relations
  store?: Store;
}

// Request Models
export interface CreateProductRequest {
  store_id: string;
  name: string;
  description?: string;
  category: ProductCategory;
  product_images?: string[];
  price: number;
  discount_percentage?: number;
  is_promoted?: boolean;
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  category?: ProductCategory;
  product_images?: string[];
  price?: number;
  discount_percentage?: number;
  is_promoted?: boolean;
  is_available?: boolean;
  is_active?: boolean;
}

// Response Models
export interface ProductDetailResponse extends Omit<Product, "store"> {
  store?: {
    id: string;
    name: string;
    average_rating: number;
    is_verified: boolean;
  };
  recent_reviews?: Review[];
  is_favorited?: boolean;
}
