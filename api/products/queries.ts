// api/products/queries.ts
// Product related database operations

import { supabase } from "@/utils/supabase";
import { STORAGE_BUCKETS, TABLES } from "../../constants/constants";
import { Product } from "@/models/database";
import {
  CreateProductRequest,
  UpdateProductRequest,
  SearchRequest,
} from "@/models/request";

export const productQueries = {
  // Get product by ID
  async getProduct(productId: string): Promise<Product | null> {
    const { data, error } = await supabase
      .from(TABLES.PRODUCTS)
      .select(
        `
        *,
        store:stores(*),
        reviews:reviews(rating, review_text, buyer:profiles(*))
      `
      )
      .eq("id", productId)
      .single();

    if (error) throw error;
    return data;
  },

  // Get products by store
  async getProductsByStore(storeId: string): Promise<Product[]> {
    const { data, error } = await supabase
      .from(TABLES.PRODUCTS)
      .select("*")
      .eq("store_id", storeId)
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Create product
  async createProduct(product: CreateProductRequest): Promise<Product> {
    const { data, error } = await supabase
      .from(TABLES.PRODUCTS)
      .insert(product)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Update product
  async updateProduct(
    productId: string,
    updates: UpdateProductRequest
  ): Promise<Product> {
    const { data, error } = await supabase
      .from(TABLES.PRODUCTS)
      .update(updates)
      .eq("id", productId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Delete product
  async deleteProduct(productId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.PRODUCTS)
      .delete()
      .eq("id", productId);

    if (error) throw error;
  },

  // Search products
  async searchProducts(searchParams: SearchRequest) {
    let query = supabase
      .from(TABLES.PRODUCTS)
      .select(
        `
        *,
        store:stores(name, average_rating, is_verified)
      `
      )
      .eq("is_active", true)
      .eq("is_available", true);

    // Apply filters
    if (searchParams.query) {
      query = query.or(
        `name.ilike.%${searchParams.query}%,description.ilike.%${searchParams.query}%`
      );
    }

    if (searchParams.category !== undefined) {
      query = query.eq("category", searchParams.category);
    }

    if (searchParams.price_min) {
      query = query.gte("discounted_price", searchParams.price_min);
    }

    if (searchParams.price_max) {
      query = query.lte("discounted_price", searchParams.price_max);
    }

    // Apply sorting
    const sortBy = searchParams.sort_by || "trending_score";
    const sortOrder =
      searchParams.sort_order === "asc"
        ? { ascending: true }
        : { ascending: false };

    query = query.order(sortBy, sortOrder);

    // Apply pagination
    const page = searchParams.page || 1;
    const limit = searchParams.limit || 20;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    query = query.range(from, to);

    const { data, error, count } = await query;

    if (error) throw error;

    return {
      data: data || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
        hasNextPage: (count || 0) > to + 1,
        hasPrevPage: page > 1,
      },
    };
  },

  // Get trending products
  async getTrendingProducts(limit: number = 10): Promise<Product[]> {
    const { data, error } = await supabase
      .from(TABLES.PRODUCTS)
      .select(
        `
        *,
        store:stores(name, average_rating)
      `
      )
      .eq("is_active", true)
      .eq("is_available", true)
      .order("trending_score", { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  },

  // Get promoted products
  async getPromotedProducts(limit: number = 10): Promise<Product[]> {
    const { data, error } = await supabase
      .from(TABLES.PRODUCTS)
      .select(
        `
        *,
        store:stores(name, average_rating)
      `
      )
      .eq("is_active", true)
      .eq("is_available", true)
      .eq("is_promoted", true)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  },

  // Upload product images
  async uploadProductImages(
    productId: string,
    files: File[]
  ): Promise<string[]> {
    const uploadPromises = files.map(async (file, index) => {
      const fileExt = file.name.split(".").pop();
      const fileName = `${productId}/image_${index}_${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKETS.PRODUCT_IMAGES)
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from(STORAGE_BUCKETS.PRODUCT_IMAGES)
        .getPublicUrl(fileName);

      return data.publicUrl;
    });

    return Promise.all(uploadPromises);
  },

  // Bulk update products
  async bulkUpdateProducts(
    productIds: string[],
    updates: Partial<UpdateProductRequest>
  ): Promise<Product[]> {
    const { data, error } = await supabase
      .from(TABLES.PRODUCTS)
      .update(updates)
      .in("id", productIds)
      .select();

    if (error) throw error;
    return data || [];
  },

  // Get products by category
  async getProductsByCategory(
    category: number,
    limit: number = 20
  ): Promise<Product[]> {
    const { data, error } = await supabase
      .from(TABLES.PRODUCTS)
      .select(
        `
        *,
        store:stores(name, average_rating)
      `
      )
      .eq("category", category)
      .eq("is_active", true)
      .eq("is_available", true)
      .order("trending_score", { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  },

  // Get product analytics
  async getProductAnalytics(
    productId: string,
    startDate?: string,
    endDate?: string
  ) {
    const [ordersResult, reviewsResult, favoritesResult] = await Promise.all([
      supabase
        .from(TABLES.ORDER_ITEMS)
        .select("quantity, unit_price, order:orders(created_at)")
        .eq("product_id", productId)
        .filter("order.created_at", "gte", startDate || "1970-01-01")
        .filter("order.created_at", "lte", endDate || "2099-12-31"),

      supabase
        .from(TABLES.REVIEWS)
        .select("rating")
        .eq("product_id", productId)
        .filter("created_at", "gte", startDate || "1970-01-01")
        .filter("created_at", "lte", endDate || "2099-12-31"),

      supabase
        .from(TABLES.USER_FAVORITES)
        .select("id")
        .eq("product_id", productId)
        .filter("created_at", "gte", startDate || "1970-01-01")
        .filter("created_at", "lte", endDate || "2099-12-31"),
    ]);

    const totalQuantitySold =
      ordersResult.data?.reduce((sum, item) => sum + item.quantity, 0) || 0;
    const totalRevenue =
      ordersResult.data?.reduce(
        (sum, item) => sum + item.quantity * item.unit_price,
        0
      ) || 0;
    const averageRating = reviewsResult.data?.length
      ? reviewsResult.data.reduce((sum, review) => sum + review.rating, 0) /
        reviewsResult.data.length
      : 0;

    return {
      total_orders: ordersResult.data?.length || 0,
      total_quantity_sold: totalQuantitySold,
      total_revenue: totalRevenue,
      average_rating: averageRating,
      total_reviews: reviewsResult.data?.length || 0,
      total_favorites: favoritesResult.data?.length || 0,
    };
  },
};
