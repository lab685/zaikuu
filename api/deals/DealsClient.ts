// ==================================================================
// DEALS API CLIENT
// ==================================================================

import { supabase } from "@/utils/supabase";
import type {
  CreateDealCampaignRequest,
  DealStats,
  SpecialDeal,
  SpecialDealWithProduct,
  UpdateSpecialDealRequest,
} from "@/models/dealsModels";

// Legacy single-product embed (product_id FK) + campaign children embed.
// The to-one relation from deal_products to products is named "product".
const DEAL_SELECT = `
  *,
  product:products(
    id,
    name,
    price,
    product_images,
    category
  ),
  deal_products(
    special_price,
    product:products(
      id,
      name,
      price,
      product_images
    )
  )
`;

// Campaigns keep the DB-generated Σ-based discount_percentage; legacy
// single-product rows keep the client recompute off the product price.
function mapDeal(deal: any): SpecialDealWithProduct {
  if (deal.product_id == null || !deal.product) {
    return deal;
  }
  return {
    ...deal,
    discount_percentage: Math.round(
      ((deal.product.price - deal.special_price) / deal.product.price) * 100
    ),
  };
}

export class DealsClient {
  /**
   * Get all deals for a store
   */
  async getStoreDeals(storeId: string): Promise<SpecialDealWithProduct[]> {
    const { data, error } = await supabase
      .from("special_deals")
      .select(DEAL_SELECT)
      .eq("store_id", storeId)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return (data || []).map(mapDeal);
  }

  /**
   * Get active deals for a store
   */
  async getActiveStoreDeals(
    storeId: string
  ): Promise<SpecialDealWithProduct[]> {
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from("special_deals")
      .select(DEAL_SELECT)
      .eq("store_id", storeId)
      .eq("is_active", true)
      .lte("start_date", now)
      .gte("end_date", now)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return (data || []).map(mapDeal);
  }

  /**
   * Create a new campaign deal (multiple products, per-product prices)
   * via the create_deal_with_products RPC. Returns the new deal's id.
   */
  async createDeal(request: CreateDealCampaignRequest): Promise<string> {
    const { data, error } = await supabase.rpc("create_deal_with_products", {
      p_store_id: request.storeId,
      p_deal_title: request.dealTitle,
      p_deal_description: request.dealDescription ?? null,
      p_start_date: request.startDate,
      p_end_date: request.endDate,
      p_product_ids: request.productIds,
      p_special_prices: request.specialPrices,
    });

    if (error) {
      throw new Error(error.message);
    }

    return data as string;
  }

  /**
   * Update a special deal (and its campaign children, when provided)
   */
  async updateDeal(
    dealId: string,
    request: UpdateSpecialDealRequest
  ): Promise<SpecialDeal> {
    const { product_ids, special_prices, ...dealFields } = request;

    const { data, error } = await supabase
      .from("special_deals")
      .update(dealFields)
      .eq("id", dealId)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    if (product_ids && special_prices) {
      const { error: deleteError } = await supabase
        .from("deal_products")
        .delete()
        .eq("deal_id", dealId);

      if (deleteError) {
        throw new Error(deleteError.message);
      }

      if (product_ids.length > 0) {
        const { error: insertError } = await supabase
          .from("deal_products")
          .insert(
            product_ids.map((productId, index) => ({
              deal_id: dealId,
              product_id: productId,
              special_price: special_prices[index],
            }))
          );

        if (insertError) {
          throw new Error(insertError.message);
        }
      }
    }

    return data;
  }

  /**
   * Delete a special deal
   */
  async deleteDeal(dealId: string): Promise<void> {
    const { error } = await supabase
      .from("special_deals")
      .delete()
      .eq("id", dealId);

    if (error) {
      throw new Error(error.message);
    }
  }

  /**
   * Toggle deal active status
   */
  async toggleDealStatus(
    dealId: string,
    isActive: boolean
  ): Promise<SpecialDeal> {
    const { data, error } = await supabase
      .from("special_deals")
      .update({ is_active: isActive })
      .eq("id", dealId)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Get deal statistics for a store
   */
  async getDealStats(storeId: string): Promise<DealStats> {
    const { data: deals } = await supabase
      .from("special_deals")
      .select("is_active, start_date, end_date, original_price, special_price")
      .eq("store_id", storeId);

    if (!deals) {
      return {
        total_deals: 0,
        active_deals: 0,
        expired_deals: 0,
        total_savings_offered: 0,
      };
    }

    const now = new Date();
    let activeDeals = 0;
    let expiredDeals = 0;
    let totalSavings = 0;

    deals.forEach((deal) => {
      const startDate = new Date(deal.start_date);
      const endDate = new Date(deal.end_date);

      if (deal.is_active && startDate <= now && endDate >= now) {
        activeDeals++;
      } else if (endDate < now) {
        expiredDeals++;
      }

      totalSavings += deal.original_price - deal.special_price;
    });

    return {
      total_deals: deals.length,
      active_deals: activeDeals,
      expired_deals: expiredDeals,
      total_savings_offered: totalSavings,
    };
  }

  /**
   * Get deals by product
   */
  async getDealsByProduct(productId: string): Promise<SpecialDeal[]> {
    const { data, error } = await supabase
      .from("special_deals")
      .select("*")
      .eq("product_id", productId)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return data || [];
  }
}

export const dealsClient = new DealsClient();
