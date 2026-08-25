// ==================================================================
// CART HOOKS
// ==================================================================

import { cartClient } from "@/api/cart/CartClient";
import {
  AddToCartRequest,
  BulkAddToCartRequest,
  BulkUpdateCartItemsRequest,
  ConvertCartToOrderRequest,
  QuickAddToCartRequest,
  UpdateCartItemRequest,
  UpdateCartRequest,
} from "@/models/cartModels";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CartResponse } from "@/models/cartModels";

// Recompute cart totals locally, mirroring the update_cart_totals DB
// trigger (free delivery >= 500, 5% tax) so optimistic UI shows correct
// amounts until the server responds
function recomputeCartTotals(cart: CartResponse): CartResponse {
  const items = cart.items || [];
  const subtotal = items.reduce(
    (sum, item) =>
      sum +
      Number(
        item.discounted_price ?? item.unit_price ?? item.product?.price ?? 0
      ) *
        item.quantity,
    0
  );
  const deliveryFee = subtotal >= 500 ? 0 : 50;
  const taxAmount = subtotal * 0.05;

  return {
    ...cart,
    items,
    subtotal,
    delivery_fee: deliveryFee,
    tax_amount: taxAmount,
    total_amount: subtotal + deliveryFee + taxAmount,
  };
}

// Snapshot every concrete cart query in the cache (keys like
// ["carts", <cartId>]) so an optimistic mutation can roll back
function snapshotCartCaches(queryClient: ReturnType<typeof useQueryClient>) {
  return queryClient
    .getQueryCache()
    .findAll({ queryKey: ["carts"] })
    .filter((query) => {
      const key = query.queryKey as unknown[];
      return (
        key.length === 2 &&
        typeof key[1] === "string" &&
        key[1] !== "user" &&
        key[1] !== "analytics"
      );
    })
    .map((query) => ({
      key: query.queryKey,
      data: queryClient.getQueryData(query.queryKey),
    }));
}

function restoreCartCaches(
  queryClient: ReturnType<typeof useQueryClient>,
  snapshots: { key: readonly unknown[]; data: unknown }[]
) {
  for (const snapshot of snapshots) {
    queryClient.setQueryData(snapshot.key, snapshot.data);
  }
}

// Get user's carts
export function useUserCarts(userId: string | undefined) {
  return useQuery({
    queryKey: ["carts", "user", userId],
    queryFn: () => cartClient.getUserCarts(userId as string),
    enabled: Boolean(userId),
    staleTime: 30 * 1000, // 30 seconds
  });
}

// Get specific cart
export function useCart(cartId: string | undefined) {
  return useQuery({
    queryKey: ["carts", cartId],
    queryFn: () => cartClient.getCart(cartId as string),
    enabled: Boolean(cartId),
    staleTime: 10 * 1000, // 10 seconds
  });
}

// Add to cart
export function useAddToCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      storeId,
      request,
    }: {
      userId: string;
      storeId: string;
      request: AddToCartRequest;
    }) => cartClient.addToCart(userId, storeId, request),
    onSuccess: (data, variables) => {
      // Invalidate user carts
      queryClient.invalidateQueries({
        queryKey: ["carts", "user", variables.userId],
      });
      // Update specific cart cache
      queryClient.setQueryData(["carts", data.id], data);
    },
  });
}

// Quick add to cart
export function useQuickAddToCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      request,
    }: {
      userId: string;
      request: QuickAddToCartRequest;
    }) => cartClient.quickAddToCart(userId, request),
    onSuccess: (data, variables) => {
      // Invalidate user carts to refresh counts
      queryClient.invalidateQueries({
        queryKey: ["carts", "user", variables.userId],
      });
      // Invalidate specific cart
      queryClient.invalidateQueries({
        queryKey: ["carts", data.cart_id],
      });
    },
  });
}

// Update cart item
export function useUpdateCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      itemId,
      request,
    }: {
      itemId: string;
      request: UpdateCartItemRequest;
    }) => cartClient.updateCartItem(itemId, request),
    onMutate: async ({ itemId, request }) => {
      const snapshots = snapshotCartCaches(queryClient);

      for (const { key } of snapshots) {
        const cart = queryClient.getQueryData<CartResponse>(key);
        if (!cart?.items?.some((item) => item.id === itemId)) {
          continue;
        }

        await queryClient.cancelQueries({ queryKey: key });

        queryClient.setQueryData<CartResponse>(
          key,
          recomputeCartTotals({
            ...cart,
            items: cart.items.map((item) =>
              item.id === itemId
                ? {
                    ...item,
                    quantity: request.quantity,
                    special_instructions:
                      request.special_instructions ?? item.special_instructions,
                  }
                : item
            ),
          })
        );
      }

      return { snapshots };
    },
    onError: (_error, _variables, context) => {
      if (context?.snapshots) {
        restoreCartCaches(queryClient, context.snapshots);
      }
    },
    onSuccess: (data) => {
      // Update cart cache with the authoritative response
      queryClient.setQueryData(["carts", data.id], data);
      // Invalidate user carts
      queryClient.invalidateQueries({
        queryKey: ["carts", "user"],
      });
    },
  });
}

