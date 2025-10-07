import { OrderStatus } from "@/models";
import { OrderWithDetails } from "@/models/ordersModels";

/**
 * Get the color for an order status
 */
export const getStatusColor = (status: OrderStatus): string => {
  switch (status) {
    case OrderStatus.INITIATED:
      return "#6B7280";
    case OrderStatus.CONFIRMED:
      return "#3B82F6";
    case OrderStatus.PREPARING:
      return "#F59E0B";
    case OrderStatus.OUT_FOR_DELIVERY:
      return "#8B5CF6";
    case OrderStatus.DELIVERED:
      return "#10B981";
    case OrderStatus.CANCELLED:
      return "#EF4444";
    case OrderStatus.REJECTED:
      return "#EF4444";
    default:
      return "#6B7280";
  }
};

/**
 * Get the display text for an order status
 */
export const getStatusText = (status: OrderStatus): string => {
  switch (status) {
    case OrderStatus.INITIATED:
      return "Order Placed";
    case OrderStatus.CONFIRMED:
      return "Confirmed";
    case OrderStatus.PREPARING:
      return "Being Prepared";
    case OrderStatus.OUT_FOR_DELIVERY:
      return "Out for Delivery";
    case OrderStatus.DELIVERED:
      return "Delivered";
    case OrderStatus.CANCELLED:
      return "Cancelled";
    case OrderStatus.REJECTED:
      return "Rejected";
    default:
      return status.toString();
  }
};

/**
 * Filter orders into active and history categories
 */
export const filterOrders = (orders: OrderWithDetails[]) => {
  const activeOrders = orders.filter((order) =>
    [
      OrderStatus.INITIATED,
      OrderStatus.CONFIRMED,
      OrderStatus.PREPARING,
      OrderStatus.OUT_FOR_DELIVERY,
    ].includes(order.order_status)
  );

  const historyOrders = orders.filter((order) =>
    [
      OrderStatus.DELIVERED,
      OrderStatus.CANCELLED,
      OrderStatus.REJECTED,
    ].includes(order.order_status)
  );

  return { activeOrders, historyOrders };
};

/**
 * Format time for display
 */
export const formatTime = (dateString: string): string => {
  return new Date(dateString).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

/**
 * Get shortened order ID for display
 */
export const getShortOrderId = (orderId: string): string => {
  return orderId.slice(-8);
};
