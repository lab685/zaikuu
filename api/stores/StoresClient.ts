// ==================================================================
// STORES API CLIENT
// ==================================================================

import { OrderStatus } from "@/models/enums";
import type {
  CreateStoreRequest,
  Store,
  StoreListItem,
  StoreSearchFilters,
  StoreStats,
  StoreWithDetails,
  UpdateStoreRequest,
} from "@/models/storesModels";
import { supabase } from "@/utils/supabase";

// delete store
// async searchStores(searchParams: SearchRequest) {

export class StoresClient {
  /**
   * Get all stores with optional filters
   */
  async getStores(filters?: StoreSearchFilters): Promise<StoreListItem[]> {
    let query = supabase
      .from("stores")
      .select(
        `
        id,
        name,
        address,
        category,
        store_images,
        average_rating,
        total_reviews,
        opening_time,
        closing_time,
        is_active
      `
      )
      .eq("is_active", true);

    // Apply filters
    if (filters?.query) {
      query = query.or(
        `name.ilike.%${filters.query}%,description.ilike.%${filters.query}%`
      );
    }

    if (filters?.min_rating) {
      query = query.gte("average_rating", filters.min_rating);
    }

    // Apply sorting
    if (filters?.sort_by) {
      const ascending = filters.sort_order === "asc";
      switch (filters.sort_by) {
        case "rating":
          query = query.order("average_rating", { ascending });
          break;
        case "name":
          query = query.order("name", { ascending });
          break;
        case "newest":
          query = query.order("created_at", { ascending });
          break;
        default:
          query = query.order("name", { ascending: true });
      }
    } else {
      query = query.order("average_rating", { ascending: false });
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(error.message);
    }

    // Calculate if stores are currently open
    const now = new Date();
    const currentTime = now.toTimeString().slice(0, 5); // HH:MM format

    return (data || []).map((store) => ({
      ...store,
      is_open: this.isStoreOpen(
        store.opening_time,
        store.closing_time,
        currentTime
      ),
      estimated_delivery_time: Math.floor(Math.random() * 30) + 15, // Mock delivery time
    }));
  }

  /**
   * Get store by ID with full details
   */
  async getStoreById(
    storeId: string,
    userId?: string
  ): Promise<StoreWithDetails> {
    const { data, error } = await supabase
      .from("stores")
      .select(
        `
        *,
        owner:users!stores_user_id_fkey(id, first_name, last_name, email, phone_no),
        products(id, name, price, product_images, is_available, is_active)
      `
      )
      .eq("id", storeId)
      .eq("is_active", true)
      .single();

    if (error) {
      throw new Error(error.message);
    }

    // Check if favorited by current user
    let is_favorited = false;
    if (userId) {
      const { data: favorite } = await supabase
        .from("user_favorites")
        .select("id")
        .eq("user_id", userId)
        .eq("store_id", storeId)
        .single();

      is_favorited = !!favorite;
    }

    // Filter active products
    const activeProducts = data.products?.filter((p: any) => p.is_active) || [];

    return {
      ...data,
      products: activeProducts,
      is_favorited,
      is_open: this.isStoreCurrentlyOpen(data),
    };
  }

