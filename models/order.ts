// ==================================================================
// ORDER & CART TYPES
// ==================================================================
import { OrderStatus } from "./common";
import { User, DeliveryAddress } from "./user";
import { Store } from "./store";
import { Product } from "./product";

// Database Models
export interface Order {
  id: string;
  buyer_id: string;
  seller_id: string;
  store_id: string;
  delivery_address_id?: string;
  subtotal: number;
  delivery_fee: number;
  tax_amount: number;
  total_amount: number;
  custom_instructions?: string;
  order_status: OrderStatus;
  rejection_reason?: string;
  estimated_delivery_time?: string;
  items_count: number;
  actual_delivery_time?: string;
  created_at: string;
  updated_at: string;
  // Relations
  buyer?: User;
  seller?: User;
  store?: Store;
  delivery_address?: DeliveryAddress;
  order_items?: OrderItem[];
  status_history?: OrderStatusHistory[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  item_total: number;
  created_at: string;
  // Relations
  product?: Product;
}

export interface OrderStatusHistory {
  id: string;
  order_id: string;
  status: OrderStatus;
  notes?: string;
  created_at: string;
}

// Request Models
export interface CreateOrderRequest {
  seller_id: string;
  store_id: string;
  delivery_address_id?: string;
  items: Array<{
    product_id: string;
    quantity: number;
  }>;
  custom_instructions?: string;
}

export interface UpdateOrderStatusRequest {
  order_status: OrderStatus;
  rejection_reason?: string;
  estimated_delivery_time?: string;
  notes?: string;
}

// Response Models
export interface OrderDetailResponse extends Order {
  order_items?: Array<OrderItem & { product?: Product }>;
  status_history?: OrderStatusHistory[];
}

export interface OrderSummaryResponse {
  id: string;
  store_name: string;
  store_image?: string;
  total_amount: number;
  order_status: OrderStatus;
  estimated_delivery_time?: string;
  created_at: string;
  items_count: number;
}

// Utility Types
export interface CartItem {
  product_id: string;
  product_name: string;
  product_image?: string;
  store_id: string;
  store_name: string;
  quantity: number;
  unit_price: number;
  discounted_price?: number;
  total_price: number;
}

export interface OrderCalculation {
  subtotal: number;
  delivery_fee: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
}

export interface DeliveryTracking {
  order_id: string;
  current_status: OrderStatus;
  estimated_delivery_time?: string;
  delivery_person?: {
    name: string;
    phone: string;
    location?: {
      latitude: number;
      longitude: number;
    };
  };
  status_updates: OrderStatusHistory[];
}
