export enum OrderStatus {
  Innitiated = 0,
  Accepted = 1,
  Shipped = 2,
  Delivered = 3,
  Rejected = 4,
}

export interface Order {
  id: string;
  buyer_id: string;
  store_id: string;
  address_id: string;
  total_price: number;
  delivery_fee: number;
  custom_instructions?: string | null;
  order_status: OrderStatus;
  rejection_reason?: string | null;
  product_ids: string[];
  delivery_time?: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderCreateInteraction {
  buyer_id: string;
  store_id: string;
  address_id: string;
  total_price: number;
  delivery_fee?: number;
  custom_instructions?: string;
  order_status: OrderStatus;
  product_ids: string[];
  delivery_time?: string;
}

export interface OrderUpdateInteraction {
  total_price?: number;
  delivery_fee?: number;
  custom_instructions?: string;
  order_status?: OrderStatus;
  rejection_reason?: string;
  product_ids?: string[];
  delivery_time?: string;
}
