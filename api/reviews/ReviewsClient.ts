// ==================================================================
// REVIEWS API CLIENT
// ==================================================================

import { TABLES } from "@/constants/constants";
import { Review } from "@/models/database";
import { CreateReviewRequest, UpdateReviewRequest } from "@/models/request";
import { supabase } from "@/utils/supabase";
import { IReviewsClient, ReviewStats } from "./IReviewsClient";

export class ReviewsClient implements IReviewsClient {
  /**
   * Get review by ID
   */
  async getReview(reviewId: string): Promise<Review | null> {
    const { data, error } = await supabase
      .from(TABLES.REVIEWS)
      .select(
        `
        *,
        buyer:profiles!reviews_buyer_id_fkey(*),
        product:products(*),
        store:stores(*)
      `
      )
      .eq("id", reviewId)
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Get reviews by product
   */
  async getReviewsByProduct(
    productId: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<Review[]> {
    const { data, error } = await supabase
      .from(TABLES.REVIEWS)
      .select(
        `
        *,
        buyer:profiles!reviews_buyer_id_fkey(*)
      `
      )
      .eq("product_id", productId)
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;
    return data || [];
  }

  /**
   * Get reviews by store
   */
  async getReviewsByStore(
    storeId: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<Review[]> {
    const { data, error } = await supabase
      .from(TABLES.REVIEWS)
      .select(
        `
        *,
        buyer:users!reviews_buyer_id_fkey(*)
      `
      )
      .eq("store_id", storeId)
      .is("product_id", null)
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;
    return data || [];
  }

  /**
   * Get reviews by buyer
   */
  async getReviewsByBuyer(buyerId: string): Promise<Review[]> {
    const { data, error } = await supabase
      .from(TABLES.REVIEWS)
      .select(
        `
        *,
        product:products(*),
        store:stores(*)
      `
      )
      .eq("buyer_id", buyerId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  }

  /**
   * Create review
   */
  async createReview(
    buyerId: string,
    review: CreateReviewRequest
  ): Promise<Review> {
    const { data, error } = await supabase
      .from(TABLES.REVIEWS)
      .insert({
        ...review,
        buyer_id: buyerId,
        helpful_votes: 0,
        is_active: true,
      })
      .select()
      .single();

    if (error) throw error;

    // Update product and store average ratings
    if (review.product_id) {
      await this.updateProductRating(review.product_id);
    }
    if (review.seller_id) {
      await this.updateStoreRating(review.seller_id);
    }

    return data;
  }

  /**
   * Update review
   */
  async updateReview(
    reviewId: string,
    updates: UpdateReviewRequest
  ): Promise<Review> {
    const { data, error } = await supabase
      .from(TABLES.REVIEWS)
      .update(updates)
      .eq("id", reviewId)
      .select()
      .single();

    if (error) throw error;

    // Update ratings if rating changed
    if (updates.rating !== undefined) {
      if (data.product_id) {
        await this.updateProductRating(data.product_id);
      }
      if (data.seller_id) {
        await this.updateStoreRating(data.seller_id);
      }
    }

    return data;
  }

  /**
   * Delete review
   */
  async deleteReview(reviewId: string): Promise<void> {
    // Get review details before deletion
    const review = await this.getReview(reviewId);

    const { error } = await supabase
      .from(TABLES.REVIEWS)
      .update({ is_active: false })
      .eq("id", reviewId);

    if (error) throw error;

    // Update ratings after deletion
    if (review) {
      if (review.product_id) {
        await this.updateProductRating(review.product_id);
      }
      if (review.seller_id) {
        await this.updateStoreRating(review.seller_id);
      }
    }
  }

  /**
   * Add seller response to review
   */
  async addSellerResponse(reviewId: string, response: string): Promise<Review> {
    const { data, error } = await supabase
      .from(TABLES.REVIEWS)
      .update({ seller_response: response })
      .eq("id", reviewId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Vote review as helpful
   */
  async voteReviewHelpful(reviewId: string): Promise<Review> {
    const { data: review, error: fetchError } = await supabase
      .from(TABLES.REVIEWS)
      .select("helpful_votes")
      .eq("id", reviewId)
      .single();

    if (fetchError) throw fetchError;

    const { data, error } = await supabase
      .from(TABLES.REVIEWS)
      .update({ helpful_votes: (review?.helpful_votes || 0) + 1 })
      .eq("id", reviewId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Get review statistics
   */
  async getReviewStats(
    productId?: string,
    storeId?: string
  ): Promise<ReviewStats> {
    let query = supabase
      .from(TABLES.REVIEWS)
      .select("rating")
      .eq("is_active", true);

    if (productId) {
      query = query.eq("product_id", productId);
    }
    if (storeId) {
      query = query.eq("seller_id", storeId);
    }

    const { data, error } = await query;

    if (error) throw error;

    const reviews = data || [];
    const totalReviews = reviews.length;

    if (totalReviews === 0) {
      return {
        total_reviews: 0,
        average_rating: 0,
        rating_distribution: {
          1: 0,
          2: 0,
          3: 0,
          4: 0,
          5: 0,
          6: 0,
          7: 0,
          8: 0,
          9: 0,
          10: 0,
        },
      };
    }

    const averageRating =
      reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews;

    const ratingDistribution = reviews.reduce(
      (dist, review) => {
        dist[review.rating] = (dist[review.rating] || 0) + 1;
        return dist;
      },
      {} as Record<number, number>
    );

    return {
      total_reviews: totalReviews,
      average_rating: averageRating,
      rating_distribution: ratingDistribution,
    };
  }

  /**
   * Update product average rating
   */
  async updateProductRating(productId: string): Promise<void> {
    const stats = await this.getReviewStats(productId);

    await supabase
      .from(TABLES.PRODUCTS)
      .update({
        // Note: This assumes there's an average_rating column in products table
        // If not, you might need to calculate this in the application layer
      })
      .eq("id", productId);
  }

  /**
   * Update store average rating
   */
  async updateStoreRating(storeId: string): Promise<void> {
    const stats = await this.getReviewStats(undefined, storeId);

    await supabase
      .from(TABLES.STORES)
      .update({
        average_rating: stats.average_rating,
        total_reviews: stats.total_reviews,
      })
      .eq("id", storeId);
  }

  /**
   * Check if user can review order
   */
  async canUserReviewOrder(buyerId: string, orderId: string): Promise<boolean> {
    // Check if order is delivered and not already reviewed
    const { data: order } = await supabase
      .from(TABLES.ORDERS)
      .select("order_status")
      .eq("id", orderId)
      .eq("buyer_id", buyerId)
      .single();

    if (!order || order.order_status !== 4) return false; // Not delivered

    // Check if already reviewed
    const { data: existingReview } = await supabase
      .from(TABLES.REVIEWS)
      .select("id")
      .eq("order_id", orderId)
      .eq("buyer_id", buyerId)
      .single();

    return !existingReview; // Can review if no existing review
  }
}

export const reviewsClient = new ReviewsClient();
