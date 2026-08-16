// ==================================================================
// USERS API CLIENT
// ==================================================================

import { STORAGE_BUCKETS, TABLES } from "@/constants/constants";
import { Profile, UserFavorite } from "@/models/database";
import { UserStatus } from "@/models/enums";
import {
  CreateFavoriteRequest,
  CreateProfileRequest,
  UpdateProfileRequest,
} from "@/models/request";
import { UserStatsData } from "@/models/uiModels";
import {
  CreateDeliveryAddressRequest,
  DeliveryAddress,
  UpdateDeliveryAddressRequest,
} from "@/models/usersModels";
import { supabase } from "@/utils/supabase";
import { IUsersClient } from "./IUsersClient";

export class UsersClient implements IUsersClient {
  /**
   * Get user profile by ID
   */
  async getProfile(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase
      .from(TABLES.USERS)
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Create user profile
   */
  async createProfile(
    userId: string,
    updates: CreateProfileRequest
  ): Promise<Profile> {
    const { data, error } = await supabase
      .from(TABLES.USERS)
      .insert(updates)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Update user profile
   */
  async updateProfile(
    userId: string,
    updates: UpdateProfileRequest
  ): Promise<Profile> {
    const { data, error } = await supabase
      .from(TABLES.USERS)
      .update(updates)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Upload profile image
   */
  async uploadProfileImage(userId: string, file: File): Promise<string> {
    const fileExt = file.name.split(".").pop();
    const fileName = `${userId}/profile.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKETS.USER_PROFILES)
      .upload(fileName, file, { upsert: true });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from(STORAGE_BUCKETS.USER_PROFILES)
      .getPublicUrl(fileName);

    return data.publicUrl;
  }

  /**
   * Delete profile image
   */
  async deleteProfileImage(userId: string): Promise<void> {
    const { error } = await supabase.storage
      .from(STORAGE_BUCKETS.USER_PROFILES)
      .remove([`${userId}/profile`]);

    if (error) throw error;
  }

  /**
   * Get user delivery addresses
   */
  async getDeliveryAddresses(userId: string): Promise<DeliveryAddress[]> {
    const { data, error } = await supabase
      .from(TABLES.DELIVERY_ADDRESSES)
      .select("*")
      .eq("user_id", userId)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  }

  /**
   * Create delivery address
   */
  async createDeliveryAddress(
    userId: string,
    address: CreateDeliveryAddressRequest
  ): Promise<DeliveryAddress> {
    // If this is set as default, unset other defaults first
    if (address.is_default) {
      await supabase
        .from(TABLES.DELIVERY_ADDRESSES)
        .update({ is_default: false })
        .eq("user_id", userId);
    }

    const { data, error } = await supabase
      .from(TABLES.DELIVERY_ADDRESSES)
      .insert({ ...address, user_id: userId })
      .select()
      .single();

    if (error) {
      throw error;
    }
    return data;
  }

  /**
   * Update delivery address
   */
  async updateDeliveryAddress(
    addressId: string,
    updates: UpdateDeliveryAddressRequest
  ): Promise<DeliveryAddress> {
    // If this is set as default, unset other defaults first
    if (updates.is_default) {
      const { data: address } = await supabase
        .from(TABLES.DELIVERY_ADDRESSES)
        .select("user_id")
        .eq("id", addressId)
        .single();

      if (address) {
        await supabase
          .from(TABLES.DELIVERY_ADDRESSES)
          .update({ is_default: false })
          .eq("user_id", address.user_id);
      }
    }

    const { data, error } = await supabase
      .from(TABLES.DELIVERY_ADDRESSES)
      .update(updates)
      .eq("id", addressId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Delete delivery address
   */
  async deleteDeliveryAddress(addressId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.DELIVERY_ADDRESSES)
      .delete()
      .eq("id", addressId);

    if (error) throw error;
  }

  /**
   * Get user favorites
   */
  async getFavorites(userId: string): Promise<UserFavorite[]> {
    const { data, error } = await supabase
      .from(TABLES.USER_FAVORITES)
      .select(
        `
        *,
        store:stores(*),
        product:products(*)
      `
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  }

  /**
   * Add favorite
   */
  async addFavorite(
    userId: string,
    favorite: CreateFavoriteRequest
  ): Promise<UserFavorite> {
    // First check if it already exists to avoid unique constraint violation
    const checkQuery = supabase
      .from(TABLES.USER_FAVORITES)
      .select("*")
      .eq("user_id", userId);

    if (favorite.store_id) {
      checkQuery.eq("store_id", favorite.store_id);
    }
    if (favorite.product_id) {
      checkQuery.eq("product_id", favorite.product_id);
    }

    const { data: existing } = await checkQuery.maybeSingle();

    // If already exists, return the existing favorite
    if (existing) {
      return existing;
    }

    // Otherwise, insert new favorite
    const { data, error } = await supabase
      .from(TABLES.USER_FAVORITES)
      .insert({ ...favorite, user_id: userId })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Remove favorite
   */
  async removeFavorite(favoriteId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.USER_FAVORITES)
      .delete()
      .eq("id", favoriteId);

    if (error) throw error;
  }

  /**
   * Check if item is favorited
   */
  async isFavorited(
    userId: string,
    storeId?: string,
    productId?: string
  ): Promise<{ is_favorited: boolean; favorite_id?: string }> {
    let query = supabase
      .from(TABLES.USER_FAVORITES)
      .select("id")
      .eq("user_id", userId);

    if (storeId) {
      query = query.eq("store_id", storeId);
    }
    if (productId) {
      query = query.eq("product_id", productId);
    }

    const { data, error } = await query.maybeSingle();

    if (error) throw error;
    return {
      is_favorited: !!data,
      favorite_id: data?.id,
    };
  }

  /**
   * Get user statistics
   */
  async getUserStats(userId: string): Promise<UserStatsData> {
    const [ordersResult, favoritesResult, spentResult] = await Promise.all([
      supabase
        .from(TABLES.ORDERS)
        .select("id, total_amount")
        .eq("buyer_id", userId),

      supabase.from(TABLES.USER_FAVORITES).select("id").eq("user_id", userId),

      supabase
        .from(TABLES.ORDERS)
        .select("total_amount")
        .eq("buyer_id", userId)
        .eq("order_status", 4), // DELIVERED
    ]);

    const totalOrders = ordersResult.data?.length || 0;
    const totalFavorites = favoritesResult.data?.length || 0;
    const totalSpent =
      spentResult.data?.reduce((sum, order) => sum + order.total_amount, 0) ||
      0;

    return {
      total_orders: totalOrders,
      total_favorites: totalFavorites,
      total_spent: totalSpent,
    };
  }

  /**
   * Update user status
   */
  async updateUserStatus(
    userId: string,
    status: UserStatus
  ): Promise<Profile> {
    const { data, error } = await supabase
      .from(TABLES.USERS)
      .update({ status })
      .eq("user_id", userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Verify user email
   */
  async verifyUserEmail(userId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.USERS)
      .update({
        is_email_verified: true,
        email_verified_at: new Date().toISOString(),
      })
      .eq("user_id", userId);

    if (error) throw error;
  }

  /**
   * Verify user phone
   */
  async verifyUserPhone(userId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.USERS)
      .update({
        phone_verified_at: new Date().toISOString(),
      })
      .eq("user_id", userId);

    if (error) throw error;
  }
}

export const usersClient = new UsersClient();
