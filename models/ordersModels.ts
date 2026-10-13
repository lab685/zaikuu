import { OrderStatus } from "./enums";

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
  // Per-item customizations chosen by the student (e.g. "Large, Extra Cheese")
  special_instructions?: string | null;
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
    store_image?: string;
    category?: string;
    rating?: number;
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

// UNUSED: Not currently referenced in the project (nested in OrderWithDetails)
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

// UNUSED: Not currently referenced in the project (nested in CreateOrderRequest)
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

// UNUSED: Not currently referenced in the project
export interface OrderTrackingStatusHistory {
  id: string;
  status: OrderStatus;
  timestamp: string;
  message?: string;
}

// UNUSED: Not currently referenced in the project
export interface OrderTrackingItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  image: string;
}

// UNUSED: Not currently referenced in the project
export interface OrderTrackingDetails {
  id: string;
  store_name: string;
  store_phone: string;
  total_amount: number;
  estimated_delivery_time: string;
  delivery_address: string;
  payment_method: string;
  items: OrderTrackingItem[];
  status_history: OrderTrackingStatusHistory[];
  current_status: OrderTrackingStatusHistory["status"];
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
  /** Max rows to return (default 50) */
  limit?: number;
  /** Rows to skip, for pagination */
  offset?: number;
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

export interface VendorAnalytics {
  earnings: EarningsBreakdown;
  sales: SalesAnalytics;
  products: ProductAnalytics;
  performance: PerformanceMetrics;
}

export interface EarningsBreakdown {
  period: TimePeriod;
  gross_revenue: number;
  platform_fee: number;
  net_earnings: number;
  commission_rate: number;
  total_orders: number;
  average_order_value: number;
}

export interface SalesAnalytics {
  period: TimePeriod;
  daily_sales: DailySales[];
  weekly_sales: WeeklySales[];
  monthly_sales: MonthlySales[];
  peak_hours: HourlyStats[];
  peak_days: DayStats[];
}

export interface ProductAnalytics {
  best_selling: BestSellingProduct[];
  category_performance: CategoryPerformance[];
  low_performing: LowPerformingProduct[];
  trending_products: TrendingProductStats[];
}

export interface PerformanceMetrics {
  completion_rate: number;
  average_preparation_time: number;
  customer_satisfaction: number;
  repeat_customer_rate: number;
  order_accuracy: number;
}

// UNUSED: Not currently referenced in the project
export interface BestSellingProduct {
  product_id: string;
  product_name: string;
  category: string;
  total_orders: number;
  total_revenue: number;
  units_sold: number;
  average_rating: number;
}

// UNUSED: Not currently referenced in the project
export interface CategoryPerformance {
  category: string;
  total_orders: number;
  total_revenue: number;
  average_order_value: number;
  growth_rate: number;
}

// UNUSED: Not currently referenced in the project
export interface LowPerformingProduct {
  product_id: string;
  product_name: string;
  category: string;
  total_orders: number;
  last_order_date?: string;
  days_since_last_order: number;
}

// UNUSED: Not currently referenced in the project
export interface TrendingProductStats {
  product_id: string;
  product_name: string;
  category: string;
  growth_rate: number;
  recent_orders: number;
  trending_score: number;
}

export interface DailySales {
  date: string;
  orders: number;
  revenue: number;
}

export interface WeeklySales {
  week_start: string;
  week_end: string;
  orders: number;
  revenue: number;
}

export interface MonthlySales {
  month: string;
  year: number;
  orders: number;
  revenue: number;
}

export interface HourlyStats {
  hour: number;
  orders: number;
  revenue: number;
}

export interface DayStats {
  day_of_week: number;
  day_name: string;
  orders: number;
  revenue: number;
}

export interface ExportableReport {
  report_type: "earnings" | "sales" | "products" | "performance";
  period: TimePeriod;
  generated_at: string;
  data: any;
  summary: ReportSummary;
}

export interface ReportSummary {
  total_revenue: number;
  total_orders: number;
  average_order_value: number;
  top_product: string;
  best_day: string;
  growth_rate: number;
}

export type TimePeriod =
  | "today"
  | "week"
  | "month"
  | "quarter"
  | "year"
  | "custom";
