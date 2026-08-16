// api/stores/queries.ts
// Store related database operations

import { supabase } from "@/utils/supabase";
import { STORAGE_BUCKETS, TABLES } from "../../constants/constants";
import { Store } from "@/models/database";
import { CreateStoreRequest, UpdateStoreRequest, SearchRequest } from "@/models/request";

export const storeQueries = {
  // Get store by ID
  async getStore(storeId: string): Promise<Store | null> {
    const { data, error } = await supabase
      .from(TABLES.STORES)
      .select(
        `
        *,
        owner:profiles!stores_user_id_fkey(*)
      `
      )
      .eq("id", storeId)
      .single();

    if (error) throw error;
    return data;
  },

  // Get stores by user ID
  async getStoresByUser(userId: string): Promise<Store[]> {
    const { data, error } = await supabase
      .from(TABLES.STORES)
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Create store
  async createStore(userId: string, store: CreateStoreRequest): Promise<Store> {
    const { data, error } = await supabase
      .from(TABLES.STORES)
      .insert({ ...store, user_id: userId })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Update store
  async updateStore(
    storeId: string,
    updates: UpdateStoreRequest
  ): Promise<Store> {
    const { data, error } = await supabase
      .from(TABLES.STORES)
      .update(updates)
      .eq("id", storeId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Delete store
  async deleteStore(storeId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.STORES)
      .delete()
      .eq("id", storeId);

    if (error) throw error;
  },

  // Search stores
  async searchStores(searchParams: SearchRequest) {
    let query = supabase
      .from(TABLES.STORES)
      .select(
        `
        *,
        products(count)
      `
      )
      .eq("is_active", true);

    // Apply filters
    if (searchParams.query) {
      query = query.or(
        `name.ilike.%${searchParams.query}%,description.ilike.%${searchParams.query}%`
      );
    }

    if (searchParams.category !== undefined) {
      query = query.eq("category", searchParams.category);
    }

    if (searchParams.rating_min) {
      query = query.gte("average_rating", searchParams.rating_min);
    }

    // Apply sorting
    const sortBy = searchParams.sort_by || "average_rating";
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

  // Upload store images
  async uploadStoreImages(storeId: string, files: File[]): Promise<string[]> {
    const uploadPromises = files.map(async (file, index) => {
      const fileExt = file.name.split(".").pop();
      const fileName = `${storeId}/image_${index}_${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKETS.STORE_IMAGES)
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from(STORAGE_BUCKETS.STORE_IMAGES)
        .getPublicUrl(fileName);

      return data.publicUrl;
    });

    return Promise.all(uploadPromises);
  },

  // Get nearby stores
  async getNearbyStores(
    latitude: number,
    longitude: number,
    radius: number = 10
  ) {
    // This would typically use PostGIS functions in a real implementation
    // For now, we'll use a simple bounding box approach
    const { data, error } = await supabase
      .from(TABLES.STORES)
      .select("*")
      .eq("is_active", true)
      .not("latitude", "is", null)
      .not("longitude", "is", null)
      .order("average_rating", { ascending: false });

    if (error) throw error;

    // Filter by distance (simplified calculation)
    const filteredStores = (data || []).filter((store) => {
      if (!store.latitude || !store.longitude) return false;

      const distance = calculateDistance(
        latitude,
        longitude,
        store.latitude,
        store.longitude
      );

      return distance <= radius;
    });

    return filteredStores;
  },

  // Get store analytics
  async getStoreAnalytics(
    storeId: string,
    startDate?: string,
    endDate?: string
  ) {
    const dateFilter =
      startDate && endDate
        ? `created_at.gte.${startDate},created_at.lte.${endDate}`
        : "";

    const [ordersResult, revenueResult, reviewsResult] = await Promise.all([
      supabase
        .from(TABLES.ORDERS)
        .select("id, total_amount, created_at")
        .eq("store_id", storeId)
        .filter("created_at", "gte", startDate || "1970-01-01")
        .filter("created_at", "lte", endDate || "2099-12-31"),

      supabase
        .from(TABLES.ORDERS)
        .select("total_amount")
        .eq("store_id", storeId)
        .eq("order_status", 4) // DELIVERED
        .filter("created_at", "gte", startDate || "1970-01-01")
        .filter("created_at", "lte", endDate || "2099-12-31"),

      supabase
        .from(TABLES.REVIEWS)
        .select("rating")
        .eq("seller_id", storeId)
        .filter("created_at", "gte", startDate || "1970-01-01")
        .filter("created_at", "lte", endDate || "2099-12-31"),
    ]);

    const totalOrders = ordersResult.data?.length || 0;
    const totalRevenue =
      revenueResult.data?.reduce((sum, order) => sum + order.total_amount, 0) ||
      0;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const averageRating = reviewsResult.data?.length
      ? reviewsResult.data.reduce((sum, review) => sum + review.rating, 0) /
        reviewsResult.data.length
      : 0;

    return {
      total_orders: totalOrders,
      total_revenue: totalRevenue,
      average_order_value: averageOrderValue,
      average_rating: averageRating,
      total_reviews: reviewsResult.data?.length || 0,
    };
  },
};

// Helper function to calculate distance between two points
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
