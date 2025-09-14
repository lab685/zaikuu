// ==================================================================
// USERS API CLIENT
// ==================================================================

import { supabase } from "@/utils/supabase";
import type {
  AddFavoriteRequest,
  CreateDeliveryAddressRequest,
  DeliveryAddress,
  UpdateDeliveryAddressRequest,
  UpdateProfileRequest,
  UploadProfileImageRequest,
  UserFavorite,
  UserProfile,
  UserStats,
} from "./interfaces";

export class UsersClient {
  /**
   * Get user profile by ID
   */
  async getProfile(userId: string): Promise<UserProfile> {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Update user profile
   */
  async updateProfile(
    userId: string,
    request: UpdateProfileRequest
  ): Promise<UserProfile> {
    const { data, error } = await supabase
      .from("users")
      .update(request)
      .eq("id", userId)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Upload profile image
   */
  async uploadProfileImage(
    request: UploadProfileImageRequest
  ): Promise<string> {
    const fileExt = request.file.type?.split("/")[1] || "jpg";
    const fileName = `${request.userId}/profile.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("user-profiles")
      .upload(fileName, request.file, {
        upsert: true,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data } = supabase.storage
      .from("user-profiles")
      .getPublicUrl(fileName);

    // Update user profile with image URL
    const { error: updateError } = await supabase
      .from("users")
      .update({ profile_image: data.publicUrl })
      .eq("id", request.userId);

    if (updateError) {
      throw new Error(updateError.message);
    }

    return data.publicUrl;
  }

  /**
   * Get user delivery addresses
   */
  async getDeliveryAddresses(userId: string): Promise<DeliveryAddress[]> {
    const { data, error } = await supabase
      .from("delivery_addresses")
      .select("*")
      .eq("user_id", userId)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return data || [];
  }

  /**
   * Create delivery address
   */
  async createDeliveryAddress(
    userId: string,
    request: CreateDeliveryAddressRequest
  ): Promise<DeliveryAddress> {
    // If this is set as default, unset other defaults
    if (request.is_default) {
      await supabase
        .from("delivery_addresses")
        .update({ is_default: false })
        .eq("user_id", userId);
    }

    const { data, error } = await supabase
      .from("delivery_addresses")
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
   * Update delivery address
   */
  async updateDeliveryAddress(
    addressId: string,
    request: UpdateDeliveryAddressRequest
  ): Promise<DeliveryAddress> {
    // If this is set as default, unset other defaults for the same user
    if (request.is_default) {
      const { data: address } = await supabase
        .from("delivery_addresses")
        .select("user_id")
        .eq("id", addressId)
        .single();

      if (address) {
        await supabase
          .from("delivery_addresses")
          .update({ is_default: false })
          .eq("user_id", address.user_id);
      }
    }

    const { data, error } = await supabase
      .from("delivery_addresses")
      .update(request)
      .eq("id", addressId)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Delete delivery address
   */
  async deleteDeliveryAddress(addressId: string): Promise<void> {
    const { error } = await supabase
      .from("delivery_addresses")
      .delete()
      .eq("id", addressId);

    if (error) {
      throw new Error(error.message);
    }
  }

  /**
   * Get user favorites
   */
  async getFavorites(userId: string): Promise<UserFavorite[]> {
    const { data, error } = await supabase
      .from("user_favorites")
      .select(
        `
        *,
        store:stores(*),
        product:products(*)
      `
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return data || [];
  }

  /**
   * Add favorite
   */
  async addFavorite(
    userId: string,
    request: AddFavoriteRequest
  ): Promise<UserFavorite> {
    const { data, error } = await supabase
      .from("user_favorites")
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
   * Remove favorite
   */
  async removeFavorite(favoriteId: string): Promise<void> {
    const { error } = await supabase
      .from("user_favorites")
      .delete()
      .eq("id", favoriteId);

    if (error) {
      throw new Error(error.message);
    }
  }

  /**
   * Check if item is favorited
   */
  async isFavorited(
    userId: string,
    storeId?: string,
    productId?: string
  ): Promise<boolean> {
    let query = supabase
      .from("user_favorites")
      .select("id")
      .eq("user_id", userId);

    if (storeId) {
      query = query.eq("store_id", storeId);
    }
    if (productId) {
      query = query.eq("product_id", productId);
    }

    const { data, error } = await query.single();

    if (error && error.code !== "PGRST116") {
      throw new Error(error.message);
    }

    return !!data;
  }

  /**
   * Get user statistics
   */
  async getUserStats(userId: string): Promise<UserStats> {
    // Get total orders and spent amount
    const { data: orderStats } = await supabase
      .from("orders")
      .select("total_amount")
      .eq("buyer_id", userId)
      .eq("order_status", "delivered");

    // Get favorite counts
    const { data: favoriteStores } = await supabase
      .from("user_favorites")
      .select("id")
      .eq("user_id", userId)
      .not("store_id", "is", null);

    const { data: favoriteProducts } = await supabase
      .from("user_favorites")
      .select("id")
      .eq("user_id", userId)
      .not("product_id", "is", null);

    const totalSpent =
      orderStats?.reduce((sum, order) => sum + Number(order.total_amount), 0) ||
      0;

    return {
      total_orders: orderStats?.length || 0,
      total_spent: totalSpent,
      favorite_stores: favoriteStores?.length || 0,
      favorite_products: favoriteProducts?.length || 0,
    };
  }
}

export const usersClient = new UsersClient();
