// ==================================================================
// SPECIAL DEAL TYPES
// ==================================================================
import { Store } from "./store";
import { Product } from "./product";

// Database Model
export interface SpecialDeal {
  id: string;
  store_id: string;
  product_id: string;
  deal_title: string;
  deal_description?: string;
  special_price: number;
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_at: string;
  // Relations
  store?: Store;
  product?: Product;
}

// Request Model
export interface CreateSpecialDealRequest {
  store_id: string;
  product_id: string;
  deal_title: string;
  deal_description?: string;
  special_price: number;
  start_date: string;
  end_date: string;
}
