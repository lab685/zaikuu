// ==================================================================
// REVIEWS HOOKS
// ==================================================================

import { reviewsClient } from "@/api/reviews/ReviewsClient";
import { CreateReviewRequest, UpdateReviewRequest } from "@/models/request";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// Get reviews by product
export function useProductReviews(
  productId: string,
  limit?: number,
  offset?: number
) {
  return useQuery({
    queryKey: ["reviews", "product", productId, { limit, offset }],
    queryFn: () => reviewsClient.getReviewsByProduct(productId, limit, offset),
    enabled: !!productId,
  });
}

// Get reviews by store
export function useStoreReviews(
  storeId: string,
  limit?: number,
  offset?: number
) {
  return useQuery({
    queryKey: ["reviews", "store", storeId, { limit, offset }],
    queryFn: () => reviewsClient.getReviewsByStore(storeId, limit, offset),
    enabled: !!storeId,
  });
}

// Get reviews by buyer
export function useMyReviews(buyerId: string) {
  return useQuery({
    queryKey: ["reviews", "buyer", buyerId],
    queryFn: () => reviewsClient.getReviewsByBuyer(buyerId),
    enabled: !!buyerId,
  });
}

// Get review by ID
export function useReview(reviewId: string) {
  return useQuery({
    queryKey: ["reviews", "single", reviewId],
    queryFn: () => reviewsClient.getReview(reviewId),
    enabled: !!reviewId,
  });
}

// Get review stats
export function useReviewStats(productId?: string, storeId?: string) {
  return useQuery({
    queryKey: ["reviews", "stats", { productId, storeId }],
    queryFn: () => reviewsClient.getReviewStats(productId, storeId),
    enabled: !!productId || !!storeId,
  });
}

// Create review (product or store)
export function useCreateReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      buyerId,
      review,
    }: {
      buyerId: string;
      review: CreateReviewRequest;
    }) => reviewsClient.createReview(buyerId, review),
    onSuccess: (data, variables) => {
      // Invalidate relevant queries
      if (variables.review.product_id) {
        queryClient.invalidateQueries({
          queryKey: ["reviews", "product", variables.review.product_id],
        });
        queryClient.invalidateQueries({
          queryKey: ["products", variables.review.product_id],
        });
      }
      if (variables.review.store_id) {
        queryClient.invalidateQueries({
          queryKey: ["reviews", "store", variables.review.store_id],
        });
        queryClient.invalidateQueries({
          queryKey: ["stores", variables.review.store_id],
        });
        queryClient.invalidateQueries({
          queryKey: ["stores", "list"],
        });
      }
      if (variables.review.seller_id) {
        queryClient.invalidateQueries({
          queryKey: ["stores", variables.review.seller_id],
        });
      }
      // Invalidate buyer's reviews
      queryClient.invalidateQueries({
        queryKey: ["reviews", "buyer", variables.buyerId],
      });
      queryClient.invalidateQueries({
        queryKey: ["reviews", "eligibility"],
      });
      queryClient.invalidateQueries({
        queryKey: ["reviews", "stats"],
      });
    },
  });
}

// Update review
export function useUpdateReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      reviewId,
      updates,
    }: {
      reviewId: string;
      updates: UpdateReviewRequest;
    }) => reviewsClient.updateReview(reviewId, updates),
    onSuccess: () => {
      // Invalidate all review queries
      queryClient.invalidateQueries({
        queryKey: ["reviews"],
      });
      queryClient.invalidateQueries({
        queryKey: ["stores"],
      });
      queryClient.invalidateQueries({
        queryKey: ["products"],
      });
    },
  });
}

// Delete review
export function useDeleteReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reviewId: string) => reviewsClient.deleteReview(reviewId),
    onSuccess: () => {
      // Invalidate all review queries
      queryClient.invalidateQueries({
        queryKey: ["reviews"],
      });
      queryClient.invalidateQueries({
        queryKey: ["stores"],
      });
      queryClient.invalidateQueries({
        queryKey: ["products"],
      });
    },
  });
}

// Add seller response
export function useAddSellerResponse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      reviewId,
      response,
    }: {
      reviewId: string;
      response: string;
    }) => reviewsClient.addSellerResponse(reviewId, response),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["reviews"],
      });
    },
  });
}

// Vote review as helpful
export function useVoteReviewHelpful() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reviewId: string) => reviewsClient.voteReviewHelpful(reviewId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["reviews"],
      });
    },
  });
}

// Check review eligibility for a product
export function useReviewEligibility(buyerId?: string, productId?: string) {
  return useQuery({
    queryKey: ["reviews", "eligibility", buyerId, productId],
    queryFn: () => reviewsClient.getReviewEligibility(buyerId!, productId!),
    enabled: !!buyerId && !!productId,
  });
}
