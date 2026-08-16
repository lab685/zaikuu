// ==================================================================
// DEALS API CLIENT
// ==================================================================

import { supabase } from "@/utils/supabase";
import type {
  CreateSpecialDealRequest,
  DealStats,
  SpecialDeal,
  SpecialDealWithProduct,
  UpdateSpecialDealRequest,
} from "@/models/dealsModels";

export class DealsClient {
  /**
   * Get all deals for a store
   */
  async getStoreDeals(storeId: string): Promise<SpecialDealWithProduct[]> {
    const { data, error } = await supabase
      .from("special_deals")
      .select(
        `
        *,
        product:products(
          id,
          name,
          price,
          product_images,
          category
        )
      `
      )
      .eq("store_id", storeId)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return (data || []).map((deal) => ({
      ...deal,
      discount_percentage: Math.round(
        ((deal.product.price - deal.special_price) / deal.product.price) * 100
      ),
    }));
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
      .select(
        `
        *,
        product:products(
          id,
          name,
          price,
          product_images,
          category
        )
      `
      )
      .eq("store_id", storeId)
      .eq("is_active", true)
      .lte("start_date", now)
      .gte("end_date", now)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return (data || []).map((deal) => ({
      ...deal,
      discount_percentage: Math.round(
        ((deal.product.price - deal.special_price) / deal.product.price) * 100
      ),
    }));
  }

  /**
   * Create a new special deal
   */
  async createDeal(
    storeId: string,
    request: CreateSpecialDealRequest
  ): Promise<SpecialDeal> {
    // Get product price for calculations
    const { data: product, error: productError } = await supabase
      .from("products")
      .select("price")
      .eq("id", request.product_id)
      .single();

    if (productError) {
      throw new Error("Product not found");
    }

    const discountPercentage = Math.round(
      ((product.price - request.special_price) / product.price) * 100
    );

    const { data, error } = await supabase
      .from("special_deals")
      .insert({
        store_id: storeId,
        ...request,
        original_price: product.price,
        discount_percentage: discountPercentage,
        is_active: true,
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Update a special deal
   */
  async updateDeal(
    dealId: string,
    request: UpdateSpecialDealRequest
  ): Promise<SpecialDeal> {
    let updateData = { ...request };

    // Recalculate discount if special_price is updated
    if (request.special_price) {
      const { data: deal } = await supabase
        .from("special_deals")
        .select("original_price")
        .eq("id", dealId)
        .single();

      if (deal) {
        const discountPercentage = Math.round(
          ((deal.original_price - request.special_price) /
            deal.original_price) *
            100
        );
        updateData = { ...updateData, discount_percentage: discountPercentage };
      }
    }

    const { data, error } = await supabase
      .from("special_deals")
      .update(updateData)
      .eq("id", dealId)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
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
