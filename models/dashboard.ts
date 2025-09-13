// ==================================================================
// DASHBOARD TYPES
// ==================================================================
import { User } from "./user";
import { Store, StoreListResponse } from "./store";
import { OrderSummaryResponse } from "./order";
import { ReviewResponse } from "./review";
import { ProductDetailResponse } from "./product";

// Dashboard/Analytics Responses
export interface VendorDashboardResponse {
  store: Store;
  stats: {
    total_orders: number;
    pending_orders: number;
    total_revenue: number;
    average_rating: number;
    total_products: number;
  };
  recent_orders: OrderSummaryResponse[];
  recent_reviews: ReviewResponse[];
}

export interface StudentDashboardResponse {
  user: User;
  stats: {
    total_orders: number;
    favorite_stores: number;
    total_spent: number;
  };
  recent_orders: OrderSummaryResponse[];
  favorite_stores: StoreListResponse[];
  recommended_products: ProductDetailResponse[];
}
