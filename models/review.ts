// ==================================================================
// REVIEW TYPES
// ==================================================================
import { User } from "./user";
import { Product } from "./product";
import { Order } from "./order";

// Database Model
export interface Review {
  id: string;
  order_id: string;
  product_id: string;
  buyer_id: string;
  seller_id: string;
  rating: number;
  review_text?: string;
  seller_response?: string;
  helpful_votes: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Relations
  buyer?: User;
  seller?: User;
  product?: Product;
  order?: Order;
}

// Request Models
export interface CreateReviewRequest {
  order_id: string;
  product_id: string;
  seller_id: string;
  rating: number;
  review_text?: string;
}

export interface UpdateReviewRequest {
  rating?: number;
  review_text?: string;
  seller_response?: string;
}

// Response Models
export interface ReviewResponse extends Review {
  buyer?: {
    id: string;
    first_name: string;
    profile_image?: string;
  };
  product?: {
    id: string;
    name: string;
    product_images: string[];
  };
}
