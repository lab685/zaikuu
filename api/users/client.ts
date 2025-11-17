// ==================================================================
// USERS API CLIENT
// ==================================================================

import { UserStatus, UserType } from "@/models";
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
  UserRoleValidationRequest,
  UserStats,
} from "@/models/usersModels";

export class UsersClient {
  /**
   * Get user profile by ID
   */
  async getPublicProfile(userId: string): Promise<UserProfile> {
    const { data, error } = await supabase
      .from("profiles") // TODO: get from profiles
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Update user profile
   */
  // async updateProfile(
  //   userId: string,
  //   request: UpdateProfileRequest
  // ): Promise<UserProfile> {
  //   const { data, error } = await supabase
  //     .from("users")
  //     .update(request)
  //     .eq("user_id", userId)
  //     .select()
  //     .single();

  //   if (error) {
  //     console.log("error is: ", error);
  //     throw new Error(error.message);
  //   }

  //   return data;
  // }

  /**
   * Upload profile image
   */
  async uploadProfileImage(
    request: UploadProfileImageRequest
  ): Promise<string> {
    try {
      // Generate unique filename with timestamp
      const timestamp = Date.now();
      const fileExt = request.file.type?.split("/")[1] || "jpg";
      const fileName = `${request.userId}/profile_${timestamp}.${fileExt}`;

      // Upload to Supabase storage
      const { error: uploadError } = await supabase.storage
        .from("user-profiles")
        .upload(fileName, request.file, {
          upsert: true,
          cacheControl: "3600",
        });

      if (uploadError) {
        throw new Error(`Upload failed: ${uploadError.message}`);
      }

      // Get public URL
      const { data } = supabase.storage
        .from("user-profiles")
        .getPublicUrl(fileName);

      if (!data.publicUrl) {
        throw new Error("Failed to get public URL for uploaded image");
      }

      // Update user profile with image URL
      const { error: updateError } = await supabase
        .from("users")
        .update({
          profile_image: data.publicUrl,
          updated_at: new Date().toISOString(),
        })
        .eq("id", request.userId);

      if (updateError) {
        throw new Error(`Profile update failed: ${updateError.message}`);
      }

      return data.publicUrl;
    } catch (error) {
      console.error("Profile image upload error:", error);
      throw error;
    }
  }

  /**
   * Delete profile image
   */
  async deleteProfileImage(userId: string): Promise<void> {
    try {
      // Get current profile image
      const { data: user, error: getUserError } = await supabase
        .from("users")
        .select("profile_image")
        .eq("id", userId)
        .single();

      if (getUserError) {
        throw new Error(getUserError.message);
      }

      if (user.profile_image) {
        // Extract filename from URL
        const url = new URL(user.profile_image);
        const fileName = url.pathname.split("/").pop();

        if (fileName) {
          // Delete from storage
          const { error: deleteError } = await supabase.storage
            .from("user-profiles")
            .remove([`${userId}/${fileName}`]);

          if (deleteError) {
            console.warn(
              "Failed to delete image from storage:",
              deleteError.message
            );
          }
        }
      }

      // Update user profile to remove image URL
      const { error: updateError } = await supabase
        .from("users")
        .update({
          profile_image: null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", userId);

      if (updateError) {
        throw new Error(updateError.message);
      }
    } catch (error) {
      console.error("Profile image deletion error:", error);
      throw error;
    }
  }

  // In database folder (working)

  /**
   * Get user delivery addresses
   */
  // async getDeliveryAddresses(userId: string): Promise<DeliveryAddress[]> {
  //   const { data, error } = await supabase
  //     .from("delivery_addresses")
  //     .select("*")
  //     .eq("user_id", userId)
  //     .order("is_default", { ascending: false })
  //     .order("created_at", { ascending: false });

  //   if (error) {
  //     throw new Error(error.message);
  //   }

  //   return data || [];
  // }

  // In database folder (working)

  // /**
  //  * Create delivery address
  //  */
  // async createDeliveryAddress(
  //   userId: string,
  //   request: CreateDeliveryAddressRequest
  // ): Promise<DeliveryAddress> {
  //   // If this is set as default, unset other defaults
  //   console.log('inside crte delivery address clietn...')
  //   console.log('request nin client; ', request);
  //   if (request.is_default) {
  //     console.log('result is default');
  //     await supabase
  //       .from("delivery_addresses")
  //       .update({ is_default: false })
  //       .eq("user_id", userId);
  //   }

  //   const { data, error } = await supabase
  //     .from("delivery_addresses")
  //     .insert({
  //       user_id: userId,
  //       ...request,
  //     })
  //     .select()
  //     .single();

  //   if (error) {
  //     console.log('error in client: ', error)
  //     throw new Error(error.message);
  //   }

  //   return data;
  // }

  // In database folder (working)
  /**
   * Update delivery address
   */
  // async updateDeliveryAddress(
  //   addressId: string,
  //   request: UpdateDeliveryAddressRequest
  // ): Promise<DeliveryAddress> {
  //   // If this is set as default, unset other defaults for the same user
  //   if (request.is_default) {
  //     const { data: address } = await supabase
  //       .from("delivery_addresses")
  //       .select("user_id")
  //       .eq("id", addressId)
  //       .single();

  //     if (address) {
  //       await supabase
  //         .from("delivery_addresses")
  //         .update({ is_default: false })
  //         .eq("user_id", address.user_id);
  //     }
  //   }

  //   const { data, error } = await supabase
  //     .from("delivery_addresses")
  //     .update(request)
  //     .eq("id", addressId)
  //     .select()
  //     .single();

  //   if (error) {
  //     throw new Error(error.message);
  //   }

  //   return data;
  // }

  /**
   * Delete delivery address
   */
  // async deleteDeliveryAddress(addressId: string): Promise<void> {
  //   const { error } = await supabase
  //     .from("delivery_addresses")
  //     .delete()
  //     .eq("id", addressId);

  //   if (error) {
  //     throw new Error(error.message);
  //   }
  // }

  /**
   * Get user favorites
   */
  // async getFavorites(userId: string): Promise<UserFavorite[]> {
  //   const { data, error } = await supabase
  //     .from("user_favorites")
  //     .select(
  //       `
  //       *,
  //       store:stores(*),
  //       product:products(*)
  //     `
  //     )
  //     .eq("user_id", userId)
  //     .order("created_at", { ascending: false });

  //   if (error) {
  //     throw new Error(error.message);
  //   }

  //   return data || [];
  // }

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

  /**
   * Validate user role and associated data
   */
  async validateUserRole(request: UserRoleValidationRequest): Promise<boolean> {
    try {
      // Basic validation based on user type
      if (request.user_type === UserType.VENDOR) {
        if (!request.vendor_business_name) {
          return false;
        }
      }

      if (request.user_type === UserType.STUDENT) {
        // Student validation can be added here if needed
        // For now, students don't require additional validation
      }

      return true;
    } catch (error) {
      console.error("User role validation error:", error);
      return false;
    }
  }

  /**
   * Update user status
   */
  async updateUserStatus(
    userId: string,
    status: UserStatus
  ): Promise<UserProfile> {
    const { data, error } = await supabase
      .from("users")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Verify user email
   */
  async verifyUserEmail(userId: string): Promise<void> {
    const { error } = await supabase
      .from("users")
      .update({
        is_email_verified: true,
        email_verified_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);

    if (error) {
      throw new Error(error.message);
    }
  }

  /**
   * Verify user phone
   */
  async verifyUserPhone(userId: string): Promise<void> {
    const { error } = await supabase
      .from("users")
      .update({
        phone_verified_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);

    if (error) {
      throw new Error(error.message);
    }
  }
}

export const usersClient = new UsersClient();
