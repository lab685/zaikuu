// ==================================================================
// ORDERS HOOKS
// ==================================================================

import { ordersClient } from "@/api/orders/client";
import type {
  CreateOrderRequest,
  OrderSearchFilters,
  OrderStatus,
  TimePeriod,
  UpdateOrderStatusRequest,
} from "@/api/orders/interfaces";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      buyerId,
      data,
    }: {
      buyerId: string;
      data: CreateOrderRequest;
    }) => ordersClient.createOrder(buyerId, data),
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
  return useQuery({
    queryKey: ["orders", orderId],
    queryFn: () => ordersClient.getOrderById(orderId),
    enabled: !!orderId,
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

  return useMutation({
    mutationFn: ({
      orderId,
      data,
    }: {
      orderId: string;
      data: UpdateOrderStatusRequest;
    }) => ordersClient.updateOrderStatus(orderId, data),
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

  return useMutation({
    mutationFn: ({ orderId, reason }: { orderId: string; reason?: string }) =>
      ordersClient.cancelOrder(orderId, reason),
    onSuccess: (data) => {
      queryClient.setQueryData(["orders", data.id], data);
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

export function useBuyerOrders(buyerId: string, status?: OrderStatus) {
  return useQuery({
    queryKey: ["orders", "buyer", buyerId, status],
    queryFn: () => ordersClient.getBuyerOrders(buyerId, status),
    enabled: !!buyerId,
  });
}

export function useVendorOrders(sellerId: string, status?: OrderStatus) {
  return useQuery({
    queryKey: ["orders", "vendor", sellerId, status],
    queryFn: () => ordersClient.getVendorOrders(sellerId, status),
    enabled: !!sellerId,
  });
}

export function usePendingOrders(sellerId: string) {
  return useQuery({
    queryKey: ["orders", "vendor", sellerId, "pending"],
    queryFn: () => ordersClient.getPendingOrders(sellerId),
    enabled: !!sellerId,
    refetchInterval: 30000, // Refetch every 30 seconds for real-time updates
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
  return useQuery({
    queryKey: ["dashboard", "vendor", sellerId],
    queryFn: () => ordersClient.getVendorDashboardStats(sellerId),
    enabled: !!sellerId,
    refetchInterval: 60000, // Refetch every minute
  });
}

// Real-time hooks
export function useOrderUpdatesSubscription(
  sellerId: string,
  onUpdate: (payload: any) => void
) {
  return useQuery({
    queryKey: ["orders", "subscription", sellerId],
    queryFn: () => {
      const subscription = ordersClient.subscribeToOrderUpdates(
        sellerId,
        onUpdate
      );
      return subscription;
    },
    enabled: !!sellerId,
    staleTime: Infinity,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
}

export function useOrderStatusSubscription(
  orderId: string,
  onUpdate: (payload: any) => void
) {
  return useQuery({
    queryKey: ["orders", "status-subscription", orderId],
    queryFn: () => {
      const subscription = ordersClient.subscribeToOrderStatus(
        orderId,
        onUpdate
      );
      return subscription;
    },
    enabled: !!orderId,
    staleTime: Infinity,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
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
  dateFrom?: string,
  dateTo?: string
) {
  return useQuery({
    queryKey: ["analytics", "products", sellerId, { dateFrom, dateTo }],
    queryFn: () => {
      const now = new Date();
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const from = dateFrom || monthAgo.toISOString();
      const to = dateTo || now.toISOString();
      return ordersClient.getProductAnalytics(sellerId, from, to);
    },
    enabled: !!sellerId,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function usePerformanceMetrics(
  sellerId: string,
  dateFrom?: string,
  dateTo?: string
) {
  return useQuery({
    queryKey: ["analytics", "performance", sellerId, { dateFrom, dateTo }],
    queryFn: () => {
      const now = new Date();
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const from = dateFrom || monthAgo.toISOString();
      const to = dateTo || now.toISOString();
      return ordersClient.getPerformanceMetrics(sellerId, from, to);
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
