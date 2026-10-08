import { Review } from "@/models/database";
import { CreateReviewRequest, UpdateReviewRequest } from "@/models/request";

export interface ReviewStats {
  total_reviews: number;
  average_rating: number;
  rating_distribution: Record<number, number>;
}

export interface ReviewEligibility {
  canReview: boolean;
  hasReviewed: boolean;
  orderId?: string;
  verified: boolean;
}

export interface IReviewsClient {
  getReview: (reviewId: string) => Promise<Review | null>;
  getReviewsByProduct: (
    productId: string,
    limit?: number,
    offset?: number
  ) => Promise<Review[]>;
  getReviewsByStore: (
    storeId: string,
    limit?: number,
    offset?: number
  ) => Promise<Review[]>;
  getReviewsByBuyer: (buyerId: string) => Promise<Review[]>;
  createReview: (
    buyerId: string,
    review: CreateReviewRequest
  ) => Promise<Review>;
  updateReview: (
    reviewId: string,
    updates: UpdateReviewRequest
  ) => Promise<Review>;
  deleteReview: (reviewId: string) => Promise<void>;
  addSellerResponse: (reviewId: string, response: string) => Promise<Review>;
  voteReviewHelpful: (reviewId: string) => Promise<Review>;
  getReviewStats: (
    productId?: string,
    storeId?: string
  ) => Promise<ReviewStats>;
  updateProductRating: (productId: string) => Promise<void>;
  updateStoreRating: (storeId: string) => Promise<void>;
  getReviewEligibility: (
    buyerId: string,
    productId: string
  ) => Promise<ReviewEligibility>;
}
