// ==================================================================
// DEALS API INTERFACES
// ==================================================================

export interface SpecialDeal {
  id: string;
  store_id: string;
  product_id: string;
  deal_title: string;
  deal_description?: string;
  original_price: number;
  special_price: number;
  discount_percentage: number;
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateSpecialDealRequest {
  product_id: string;
  deal_title: string;
  deal_description?: string;
  special_price: number;
  start_date: string;
  end_date: string;
}

export interface UpdateSpecialDealRequest {
  deal_title?: string;
  deal_description?: string;
  special_price?: number;
  discount_percentage?: number;
  start_date?: string;
  end_date?: string;
  is_active?: boolean;
}

export interface SpecialDealWithProduct extends SpecialDeal {
  product: {
    id: string;
    name: string;
    price: number;
    product_images: string[];
    category: string;
  };
}

export interface DealStats {
  total_deals: number;
  active_deals: number;
  expired_deals: number;
  total_savings_offered: number;
}
