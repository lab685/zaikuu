// ==================================================================
// ORDERS HOOKS WITH ENHANCED ERROR HANDLING
// ==================================================================

import { ordersClient } from "@/api/orders/OrdersClient";
import { OrderStatus } from "@/models/enums";
import type {
  CreateOrderRequest,
  OrderSearchFilters,
  OrderWithDetails,
  TimePeriod,
  UpdateOrderStatusRequest,
} from "@/models/ordersModels";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEnhancedMutation, useEnhancedQuery } from "./useEnhancedQuery";
import { realtimeService } from "@/utils/realtimeService";
import { useEffect, useRef } from "react";

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useEnhancedMutation({
    mutationFn: ({
      buyerId,
      data,
    }: {
      buyerId: string;
      data: CreateOrderRequest;
    }) => ordersClient.createOrder(buyerId, data),
    successMessage: "Order placed successfully!",
    errorMessage: "Failed to place order",
    offlineAction: "CREATE_ORDER",
    onSuccess: (data) => {
      queryClient.setQueryData(["orders", data.id], data);
      queryClient.invalidateQueries({
        queryKey: ["orders", "buyer", data.buyer_id],
      });
      queryClient.invalidateQueries({
        queryKey: ["orders", "vendor", data.seller_id],
      });
      queryClient.invalidateQueries({ queryKey: ["orders", "stats"] });
    },
  });
}

export function useOrder(orderId: string) {
  const queryClient = useQueryClient();

  // Set up realtime subscription for specific order
  useEffect(() => {
    if (!orderId) return;

    const unsubscribe = realtimeService.subscribeToOrderStatus(
      orderId,
      (payload) => {
        console.log("[Realtime] Order status update:", payload);

        // Update the specific order in cache
        queryClient.invalidateQueries({
          queryKey: ["orders", orderId],
        });
      }
    );

    return () => {
      unsubscribe();
    };
  }, [orderId, queryClient]);

  return useEnhancedQuery({
    queryKey: ["orders", orderId],
    queryFn: () => ordersClient.getOrderById(orderId),
    enabled: !!orderId,
    errorMessage: "Failed to load order details",
    offlineKey: `order_${orderId}`,
    cacheTTL: 30, // Cache for 30 minutes
  });
}

