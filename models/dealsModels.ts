export interface DealProduct {
  id: string;
  deal_id: string;
  product_id: string;
  special_price: number;
  created_at: string;
}

export interface SpecialDeal {
  id: string;
  store_id: string;
  product_id: string | null;
  deal_products?: DealProduct[];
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

export interface SpecialDealWithProduct
  extends Omit<SpecialDeal, "deal_products"> {
  /** null for campaigns (product_id is null); set for legacy single-product deals */
  product: {
    id: string;
    name: string;
    price: number;
    product_images: string[];
    category: number;
  } | null;
  /** Campaign children (embed: deal_products(special_price, product(...))) */
  deal_products?: {
    special_price: number;
    product: {
      id: string;
      name: string;
      price: number;
      product_images: string[];
    } | null;
  }[];
  discount_percentage: number;
}

export interface CreateSpecialDealRequest {
  product_id: string;
  deal_title: string;
  deal_description?: string;
  special_price: number;
  start_date: string;
  end_date: string;
}

/** Campaign creation via the create_deal_with_products RPC */
export interface CreateDealCampaignRequest {
  storeId: string;
  dealTitle: string;
  dealDescription?: string;
  startDate: string;
  endDate: string;
  productIds: string[];
  specialPrices: number[];
}

export interface UpdateSpecialDealRequest {
  deal_title?: string;
  deal_description?: string;
  special_price?: number;
  /** Σ of the products' list prices — kept in sync with the children */
  original_price?: number;
  start_date?: string;
  end_date?: string;
  is_active?: boolean;
  /** Campaign children: when present, all deal_products rows are replaced */
  product_ids?: string[];
  special_prices?: number[];
}

export interface DealStats {
  total_deals: number;
  active_deals: number;
  expired_deals: number;
  total_savings_offered: number;
}
