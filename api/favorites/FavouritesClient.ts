// ==================================================================
// FAVORITES API CLIENT
// ==================================================================

import { TABLES } from "@/constants/constants";
import { CreateFavoriteRequest } from "@/models/request";
import { UserFavorite } from "@/models/usersModels";
import { supabase } from "@/utils/supabase";
import {
  FavoriteStats,
  IFavoritesClient,
  ToggleFavoriteResult,
} from "./IFavoritesClient";

export class FavoritesClient implements IFavoritesClient {
  /**
   * Get all favorites for user
   */
  async getUserFavorites(userId: string): Promise<UserFavorite[]> {
    // Reuse the split queries to avoid embedding a duplicate store object
    // inside every product row
    const [storeFavorites, productFavorites] = await Promise.all([
      this.getFavoriteStores(userId),
      this.getFavoriteProducts(userId),
    ]);

    return [...storeFavorites, ...productFavorites];
  }

  /**
   * Get favorite stores for user
   */
  async getFavoriteStores(userId: string): Promise<UserFavorite[]> {
    // Explicit columns - only what the favorites UI renders
    const { data, error } = await supabase
      .from(TABLES.USER_FAVORITES)
      .select(
        `
        id,
        user_id,
        store_id,
        product_id,
        created_at,
        store:stores(
          id,
          name,
          description,
          category,
          address,
          store_images,
          average_rating,
          total_reviews
        )
      `
      )
      .eq("user_id", userId)
      .not("store_id", "is", null)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  }

  /**
   * Get favorite products for user
   */
  async getFavoriteProducts(userId: string): Promise<UserFavorite[]> {
    const { data, error } = await supabase
      .from(TABLES.USER_FAVORITES)
      .select(
        `
        id,
        user_id,
        store_id,
        product_id,
        created_at,
        product:products(
          id,
          name,
          description,
          category,
          product_images,
          price,
          discounted_price,
          is_available,
          store:stores(id, name)
        )
      `
      )
      .eq("user_id", userId)
      .not("product_id", "is", null)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  }

  /**
   * Add to favorites
   */
  async addToFavorites(
    userId: string,
    favorite: CreateFavoriteRequest
  ): Promise<UserFavorite> {
    // Check if already favorited
    const existing = await this.checkIfFavorited(
      userId,
      favorite.store_id,
      favorite.product_id
    );
    if (existing) {
      throw new Error("Item already in favorites");
    }

    const { data, error } = await supabase
      .from(TABLES.USER_FAVORITES)
      .insert({
        user_id: userId,
        store_id: favorite.store_id || null,
        product_id: favorite.product_id || null,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Remove from favorites
   */
  async removeFromFavorites(favoriteId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.USER_FAVORITES)
      .delete()
      .eq("id", favoriteId);

    if (error) throw error;
  }

  /**
   * Remove from favorites by item
   */
  async removeFromFavoritesByItem(
    userId: string,
    storeId?: string,
    productId?: string
  ): Promise<void> {
    let query = supabase
      .from(TABLES.USER_FAVORITES)
      .delete()
      .eq("user_id", userId);

    if (storeId) {
      query = query.eq("store_id", storeId);
    }
    if (productId) {
      query = query.eq("product_id", productId);
    }

    const { error } = await query;
    if (error) throw error;
  }

  /**
   * Check if item is favorited
   */
  async checkIfFavorited(
    userId: string,
    storeId?: string,
    productId?: string
  ): Promise<UserFavorite | null> {
    // Only fetch the id - callers only need it to identify the row.
    // maybeSingle() returns null when no row matches instead of
    // erroring with PGRST116 / HTTP 406 like .single() does.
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
    return (data as unknown as UserFavorite) || null;
  }

  /**
   * Toggle favorite status
   */
  async toggleFavorite(
    userId: string,
    storeId?: string,
    productId?: string
  ): Promise<ToggleFavoriteResult> {
    const existing = await this.checkIfFavorited(userId, storeId, productId);

    if (existing) {
      await this.removeFromFavorites(existing.id);
      return { favorited: false };
    } else {
      const favorite = await this.addToFavorites(userId, {
        store_id: storeId,
        product_id: productId,
      });
      return { favorited: true, favorite };
    }
  }

  /**
   * Get favorite statistics
   */
  async getFavoriteStats(userId: string): Promise<FavoriteStats> {
    const [storesResult, productsResult] = await Promise.all([
      supabase
        .from(TABLES.USER_FAVORITES)
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .not("store_id", "is", null),

      supabase
        .from(TABLES.USER_FAVORITES)
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .not("product_id", "is", null),
    ]);

    return {
      total_favorite_stores: storesResult.count || 0,
      total_favorite_products: productsResult.count || 0,
      total_favorites: (storesResult.count || 0) + (productsResult.count || 0),
    };
  }
}

export const favoritesClient = new FavoritesClient();