export function useOrders(filters?: OrderSearchFilters) {
  return useQuery({
    queryKey: ["orders", "list", filters],
    queryFn: () => ordersClient.getOrders(filters),
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useEnhancedMutation({
    mutationFn: ({
      orderId,
      data,
    }: {
      orderId: string;
      data: UpdateOrderStatusRequest;
    }) => ordersClient.updateOrderStatus(orderId, data),
    // No successMessage: each caller shows its own toast, so the hook's
    // toast doubled up with them.
    errorMessage: "Failed to update order status",
    offlineAction: "UPDATE_ORDER_STATUS",
    onSuccess: (data) => {
      queryClient.setQueryData(["orders", data.id], data);
      queryClient.invalidateQueries({
        queryKey: ["orders", "buyer", data.buyer_id],
      });
      queryClient.invalidateQueries({
        queryKey: ["orders", "vendor", data.seller_id],
      });
      queryClient.invalidateQueries({ queryKey: ["orders", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();

  return useEnhancedMutation({
    mutationFn: ({ orderId, reason }: { orderId: string; reason?: string }) =>
      ordersClient.cancelOrder(orderId, reason),
    successMessage: "Order cancelled successfully",
    errorMessage: "Failed to cancel order",
    offlineAction: "CANCEL_ORDER",
    onSuccess: (data) => {
      queryClient.setQueryData(["orders", data.id], data);
      queryClient.invalidateQueries({
        queryKey: ["orders", "buyer", data.buyer_id],
      });
      queryClient.invalidateQueries({
        queryKey: ["orders", "vendor", data.seller_id],
      });
      queryClient.invalidateQueries({ queryKey: ["orders", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useBuyerOrders(buyerId: string, status?: OrderStatus) {
  const queryClient = useQueryClient();

  // Set up realtime subscription for buyer orders
  useEffect(() => {
    if (!buyerId) return;

    const unsubscribe = realtimeService.subscribeToBuyerOrders(
      buyerId,
      (payload) => {
        console.log("[Realtime] Buyer order update:", payload);

        // Invalidate queries to refetch data
        queryClient.invalidateQueries({
          queryKey: ["orders", "buyer", buyerId],
        });
      }
    );

    return () => {
      unsubscribe();
    };
  }, [buyerId, queryClient]);

  return useQuery({
    queryKey: ["orders", "buyer", buyerId, status],
    queryFn: () => ordersClient.getBuyerOrders(buyerId, status),
    enabled: !!buyerId,
  });
}

export function useVendorOrders(sellerId: string, status?: OrderStatus) {
  const queryClient = useQueryClient();

  // Set up realtime subscription
  useEffect(() => {
    if (!sellerId) return;

    const unsubscribe = realtimeService.subscribeToVendorOrders(
      sellerId,
      (payload) => {
        console.log("[Realtime] Vendor order update:", payload);

        // Only invalidate vendor orders query
        queryClient.invalidateQueries({
          queryKey: ["orders", "vendor", sellerId],
        });
      }
    );

    return () => {
      unsubscribe();
    };
  }, [sellerId, queryClient]);

  return useQuery({
    queryKey: ["orders", "vendor", sellerId, status],
    queryFn: () => ordersClient.getVendorOrders(sellerId, status),
    enabled: !!sellerId,
  });
}

export function usePendingOrders(sellerId: string) {
  const queryClient = useQueryClient();

  // Set up realtime subscription
  useEffect(() => {
    if (!sellerId) return;

    const unsubscribe = realtimeService.subscribeToVendorOrders(
      sellerId,
      (payload) => {
        console.log("[Realtime] Vendor order update:", payload);

        // Only invalidate pending orders query
        queryClient.invalidateQueries({
          queryKey: ["orders", "vendor", sellerId, "pending"],
        });
      }
    );

    return () => {
      unsubscribe();
    };
  }, [sellerId, queryClient]);

  return useQuery({
    queryKey: ["orders", "vendor", sellerId, "pending"],
    queryFn: () => ordersClient.getPendingOrders(sellerId),
    enabled: !!sellerId,
  });
}

export function useOrderStats(
  userId: string,
  userType: "buyer" | "seller",
  dateFrom?: string,
  dateTo?: string
) {
  return useQuery({
    queryKey: ["orders", "stats", userId, userType, { dateFrom, dateTo }],
    queryFn: () =>
      ordersClient.getOrderStats(userId, userType, dateFrom, dateTo),
    enabled: !!userId,
  });
}

export function useVendorDashboardStats(sellerId: string) {
  const queryClient = useQueryClient();

  // Set up realtime subscription for dashboard stats
  useEffect(() => {
    if (!sellerId) return;

    const unsubscribe = realtimeService.subscribeToVendorOrders(
      sellerId,
      (payload) => {
        console.log("[Realtime] Dashboard stats update:", payload);

        // Only invalidate dashboard-owned queries; order lists are handled
        // by useVendorOrders / usePendingOrders callbacks.
        queryClient.invalidateQueries({
          queryKey: ["dashboard", "vendor", sellerId],
        });
      }
    );

    return () => {
      unsubscribe();
    };
  }, [sellerId, queryClient]);

  return useQuery({
    queryKey: ["dashboard", "vendor", sellerId],
    queryFn: () => ordersClient.getVendorDashboardStats(sellerId),
    enabled: !!sellerId,
  });
}

// Real-time hooks.
// Effect-based with cleanup — the previous useQuery-based versions stored a
// live RealtimeChannel in the query cache and never unsubscribed, leaking
// one channel per mount.
export function useOrderUpdatesSubscription(
  sellerId: string,
  onUpdate: (payload: any) => void
) {
  const onUpdateRef = useRef(onUpdate);
  onUpdateRef.current = onUpdate;

  useEffect(() => {
    if (!sellerId) return;

    const unsubscribe = realtimeService.subscribeToVendorOrders(
      sellerId,
      (payload) => onUpdateRef.current(payload)
    );

    return () => {
      unsubscribe();
    };
  }, [sellerId]);
}

export function useOrderStatusSubscription(
  orderId: string,
  onUpdate: (payload: any) => void
) {
  const onUpdateRef = useRef(onUpdate);
  onUpdateRef.current = onUpdate;

  useEffect(() => {
    if (!orderId) return;

    const unsubscribe = realtimeService.subscribeToOrderStatus(
      orderId,
      (payload) => onUpdateRef.current(payload)
    );

    return () => {
      unsubscribe();
    };
  }, [orderId]);
}

// Analytics hooks
export function useVendorAnalytics(
  sellerId: string,
  period: TimePeriod = "month",
  customDateFrom?: string,
  customDateTo?: string
) {
  return useQuery({
    queryKey: [
      "analytics",
      "vendor",
      sellerId,
      period,
      { customDateFrom, customDateTo },
    ],
    queryFn: () =>
      ordersClient.getVendorAnalytics(
        sellerId,
        period,
        customDateFrom,
        customDateTo
      ),
    enabled: !!sellerId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useEarningsBreakdown(
  sellerId: string,
  period: TimePeriod = "month",
  dateFrom?: string,
  dateTo?: string
) {
  return useQuery({
    queryKey: ["analytics", "earnings", sellerId, period, { dateFrom, dateTo }],
    queryFn: () => {
      const range = ordersClient.getDateRangeForPeriod(
        period,
        dateFrom,
        dateTo
      );
      return ordersClient.getEarningsBreakdown(
        sellerId,
        period,
        range.from,
        range.to
      );
    },
    enabled: !!sellerId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useSalesAnalytics(
  sellerId: string,
  period: TimePeriod = "month",
  dateFrom?: string,
  dateTo?: string
) {
  return useQuery({
    queryKey: ["analytics", "sales", sellerId, period, { dateFrom, dateTo }],
    queryFn: () => {
      const range = ordersClient.getDateRangeForPeriod(
        period,
        dateFrom,
        dateTo
      );
      return ordersClient.getSalesAnalytics(
        sellerId,
        period,
        range.from,
        range.to
      );
    },
    enabled: !!sellerId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useProductAnalytics(
  sellerId: string,
  period: TimePeriod = "month",
  dateFrom?: string,
  dateTo?: string
) {
  return useQuery({
    queryKey: ["analytics", "products", sellerId, period, { dateFrom, dateTo }],
    queryFn: () => {
      const range = ordersClient.getDateRangeForPeriod(
        period,
        dateFrom,
        dateTo
      );
      return ordersClient.getProductAnalytics(sellerId, range.from, range.to);
    },
    enabled: !!sellerId,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function usePerformanceMetrics(
  sellerId: string,
  period: TimePeriod = "month",
  dateFrom?: string,
  dateTo?: string
) {
  return useQuery({
    queryKey: [
      "analytics",
      "performance",
      sellerId,
      period,
      { dateFrom, dateTo },
    ],
    queryFn: () => {
      const range = ordersClient.getDateRangeForPeriod(
        period,
        dateFrom,
        dateTo
      );
      return ordersClient.getPerformanceMetrics(sellerId, range.from, range.to);
    },
    enabled: !!sellerId,
    staleTime: 10 * 60 * 1000,
  });
}

export function useGenerateReport() {
  return useMutation({
    mutationFn: ({
      sellerId,
      reportType,
      period,
      customDateFrom,
      customDateTo,
    }: {
      sellerId: string;
      reportType: "earnings" | "sales" | "products" | "performance";
      period: TimePeriod;
      customDateFrom?: string;
      customDateTo?: string;
    }) =>
      ordersClient.generateExportableReport(
        sellerId,
        reportType,
        period,
        customDateFrom,
        customDateTo
      ),
  });
}

// Additional hooks for order history management
export function useOrderSearch(
  sellerId: string,
  searchQuery: string,
  filters?: OrderSearchFilters
) {
  return useQuery({
    queryKey: ["orders", "search", sellerId, searchQuery, filters],
    queryFn: () => {
      const searchFilters: OrderSearchFilters = {
        ...filters,
        seller_id: sellerId,
      };
      return ordersClient.getOrders(searchFilters);
    },
    enabled: !!sellerId,
    staleTime: 30000, // 30 seconds
  });
}

export function useOrderPatterns(
  sellerId: string,
  period: TimePeriod = "month"
) {
  return useQuery({
    queryKey: ["analytics", "patterns", sellerId, period],
    queryFn: async () => {
      const analytics = await ordersClient.getVendorAnalytics(sellerId, period);

      // Calculate patterns and insights
      const patterns = {
        peakHours: analytics.sales.peak_hours
          .sort((a, b) => b.orders - a.orders)
          .slice(0, 3),
        peakDays: analytics.sales.peak_days
          .sort((a, b) => b.orders - a.orders)
          .slice(0, 3),
        topCategories: analytics.products.category_performance
          .sort((a, b) => b.total_revenue - a.total_revenue)
          .slice(0, 5),
        customerInsights: {
          repeatRate: analytics.performance.repeat_customer_rate,
          satisfaction: analytics.performance.customer_satisfaction,
          completionRate: analytics.performance.completion_rate,
        },
        revenueGrowth:
          analytics.products.category_performance.reduce(
            (sum, cat) => sum + cat.growth_rate,
            0
          ) / analytics.products.category_performance.length,
      };

      return patterns;
    },
    enabled: !!sellerId,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useOrderExport() {
  return useMutation({
    mutationFn: async ({
      orders,
      format = "csv",
    }: {
      orders: OrderWithDetails[];
      format?: "csv" | "json";
    }) => {
      if (format === "csv") {
        // Convert orders to CSV format
        const headers = [
          "Order ID",
          "Date",
          "Customer",
          "Email",
          "Items",
          "Total Amount",
          "Status",
          "Payment Method",
        ];

        const rows = orders.map((order) => [
          order.id,
          new Date(order.created_at).toLocaleDateString(),
          `${order.buyer?.first_name} ${order.buyer?.last_name}`,
          order.buyer?.email || "",
          order.items?.length || 0,
          order.total_amount.toFixed(2),
          order.order_status,
          "Card", // Would come from payment data
        ]);

        const csvContent = [headers, ...rows]
          .map((row) => row.map((field) => `"${field}"`).join(","))
          .join("\n");

        return {
          content: csvContent,
          filename: `orders_export_${
            new Date().toISOString().split("T")[0]
          }.csv`,
          mimeType: "text/csv",
        };
      } else {
        // JSON format
        return {
          content: JSON.stringify(orders, null, 2),
          filename: `orders_export_${
            new Date().toISOString().split("T")[0]
          }.json`,
          mimeType: "application/json",
        };
      }
    },
  });
}