// Remove cart item
export function useRemoveCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: string) => cartClient.removeCartItem(itemId),
    onMutate: async (itemId) => {
      const snapshots = snapshotCartCaches(queryClient);

      for (const { key } of snapshots) {
        const cart = queryClient.getQueryData<CartResponse>(key);
        if (!cart?.items?.some((item) => item.id === itemId)) {
          continue;
        }

        await queryClient.cancelQueries({ queryKey: key });

        queryClient.setQueryData<CartResponse>(
          key,
          recomputeCartTotals({
            ...cart,
            items: cart.items.filter((item) => item.id !== itemId),
          })
        );
      }

      return { snapshots };
    },
    onError: (_error, _variables, context) => {
      if (context?.snapshots) {
        restoreCartCaches(queryClient, context.snapshots);
      }
    },
    onSuccess: (data) => {
      // Update cart cache with the authoritative response
      queryClient.setQueryData(["carts", data.id], data);
      // Invalidate user carts
      queryClient.invalidateQueries({
        queryKey: ["carts", "user"],
      });
    },
  });
}

// Update cart
export function useUpdateCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      cartId,
      request,
    }: {
      cartId: string;
      request: UpdateCartRequest;
    }) => cartClient.updateCart(cartId, request),
    onSuccess: (data) => {
      queryClient.setQueryData(["carts", data.id], data);
    },
  });
}

// Clear cart
export function useClearCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (cartId: string) => cartClient.clearCart(cartId),
    onSuccess: (_, cartId) => {
      // Invalidate cart and user carts
      queryClient.invalidateQueries({
        queryKey: ["carts", cartId],
      });
      queryClient.invalidateQueries({
        queryKey: ["carts", "user"],
      });
    },
  });
}

// Delete cart
export function useDeleteCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (cartId: string) => cartClient.deleteCart(cartId),
    onSuccess: (_, cartId) => {
      // Remove from cache
      queryClient.removeQueries({
        queryKey: ["carts", cartId],
      });
      // Invalidate user carts
      queryClient.invalidateQueries({
        queryKey: ["carts", "user"],
      });
    },
  });
}

// Validate cart for checkout
export function useValidateCart() {
  return useMutation({
    mutationFn: (cartId: string) => cartClient.validateCartForCheckout(cartId),
  });
}

// Convert cart to order
export function useConvertCartToOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: ConvertCartToOrderRequest) =>
      cartClient.convertCartToOrder(request),
    onSuccess: (data, variables) => {
      // Remove cart from cache
      queryClient.removeQueries({
        queryKey: ["carts", variables.cart_id],
      });
      // Invalidate user carts and orders
      queryClient.invalidateQueries({
        queryKey: ["carts", "user"],
      });
      queryClient.invalidateQueries({
        queryKey: ["orders"],
      });
    },
  });
}

// Bulk operations
export function useBulkAddToCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      storeId,
      request,
    }: {
      userId: string;
      storeId: string;
      request: BulkAddToCartRequest;
    }) => cartClient.bulkAddToCart(userId, storeId, request),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(["carts", data.id], data);
      queryClient.invalidateQueries({
        queryKey: ["carts", "user", variables.userId],
      });
    },
  });
}

export function useBulkUpdateCartItems() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: BulkUpdateCartItemsRequest) =>
      cartClient.bulkUpdateCartItems(request),
    onSuccess: (data) => {
      queryClient.setQueryData(["carts", data.id], data);
      queryClient.invalidateQueries({
        queryKey: ["carts", "user"],
      });
    },
  });
}

// Cart analytics (for store owners)
export function useCartAnalytics(
  storeId: string,
  startDate?: string,
  endDate?: string
) {
  return useQuery({
    queryKey: ["carts", "analytics", storeId, startDate, endDate],
    queryFn: () => cartClient.getCartAnalytics(storeId, startDate, endDate),
    enabled: !!storeId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Helper hooks for cart state
export function useCartCount(userId: string) {
  const { data: userCarts } = useUserCarts(userId);
  return userCarts?.total_items || 0;
}

export function useCartTotal(userId: string) {
  const { data: userCarts } = useUserCarts(userId);
  return userCarts?.total_amount || 0;
}

export function useHasActiveCart(userId: string) {
  const { data: userCarts } = useUserCarts(userId);
  return (userCarts?.active_carts.length || 0) > 0;
}

// Hook to check if a specific product is in any cart and get the cart item ID
export function useProductInCart(
  userId: string | undefined,
  productId: string
) {
  const { data: userCarts } = useUserCarts(userId);

  // Find all active cart IDs
  const cartIds = userCarts?.active_carts.map((cart) => cart.cart_id) || [];

  // Fetch all active carts to check their items
  // Using useQueries to fetch multiple carts in parallel
  // const cartQueries = cartIds.map((cartId) => ({
  //   queryKey: ["carts", cartId],
  //   queryFn: () => cartClient.getCart(cartId),
  //   enabled: Boolean(cartId),
  //   staleTime: 10 * 1000,
  // }));

  // For now, let's use a simpler approach - check the first cart only
  // In production, you'd want to check all carts
  const firstCartId = cartIds[0];
  const { data: cartDetails } = useCart(firstCartId);

  const cartItem = cartDetails?.items?.find(
    (item) => item.product_id === productId
  );

  return {
    isInCart: Boolean(cartItem),
    cartItemId: cartItem?.id,
    quantity: cartItem?.quantity ?? 0,
    cartId: firstCartId,
  };
}
