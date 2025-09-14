// ==================================================================
// ORDERS API INTERFACES
// ==================================================================

export type OrderStatus =
  | "initiated"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "rejected";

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
  actual_delivery_time?: string;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  item_total: number;
  created_at: string;
}

export interface OrderWithDetails extends Order {
  buyer?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone_no?: string;
  };
  seller?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone_no?: string;
  };
  store?: {
    id: string;
    name: string;
    address: string;
    phone_no?: string;
  };
  delivery_address?: {
    id: string;
    address_name: string;
    full_address: string;
    latitude?: number;
    longitude?: number;
  };
  items?: OrderItemWithProduct[];
  status_history?: OrderStatusHistory[];
}

export interface OrderItemWithProduct extends OrderItem {
  product?: {
    id: string;
    name: string;
    description?: string;
    product_images: string[];
    category: string;
  };
}

export interface OrderStatusHistory {
  id: string;
  order_id: string;
  status: OrderStatus;
  notes?: string;
  created_at: string;
}

export interface CreateOrderRequest {
  store_id: string;
  delivery_address_id?: string;
  items: CreateOrderItemRequest[];
  custom_instructions?: string;
}

export interface CreateOrderItemRequest {
  product_id: string;
  quantity: number;
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
  notes?: string;
  rejection_reason?: string;
  estimated_delivery_time?: string;
}

export interface OrderSearchFilters {
  status?: OrderStatus;
  store_id?: string;
  buyer_id?: string;
  seller_id?: string;
  date_from?: string;
  date_to?: string;
  min_amount?: number;
  max_amount?: number;
  sort_by?: "created_at" | "total_amount" | "status";
  sort_order?: "asc" | "desc";
}

export interface OrderStats {
  total_orders: number;
  pending_orders: number;
  completed_orders: number;
  cancelled_orders: number;
  total_revenue: number;
  average_order_value: number;
}

export interface DashboardStats {
  today: OrderStats;
  week: OrderStats;
  month: OrderStats;
  recent_orders: OrderWithDetails[];
}
