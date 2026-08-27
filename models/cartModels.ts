import { CartBasket, CartItem } from "@/models/database";
import { CartStatus } from "@/models/enums";

// Request interfaces
export interface AddToCartRequest {
  product_id: string;
  quantity: number;
  special_instructions?: string;
}

export interface UpdateCartItemRequest {
  quantity: number;
  special_instructions?: string;
}

export interface UpdateCartRequest {
  delivery_address_id?: string;
  custom_instructions?: string;
}

// UNUSED: Not currently referenced in the project
export interface CreateCartRequest {
  store_id: string;
  delivery_address_id?: string;
}

// Response interfaces
export interface CartResponse extends CartBasket {
  store?: {
    id: string;
    user_id: string; // seller id
    name: string;
    store_images: string[];
    address: string;
    category: number;
    is_active: boolean;
  };
  delivery_address?: {
    id: string;
    address_name: string;
    full_address: string;
  };
  items?: CartItemResponse[];
  items_count: number;
  is_expired: boolean;
  can_checkout: boolean;
}

export interface CartItemResponse extends CartItem {
  product?: {
    id: string;
    name: string;
    product_images: string[];
    category: number;
    price: number;
    discount_percentage: number;
    discounted_price: number;
    is_available: boolean;
    is_active: boolean;
    store_id: string;
  };
  is_available: boolean;
  price_changed: boolean;
  original_price?: number;
}

// UNUSED: Not currently referenced in the project (nested in UserCartsResponse)
export interface CartSummaryResponse {
  cart_id: string;
  store_id: string;
  store_name: string;
  store_image?: string;
  items_count: number;
  subtotal: number;
  delivery_fee: number;
  tax_amount: number;
  total_amount: number;
  status: CartStatus;
  expires_at: string;
  last_activity_at: string;
  can_checkout: boolean;
  is_expired: boolean;
}

export interface UserCartsResponse {
  active_carts: CartSummaryResponse[];
  total_items: number;
  total_amount: number;
  expired_carts_count: number;
}

// Checkout related interfaces
export interface CheckoutValidationResponse {
  is_valid: boolean;
  errors: {
    unavailable_items: string[];
    price_changes: {
      item_id: string;
      product_name: string;
      old_price: number;
      new_price: number;
    }[];
    store_closed: boolean;
    delivery_address_required: boolean;
    minimum_order_not_met?: {
      current: number;
      minimum: number;
    };
  };
  updated_totals?: {
    subtotal: number;
    delivery_fee: number;
    tax_amount: number;
    total_amount: number;
  };
}

export interface ConvertCartToOrderRequest {
  cart_id: string;
  delivery_address_id?: string;
  custom_instructions?: string;
  payment_method?: string;
}

export interface ConvertCartToOrderResponse {
  order_id: string;
  total_amount: number;
  estimated_delivery_time?: string;
}

// Bulk operations
export interface BulkAddToCartRequest {
  items: {
    product_id: string;
    quantity: number;
    special_instructions?: string;
  }[];
}

export interface BulkUpdateCartItemsRequest {
  updates: {
    item_id: string;
    quantity: number;
    special_instructions?: string;
  }[];
}

// Cart analytics (for store owners)
export interface CartAnalyticsResponse {
  period: {
    start_date: string;
    end_date: string;
  };
  metrics: {
    total_carts_created: number;
    active_carts: number;
    abandoned_carts: number;
    converted_carts: number;
    conversion_rate: number;
    average_cart_value: number;
    average_items_per_cart: number;
  };
  top_abandoned_products: {
    product_id: string;
    product_name: string;
    abandonment_count: number;
    abandonment_rate: number;
  }[];
  cart_abandonment_reasons: {
    stage: string;
    count: number;
    percentage: number;
  }[];
}

// UNUSED: Not currently referenced in the project
export interface CartError {
  code: string;
  message: string;
  details?: {
    product_id?: string;
    cart_id?: string;
    item_id?: string;
  };
}

// UNUSED: Not currently referenced in the project
export interface CartItemValidation {
  is_valid: boolean;
  errors: string[];
  warnings: string[];
  updated_price?: number;
  max_quantity?: number;
}

// Quick add to cart (for product listings)
export interface QuickAddToCartRequest {
  product_id: string;
  quantity?: number;
}

export interface QuickAddToCartResponse {
  success: boolean;
  cart_id: string;
  item_id: string;
  message: string;
  cart_summary: {
    items_count: number;
    total_amount: number;
  };
}
