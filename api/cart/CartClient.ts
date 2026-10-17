// ==================================================================
// CART API CLIENT
// ==================================================================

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
} from "@/models/cartModels";
import { supabase } from "@/utils/supabase";
import {
  DealProductEmbedRow,
  getActiveDealInfo,
  getEffectivePrice,
} from "@/utils/dealPricing";

export class CartClient {
  /**
   * Get user's active carts
   */
  async getUserCarts(userId: string): Promise<UserCartsResponse> {
    const { data, error } = await supabase
      .from("cart_summary")
      .select("*")
      .eq("user_id", userId)
      .in("status", [0, 1]) // active, abandoned
      .order("last_activity_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    const activeCarts = (data || [])
      .filter((cart) => cart.status === 0)
      .map((cart) => ({
        cart_id: cart.id,
        store_id: cart.store_id,
        store_name: cart.store_name,
        store_image: cart.store_image,
        items_count: cart.items_count,
        subtotal: cart.subtotal,
        delivery_fee: cart.delivery_fee,
        tax_amount: cart.tax_amount,
        total_amount: cart.total_amount,
        status: cart.status,
        expires_at: cart.expires_at,
        last_activity_at: cart.last_activity_at,
        can_checkout:
          cart.items_count > 0 && new Date(cart.expires_at) > new Date(),
        is_expired: new Date(cart.expires_at) <= new Date(),
      }));

    const totalItems = activeCarts.reduce(
      (sum, cart) => sum + cart.items_count,
      0
    );
    const totalAmount = activeCarts.reduce(
      (sum, cart) => sum + cart.total_amount,
      0
    );
    const expiredCartsCount = (data || []).filter(
      (cart) => new Date(cart.expires_at) <= new Date()
    ).length;

    return {
      active_carts: activeCarts,
      total_items: totalItems,
      total_amount: totalAmount,
      expired_carts_count: expiredCartsCount,
    };
  }

  /**
   * Get cart details by ID
   */
  async getCart(cartId: string): Promise<CartResponse> {
    // Get cart basic info
    const { data: cartData, error: cartError } = await supabase
      .from("cart_baskets")
      .select(
        `
        *,
        store:stores(*),
        delivery_address:delivery_addresses(*)
      `
      )
      .eq("id", cartId)
      .single();

    if (cartError) {
      throw new Error(cartError.message);
    }

    // Get cart items with product details
    const { data: itemsData, error: itemsError } = await supabase
      .from("cart_items_detailed")
      .select("*")
      .eq("cart_id", cartId)
      .order("added_at", { ascending: true });

    if (itemsError) {
      throw new Error(itemsError.message);
    }

    const items = (itemsData || []).map((item) => ({
      ...item,
      product: {
        id: item.product_id,
        name: item.product_name,
        product_images: item.product_image ? [item.product_image] : [],
        category: item.product_category,
        price: item.unit_price,
        discount_percentage: 0,
        discounted_price: item.discounted_price || item.unit_price,
        is_available: item.is_available,
        is_active: item.is_active,
        store_id: cartData.store_id,
      },
      is_available: item.is_available && item.is_active,
      price_changed: false, // TODO: Implement price change detection
    }));

    return {
      ...cartData,
      items,
      items_count: items.length,
      is_expired: new Date(cartData.expires_at) <= new Date(),
      can_checkout:
        items.length > 0 && new Date(cartData.expires_at) > new Date(),
    };
  }

  /**
   * Create or get existing cart for store -- UNUSED
   */
  async getOrCreateCart(userId: string, storeId: string): Promise<string> {
    // Try to merge existing carts for this store
    console.log("getorCreate cart using: ", userId, storeId);
    const { data: cartId, error: mergeError } = await supabase.rpc(
      "merge_user_carts",
      {
        p_user_id: userId,
        p_store_id: storeId,
      }
    );

    if (mergeError) {
      console.log("error in getorcreate crt: ", mergeError);
      throw new Error(mergeError.message);
    }

    return cartId;
  }

  /**
   * Add item to cart
   */
  async addToCart(
    userId: string,
    storeId: string,
    request: AddToCartRequest
  ): Promise<CartResponse> {
    // Get or create cart
    console.log("trying to getorcreate cart");
    const cartId = await this.getOrCreateCart(userId, storeId);

    // Get product details for pricing
    const { data: product, error: productError } = await supabase
      .from("products")
      .select(
        "id, price, discount_percentage, discounted_price, is_available, is_active, store_id, deal_products(special_price, special_deals(id, store_id, deal_title, is_active, start_date, end_date))"
      )
      .eq("id", request.product_id)
      .single();

    if (productError) {
      console.log("product error is: ", productError);
      throw new Error(productError.message);
    }

    if (!product.is_available || !product.is_active) {
      throw new Error("Product is not available");
    }

    // Snapshot the effective (deal-aware) price at add-to-cart time
    const deal = getActiveDealInfo(
      product.deal_products as unknown as DealProductEmbedRow[],
      product.store_id
    );
    const finalPrice = getEffectivePrice(
      product.price,
      product.discounted_price,
      deal
    );

    // If the product already exists in this cart (unique index on
    // cart_id + product_id), increment its quantity instead of failing
    // with a duplicate-key error
    const { data: existingItem } = await supabase
      .from("cart_items")
      .select("id, quantity")
      .eq("cart_id", cartId)
      .eq("product_id", request.product_id)
      .maybeSingle();

    if (existingItem) {
      const { error: updateError } = await supabase
        .from("cart_items")
        .update({
          quantity: existingItem.quantity + request.quantity,
          unit_price: product.price,
          discounted_price: finalPrice === product.price ? null : finalPrice,
          ...(request.special_instructions !== undefined
            ? { special_instructions: request.special_instructions }
            : {}),
        })
        .eq("id", existingItem.id);

      if (updateError) {
        console.log("cart item update error is: ", updateError);
        throw new Error(updateError.message);
      }
    } else {
      // Add item to cart
      const { error: itemError } = await supabase.from("cart_items").insert({
        cart_id: cartId,
        product_id: request.product_id,
        quantity: request.quantity,
        unit_price: product.price,
        discounted_price: finalPrice === product.price ? null : finalPrice,
        special_instructions: request.special_instructions,
      });

      if (itemError) {
        console.log("cart adding error is: ", itemError);
        throw new Error(itemError.message);
      }
    }

    // Return updated cart
    return this.getCart(cartId);
  }

  /**
   * Quick add to cart (for product listings)
   */
  async quickAddToCart(
    userId: string,
    request: QuickAddToCartRequest
  ): Promise<QuickAddToCartResponse> {
    // Get product to determine store
    const { data: product, error: productError } = await supabase
      .from("products")
      .select("store_id, name, price, is_available, is_active")
      .eq("id", request.product_id)
      .single();

    if (productError) {
      throw new Error(productError.message);
    }

    if (!product.is_available || !product.is_active) {
      throw new Error("Product is not available");
    }

    try {
      const cartResponse = await this.addToCart(userId, product.store_id, {
        product_id: request.product_id,
        quantity: request.quantity || 1,
      });

      return {
        success: true,
        cart_id: cartResponse.id,
        item_id: cartResponse.items?.[0]?.id || "",
        message: `${product.name} added to cart`,
        cart_summary: {
          items_count: cartResponse.items_count,
          total_amount: cartResponse.total_amount,
        },
      };
    } catch (error) {
      throw new Error(`Failed to add to cart: ${error}`);
    }
  }

  /**
   * Update cart item
   */
  async updateCartItem(
    itemId: string,
    request: UpdateCartItemRequest
  ): Promise<CartResponse> {
    const { data: item, error: updateError } = await supabase
      .from("cart_items")
      .update({
        quantity: request.quantity,
        special_instructions: request.special_instructions,
      })
      .eq("id", itemId)
      .select("cart_id")
      .single();

    if (updateError) {
      throw new Error(updateError.message);
    }

    console.log("geting new updated cart");
    return this.getCart(item.cart_id);
  }

  /**
   * Remove item from cart
   */
  async removeCartItem(itemId: string): Promise<CartResponse> {
    const { data: item, error: selectError } = await supabase
      .from("cart_items")
      .select("cart_id")
      .eq("id", itemId)
      .single();

    if (selectError) {
      throw new Error(selectError.message);
    }

    const { error: deleteError } = await supabase
      .from("cart_items")
      .delete()
      .eq("id", itemId);

    if (deleteError) {
      throw new Error(deleteError.message);
    }

    return this.getCart(item.cart_id);
  }

  /**
   * Update cart details
   */
  async updateCart(
    cartId: string,
    request: UpdateCartRequest
  ): Promise<CartResponse> {
    const { error } = await supabase
      .from("cart_baskets")
      .update({
        delivery_address_id: request.delivery_address_id,
        custom_instructions: request.custom_instructions,
        last_activity_at: new Date().toISOString(),
      })
      .eq("id", cartId);

    if (error) {
      throw new Error(error.message);
    }

    return this.getCart(cartId);
  }

  /**
   * Clear cart
   */
  async clearCart(cartId: string): Promise<void> {
    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("cart_id", cartId);

    if (error) {
      throw new Error(error.message);
    }
  }

  /**
   * Delete cart
   */
  async deleteCart(cartId: string): Promise<void> {
    const { error } = await supabase
      .from("cart_baskets")
      .update({ status: 1 }) // Mark as abandoned
      .eq("id", cartId);

    if (error) {
      throw new Error(error.message);
    }
  }

  /**
   * Validate a fetched cart payload for checkout
   */
  private validateCartPayload(cart: CartResponse): CheckoutValidationResponse {
    console.log("validating cart: ", cart);

    const errors = {
      unavailable_items: [] as string[],
      price_changes: [] as {
        item_id: string;
        product_name: string;
        old_price: number;
        new_price: number;
      }[],
      store_closed: false,
      delivery_address_required: !cart.delivery_address_id,
    };

    // Check item availability and price changes
    for (const item of cart.items || []) {
      if (!item.is_available) {
        errors.unavailable_items.push(item.product?.name || "Unknown product");
      }
      // TODO: Implement price change detection
    }

    // Check if store is open (simplified)
    if (!cart.store?.is_active) {
      errors.store_closed = true;
    }

    const isValid =
      errors.unavailable_items.length === 0 &&
      errors.price_changes.length === 0 &&
      !errors.store_closed &&
      !errors.delivery_address_required;

    console.log(
      "IsValid: ",
      errors.unavailable_items.length === 0,
      errors.price_changes.length === 0,
      !errors.store_closed,
      !errors.delivery_address_required
    );

    return {
      is_valid: isValid,
      errors,
      updated_totals: {
        subtotal: cart.subtotal,
        delivery_fee: cart.delivery_fee,
        tax_amount: cart.tax_amount,
        total_amount: cart.total_amount,
      },
    };
  }

  /**
   * Validate cart for checkout
   */
  async validateCartForCheckout(
    cartId: string
  ): Promise<CheckoutValidationResponse> {
    const cart = await this.getCart(cartId);
    return this.validateCartPayload(cart);
  }

  /**
   * Convert cart to order
   */
  async convertCartToOrder(
    request: ConvertCartToOrderRequest
  ): Promise<ConvertCartToOrderResponse> {
    // Persist checkout details on the cart first (no read needed)
    const { error: updateError } = await supabase
      .from("cart_baskets")
      .update({
        delivery_address_id: request.delivery_address_id,
        custom_instructions: request.custom_instructions,
        last_activity_at: new Date().toISOString(),
      })
      .eq("id", request.cart_id);

    if (updateError) {
      throw new Error(updateError.message);
    }

    // Atomic conversion: validation, order + items creation and cart
    // status update all happen inside one database transaction
    const { data, error } = await supabase.rpc("convert_cart_to_order_atomic", {
      p_cart_id: request.cart_id,
      p_delivery_address_id: request.delivery_address_id ?? null,
      p_custom_instructions: request.custom_instructions ?? null,
    });

    if (error) {
      console.log("convert cart to order error:", error);
      throw new Error(error.message);
    }

    return data as ConvertCartToOrderResponse;
  }

  /**
   * Get cart analytics (for store owners)
   */
  async getCartAnalytics(
    storeId: string,
    startDate?: string,
    endDate?: string
  ): Promise<CartAnalyticsResponse> {
    // This would be implemented with more complex queries
    // For now, return a basic structure
    return {
      period: {
        start_date:
          startDate ||
          new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        end_date: endDate || new Date().toISOString(),
      },
      metrics: {
        total_carts_created: 0,
        active_carts: 0,
        abandoned_carts: 0,
        converted_carts: 0,
        conversion_rate: 0,
        average_cart_value: 0,
        average_items_per_cart: 0,
      },
      top_abandoned_products: [],
      cart_abandonment_reasons: [],
    };
  }

  /**
   * Bulk add items to cart
   */
  async bulkAddToCart(
    userId: string,
    storeId: string,
    request: BulkAddToCartRequest
  ): Promise<CartResponse> {
    const cartId = await this.getOrCreateCart(userId, storeId);

    const productIds = request.items.map((item) => item.product_id);
    const { data: products, error: productsError } = await supabase
      .from("products")
      .select(
        "id, price, discount_percentage, discounted_price, is_available, is_active, store_id, deal_products(special_price, special_deals(id, store_id, deal_title, is_active, start_date, end_date))"
      )
      .in("id", productIds);

    if (productsError) {
      throw new Error(productsError.message);
    }

    const productsById = new Map(
      (products || []).map((product) => [product.id, product])
    );

    const rows = request.items.map((item) => {
      const product = productsById.get(item.product_id);

      if (!product) {
        throw new Error(`Product ${item.product_id} not found`);
      }
      if (!product.is_available || !product.is_active) {
        throw new Error("Product is not available");
      }

      // Snapshot the effective (deal-aware) price at add-to-cart time
      const deal = getActiveDealInfo(
        product.deal_products as unknown as DealProductEmbedRow[],
        product.store_id
      );
      const finalPrice = getEffectivePrice(
        product.price,
        product.discounted_price,
        deal
      );

      return {
        cart_id: cartId,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: product.price,
        discounted_price: finalPrice === product.price ? null : finalPrice,
        special_instructions: item.special_instructions,
      };
    });

    if (rows.length > 0) {
      const { error: itemError } = await supabase
        .from("cart_items")
        .upsert(rows);

      if (itemError) {
        throw new Error(itemError.message);
      }
    }

    return this.getCart(cartId);
  }

  /**
   * Bulk update cart items
   */
  async bulkUpdateCartItems(
    request: BulkUpdateCartItemsRequest
  ): Promise<CartResponse> {
    let cartId = "";

    // Update all items
    for (const update of request.updates) {
      const response = await this.updateCartItem(update.item_id, {
        quantity: update.quantity,
        special_instructions: update.special_instructions,
      });
      cartId = response.id;
    }

    return this.getCart(cartId);
  }
}

export const cartClient = new CartClient();
