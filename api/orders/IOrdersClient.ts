import { OrderStatus } from "@/models/enums";
import {
  CreateOrderRequest,
  DashboardStats,
  EarningsBreakdown,
  ExportableReport,
  OrderSearchFilters,
  OrderStats,
  OrderWithDetails,
  PerformanceMetrics,
  ProductAnalytics,
  SalesAnalytics,
  TimePeriod,
  UpdateOrderStatusRequest,
  VendorAnalytics,
} from "@/models/ordersModels";

export interface IOrdersClient {
  createOrder: (
    buyerId: string,
    request: CreateOrderRequest
  ) => Promise<OrderWithDetails>;
  getOrderById: (orderId: string) => Promise<OrderWithDetails>;
  getOrders: (filters?: OrderSearchFilters) => Promise<OrderWithDetails[]>;
  updateOrderStatus: (
    orderId: string,
    request: UpdateOrderStatusRequest
  ) => Promise<OrderWithDetails>;
  cancelOrder: (orderId: string, reason?: string) => Promise<OrderWithDetails>;
  getBuyerOrders: (
    buyerId: string,
    status?: OrderStatus
  ) => Promise<OrderWithDetails[]>;
  getVendorOrders: (
    sellerId: string,
    status?: OrderStatus
  ) => Promise<OrderWithDetails[]>;
  getPendingOrders: (sellerId: string) => Promise<OrderWithDetails[]>;
  getOrderStats: (
    userId: string,
    userType: "buyer" | "seller",
    dateFrom?: string,
    dateTo?: string
  ) => Promise<OrderStats>;
  getVendorDashboardStats: (sellerId: string) => Promise<DashboardStats>;
  subscribeToOrderUpdates: (
    sellerId: string,
    callback: (payload: any) => void
  ) => any;
  subscribeToOrderStatus: (
    orderId: string,
    callback: (payload: any) => void
  ) => any;
  getVendorAnalytics: (
    sellerId: string,
    period?: TimePeriod,
    customDateFrom?: string,
    customDateTo?: string
  ) => Promise<VendorAnalytics>;
  getEarningBreakdown: (
    sellerId: string,
    period: TimePeriod,
    dateFrom: string,
    dateTo: string
  ) => Promise<EarningsBreakdown>;
  getSalesAnalytics: (
    sellerId: string,
    period: TimePeriod,
    dateFrom: string,
    dateTo: string
  ) => Promise<SalesAnalytics>;
  getProductAnalytics: (
    sellerId: string,
    dateFrom: string,
    dateTo: string
  ) => Promise<ProductAnalytics>;
  getPerformanceMetrics: (
    sellerId: string,
    dateFrom: string,
    dateTo: string
  ) => Promise<PerformanceMetrics>;
  generateExportableReport: (
    sellerId: string,
    reportType: "earnings" | "sales" | "products" | "performance",
    period: TimePeriod,
    customDateFrom?: string,
    customDateTo?: string
  ) => Promise<ExportableReport>;
}
