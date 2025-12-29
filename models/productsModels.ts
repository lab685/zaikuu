import { ProductCategoryEnum } from "@/models";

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
  is_promoted: boolean;
  is_available: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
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

export interface Review {
  id: string;
  order_id?: string; // Required for product reviews
  product_id?: string; // Present for product reviews (mutually exclusive with store_id)
  store_id?: string; // Present for store reviews (mutually exclusive with product_id)
  buyer_id: string;
  seller_id: string;
  user_name: string;
  rating: number; // 0-10 scale
  comment: string; // Maps to review_text in DB
  seller_response?: string; // Store owner can respond
  helpful_votes?: number;
  is_active?: boolean;
  created_at: string;
  updated_at?: string;
}
