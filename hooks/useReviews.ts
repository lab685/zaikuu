// ==================================================================
// REVIEWS HOOKS
// ==================================================================

import { reviewQueries } from "@/api/reviews/queries";
import { CreateReviewRequest, UpdateReviewRequest } from "@/models/request";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// Get reviews by product
export function useProductReviews(productId: string) {
  return useQuery({
    queryKey: ["reviews", "product", productId],
    queryFn: () => reviewQueries.getReviewsByProduct(productId),
    enabled: !!productId,
  });
}

// Get reviews by store
export function useStoreReviews(storeId: string) {
  return useQuery({
    queryKey: ["reviews", "store", storeId],
    queryFn: () => reviewQueries.getReviewsByStore(storeId),
    enabled: !!storeId,
  });
}

// Get reviews by buyer
export function useMyReviews(buyerId: string) {
  return useQuery({
    queryKey: ["reviews", "buyer", buyerId],
    queryFn: () => reviewQueries.getReviewsByBuyer(buyerId),
    enabled: !!buyerId,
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
    }) => reviewQueries.createReview(buyerId, review),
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
    }) => reviewQueries.updateReview(reviewId, updates),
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
    mutationFn: (reviewId: string) => reviewQueries.deleteReview(reviewId),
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
    }) => reviewQueries.addSellerResponse(reviewId, response),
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
    mutationFn: (reviewId: string) => reviewQueries.voteReviewHelpful(reviewId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["reviews"],
      });
    },
  });
}

// Check if user can review order
export function useCanReviewOrder(buyerId: string, orderId: string) {
  return useQuery({
    queryKey: ["reviews", "can-review", buyerId, orderId],
    queryFn: () => reviewQueries.canUserReviewOrder(buyerId, orderId),
    enabled: !!buyerId && !!orderId,
  });
}
