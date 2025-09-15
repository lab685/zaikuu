// ==================================================================
// STORE TYPES
// ==================================================================
import { DayOfWeek, SocialLink, StoreCategory } from "./common";
import { Address, User } from "./user";
import { Product } from "./product";
import { SpecialDeal } from "./deal";
import { Review } from "./review";

// Database Model
export interface Store {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  category: StoreCategory;
  address_id?: string;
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
  // Relations
  // address?: Address;
  // owner?: User;
}

// Request Models
export interface CreateStoreRequest {
  name: string;
  description?: string;
  category: StoreCategory;
  address_id?: string;
  social_links?: SocialLink[];
  opening_time: string;
  closing_time: string;
  active_days: DayOfWeek[];
  store_images?: string[];
}

export interface UpdateStoreRequest {
  name?: string;
  description?: string;
  category?: StoreCategory;
  address_id?: string;
  social_links?: SocialLink[];
  opening_time?: string;
  closing_time?: string;
  active_days?: DayOfWeek[];
  store_images?: string[];
  is_active?: boolean;
}

// Response Models
export interface StoreDetailResponse extends Store {
  address?: Address;
  owner?: User;
  products?: Product[];
  special_deals?: SpecialDeal[];
  recent_reviews?: Review[];
}

export interface StoreListResponse {
  id: string;
  name: string;
  category: StoreCategory;
  average_rating: number;
  total_reviews: number;
  store_images: string[];
  opening_time: string;
  closing_time: string;
  is_open: boolean;
  distance?: number; // calculated field
  estimated_delivery_time?: number; // in minutes
}
