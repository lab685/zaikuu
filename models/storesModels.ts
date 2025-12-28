import { DayOfWeek, StoreCategory } from "./enums";

export interface Store {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  category: StoreCategory;
  address: string;
  latitude?: number;
  longitude?: number;
  social_links: SocialLink[];
  opening_time: string;
  closing_time: string;
  active_days: DayOfWeek[];
  store_images: string[];
  average_rating: number;
  total_reviews: number;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialLink {
  platform: string;
  url: string;
}

export interface CreateStoreRequest {
  name: string;
  description?: string;
  category: StoreCategory;
  address: string;
  latitude?: number;
  longitude?: number;
  social_links?: SocialLink[];
  opening_time: string;
  closing_time: string;
  active_days: DayOfWeek[];
}

export interface UpdateStoreRequest {
  name?: string;
  description?: string;
  category?: StoreCategory;
  address?: string;
  latitude?: number;
  longitude?: number;
  social_links?: SocialLink[];
  opening_time?: string;
  closing_time?: string;
  active_days?: DayOfWeek[];
  store_images?: string[];
  is_active?: boolean;
}

export interface StoreWithDetails extends Store {
  owner?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone_no?: string;
  };
  products?: Product[];
  recent_reviews?: Review[];
  is_favorited?: boolean;
  distance?: number;
  is_open?: boolean;
}

export interface StoreListItem {
  id: string;
  name: string;
  address: string;
  category: StoreCategory;
  store_images: string[];
  average_rating: number;
  total_reviews: number;
  opening_time: string;
  closing_time: string;
  is_open: boolean;
  is_active: boolean;
  distance?: number;
  estimated_delivery_time?: number;
}

export interface StoreSearchFilters {
  query?: string;
  category?: StoreCategory;
  is_open?: boolean;
  min_rating?: number;
  max_distance?: number;
  sort_by?: "distance" | "rating" | "name" | "newest";
  sort_order?: "asc" | "desc";
}

export interface StoreStats {
  total_products: number;
  total_orders: number;
  total_revenue: number;
  average_rating: number;
  total_reviews: number;
}

// Import types from other modules
interface Product {
  id: string;
  name: string;
  price: number;
  product_images: string[];
  is_available: boolean;
}

interface Review {
  id: string;
  order_id?: string; // Required for product reviews
  product_id?: string; // Present for product reviews (mutually exclusive with store_id)
  store_id?: string; // Present for store reviews (mutually exclusive with product_id)
  buyer_id: string;
  seller_id: string;
  rating: number; // 0-10 scale
  review_text?: string;
  buyer_name?: string; // Joined from users table
  seller_response?: string; // Store owner can respond
  helpful_votes?: number;
  is_active?: boolean;
  created_at: string;
  updated_at?: string;
}