  /**
   * Create new store (vendor only)
   */
  async createStore(
    userId: string,
    request: CreateStoreRequest
  ): Promise<Store> {
    const { data, error } = await supabase
      .from("stores")
      .insert({
        user_id: userId,
        ...request,
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Update store (vendor only)
   */
  async updateStore(
    storeId: string,
    request: UpdateStoreRequest
  ): Promise<Store> {
    const { data, error } = await supabase
      .from("stores")
      .update(request)
      .eq("id", storeId)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Get store by user ID or store ID
   * @param userId - The user ID to find the store for (vendor's own store)
   * @param storeId - The store ID to find directly
   * @returns Store object if found, null if not found
   * @throws Error if neither userId nor storeId is provided, or if there's a database error
   */
  async getStoreByUserId(
    userId?: string,
    storeId?: string
  ): Promise<Store | null> {
    let data = null;
    let error = null;

    // If userId is provided, try to find by user_id first
    if (userId) {
      const result = await supabase
        .from("stores")
        .select("*")
        .eq("user_id", userId)
        .single();

      data = result.data;
      error = result.error;
    }

    // If not found by user_id or userId not provided, try to find by store id
    if ((!data || error) && storeId) {
      const result = await supabase
        .from("stores")
        .select("*")
        .eq("id", storeId)
        .single();

      data = result.data;
      error = result.error;
    }

    // If still no data and no specific ID provided, throw error
    if (!userId && !storeId) {
      throw new Error("Either userId or storeId must be provided");
    }

    // Only throw error if it's not a "not found" error
    if (error && error.code !== "PGRST116") {
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Upload store images
   */
  async uploadStoreImages(storeId: string, files: File[]): Promise<string[]> {
    const uploadPromises = files.map(async (file, index) => {
      const fileExt = file.type?.split("/")[1] || "jpg";
      const fileName = `${storeId}/image_${Date.now()}_${index}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("store-images")
        .upload(fileName, file);

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { data } = supabase.storage
        .from("store-images")
        .getPublicUrl(fileName);

      return data.publicUrl;
    });

    const imageUrls = await Promise.all(uploadPromises);

    // Update store with new images
    const { data: store } = await supabase
      .from("stores")
      .select("store_images")
      .eq("id", storeId)
      .single();

    const updatedImages = [...(store?.store_images || []), ...imageUrls];

    await supabase
      .from("stores")
      .update({ store_images: updatedImages })
      .eq("id", storeId);

    return imageUrls;
  }

  /**
   * Delete store image
   */
  async deleteStoreImage(storeId: string, imageUrl: string): Promise<void> {
    // Remove from store_images array
    const { data: store } = await supabase
      .from("stores")
      .select("store_images")
      .eq("id", storeId)
      .single();

    if (store) {
      const updatedImages = store.store_images.filter(
        (img: string) => img !== imageUrl
      );

      await supabase
        .from("stores")
        .update({ store_images: updatedImages })
        .eq("id", storeId);
    }

    // Delete from storage
    const fileName = imageUrl.split("/").pop();
    if (fileName) {
      await supabase.storage
        .from("store-images")
        .remove([`${storeId}/${fileName}`]);
    }
  }

  /**
   * Get store statistics (vendor only)
   */
  async getStoreStats(storeId: string): Promise<StoreStats> {
    // Get product count
    const { data: products } = await supabase
      .from("products")
      .select("id")
      .eq("store_id", storeId)
      .eq("is_active", true);

    // Get order stats
    const { data: orders } = await supabase
      .from("orders")
      .select("total_amount")
      .eq("store_id", storeId)
      .eq("order_status", OrderStatus.DELIVERED);

    // Get review stats
    const { data: store } = await supabase
      .from("stores")
      .select("average_rating, total_reviews")
      .eq("id", storeId)
      .single();

    const totalRevenue =
      orders?.reduce((sum, order) => sum + Number(order.total_amount), 0) || 0;

    return {
      total_products: products?.length || 0,
      total_orders: orders?.length || 0,
      total_revenue: totalRevenue,
      average_rating: store?.average_rating || 0,
      total_reviews: store?.total_reviews || 0,
    };
  }

  /**
   * Search stores by location --TODO: Rename-> getNearbyStores
   */
  async searchStoresByLocation(
    latitude: number,
    longitude: number,
    radiusKm: number = 10
  ): Promise<StoreListItem[]> {
    // This would typically use PostGIS functions in a real implementation
    // For now, we'll return all stores and calculate distance client-side
    const stores = await this.getStores();

    return stores
      .filter((store) => {
        // Mock distance calculation - in real app, use proper geolocation
        const distance = Math.random() * radiusKm;
        return distance <= radiusKm;
      })
      .map((store) => ({
        ...store,
        distance: Math.random() * radiusKm,
      }));
  }

  /**
   * Helper function to check if store is open
   */
  private isStoreOpen(
    openTime: string,
    closeTime: string,
    currentTime: string
  ): boolean {
    return currentTime >= openTime && currentTime <= closeTime;
  }

  /**
   * Helper function to check if store is currently open
   */
  private isStoreCurrentlyOpen(store: Store): boolean {
    const now = new Date();
    const currentTime = now.toTimeString().slice(0, 5);

    // Convert JavaScript day (0=Sunday, 1=Monday, ..., 6=Saturday)
    // to our enum format (0=Monday, 1=Tuesday, ..., 6=Sunday)
    const jsDay = now.getDay();
    const currentDay = jsDay === 0 ? 6 : jsDay - 1; // Convert Sunday from 0 to 6, others shift down by 1

    const isActiveDay = store.active_days.includes(currentDay);
    const isOpenHours = this.isStoreOpen(
      store.opening_time,
      store.closing_time,
      currentTime
    );

    return isActiveDay && isOpenHours;
  }
}

export const storesClient = new StoresClient();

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
