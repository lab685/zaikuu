import {
  AddToCartRequest,
  BulkAddToCartRequest,
  BulkUpdateCartItemsRequest,
  CartAnalyticsResponse,
  CartResponse,
  CheckoutValidationResponse,
  ConvertCartToOrderRequest,
  ConvertCartToOrderResponse,
  QuickAddToCartRequest,
  QuickAddToCartResponse,
  UpdateCartItemRequest,
  UpdateCartRequest,
  UserCartsResponse,
} from "./interfaces";

export interface ICartClient {
  getUserCarts: (userId: string) => Promise<UserCartsResponse>;
  getCart: (cartId: string) => Promise<CartResponse>;
  getOrCreateCart: (userId: string, storeId: string) => Promise<string>;
  addToCart: (
    userId: string,
    storeId: string,
    request: AddToCartRequest
  ) => Promise<CartResponse>;
  quickAddToCart: (
    userId: string,
    request: QuickAddToCartRequest
  ) => Promise<QuickAddToCartResponse>;
  updateCartItem: (
    itemId: string,
    request: UpdateCartItemRequest
  ) => Promise<CartResponse>;
  removeCartItem: (itemId: string) => Promise<CartResponse>;
  updateCart: (
    cartId: string,
    request: UpdateCartRequest
  ) => Promise<CartResponse>;
  clearCart: (cartId: string) => Promise<void>;
  deleteCart: (cartId: string) => Promise<void>;
  validateCartForCheckout: (
    cartId: string
  ) => Promise<CheckoutValidationResponse>;
  convertCartToOrder: (
    request: ConvertCartToOrderRequest
  ) => Promise<ConvertCartToOrderResponse>;
  getCartAnalytics: (
    storeId: string,
    startDate?: string,
    endDate?: string
  ) => Promise<CartAnalyticsResponse>;
  bulkAddToCart: (
    userId: string,
    storeId: string,
    request: BulkAddToCartRequest
  ) => Promise<CartResponse>;
  bulkUpdateCartItems: (
    request: BulkUpdateCartItemsRequest
  ) => Promise<CartResponse>;
}
