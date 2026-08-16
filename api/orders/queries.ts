// api/orders/queries.ts
// Order related database operations

import { supabase } from "@/utils/supabase";
import { TABLES } from "../../constants/constants";
import { Order, OrderStatusHistory, OrderItem } from "@/models/database";
import {
  CreateOrderRequest,
  UpdateOrderRequest,
  AddOrderStatusRequest,
  BulkCreateOrderItemsRequest,
} from "@/models/request";

export const orderQueries = {
  // Get order by ID
  async getOrder(orderId: string): Promise<Order | null> {
    const { data, error } = await supabase
      .from(TABLES.ORDERS)
      .select(
        `
        *,
        buyer:profiles!orders_buyer_id_fkey(*),
        seller:profiles!orders_seller_id_fkey(*),
        store:stores(*),
        delivery_address:delivery_addresses(*),
        order_items:order_items(*,
          product:products(*)
        ),
        status_history:order_status_history(*)
      `
      )
      .eq("id", orderId)
      .single();

    if (error) throw error;
    return data;
  },

  // Get orders by user (buyer or seller)
  async getOrdersByUser(
    userId: string,
    userType: "buyer" | "seller"
  ): Promise<Order[]> {
    const column = userType === "buyer" ? "buyer_id" : "seller_id";

    const { data, error } = await supabase
      .from(TABLES.ORDERS)
      .select(
        `
        *,
        store:stores(name, store_images),
        order_items:order_items(quantity)
      `
      )
      .eq(column, userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Create order
  async createOrder(
    buyerId: string,
    order: CreateOrderRequest
  ): Promise<Order> {
    const { data, error } = await supabase
      .from(TABLES.ORDERS)
      .insert({
        ...order,
        buyer_id: buyerId,
        order_status: 0, // INITIATED
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Update order
  async updateOrder(
    orderId: string,
    updates: UpdateOrderRequest
  ): Promise<Order> {
    const { data, error } = await supabase
      .from(TABLES.ORDERS)
      .update(updates)
      .eq("id", orderId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Add order status
  async addOrderStatus(
    statusRequest: AddOrderStatusRequest
  ): Promise<OrderStatusHistory> {
    // First update the order status
    await supabase
      .from(TABLES.ORDERS)
      .update({ order_status: statusRequest.status })
      .eq("id", statusRequest.order_id);

    // Then add to status history
    const { data, error } = await supabase
      .from(TABLES.ORDER_STATUS_HISTORY)
      .insert({
        order_id: statusRequest.order_id,
        status: statusRequest.status,
        notes: statusRequest.notes,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Create order items
  async createOrderItems(
    itemsRequest: BulkCreateOrderItemsRequest
  ): Promise<OrderItem[]> {
    const { data, error } = await supabase
      .from(TABLES.ORDER_ITEMS)
      .insert(
        itemsRequest.items.map((item) => ({
          ...item,
          order_id: itemsRequest.order_id,
          item_total: item.quantity * item.unit_price,
        }))
      )
      .select();

    if (error) throw error;
    return data || [];
  },

  // Get order items
  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    const { data, error } = await supabase
      .from(TABLES.ORDER_ITEMS)
      .select(
        `
        *,
        product:products(*)
      `
      )
      .eq("order_id", orderId);

    if (error) throw error;
    return data || [];
  },

  // Get order status history
  async getOrderStatusHistory(orderId: string): Promise<OrderStatusHistory[]> {
    const { data, error } = await supabase
      .from(TABLES.ORDER_STATUS_HISTORY)
      .select("*")
      .eq("order_id", orderId)
      .order("created_at", { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Cancel order
  async cancelOrder(orderId: string, reason?: string): Promise<Order> {
    const { data, error } = await supabase
      .from(TABLES.ORDERS)
      .update({
        order_status: 5, // CANCELLED
        rejection_reason: reason,
      })
      .eq("id", orderId)
      .select()
      .single();

    if (error) throw error;

    // Add to status history
    await this.addOrderStatus({
      order_id: orderId,
      status: 5,
      notes: reason || "Order cancelled by user",
    });

    return data;
  },

  // Get pending orders for vendor
  async getPendingOrdersForVendor(vendorId: string): Promise<Order[]> {
    const { data, error } = await supabase
      .from(TABLES.ORDERS)
      .select(
        `
        *,
        buyer:profiles!orders_buyer_id_fkey(*),
        order_items:order_items(*,
          product:products(*)
        )
      `
      )
      .eq("seller_id", vendorId)
      .in("order_status", [0, 1]) // INITIATED, CONFIRMED
      .order("created_at", { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Get order analytics
  async getOrderAnalytics(
    userId: string,
    userType: "buyer" | "seller",
    startDate?: string,
    endDate?: string
  ) {
    const column = userType === "buyer" ? "buyer_id" : "seller_id";

    const { data, error } = await supabase
      .from(TABLES.ORDERS)
      .select("id, total_amount, order_status, created_at")
      .eq(column, userId)
      .filter("created_at", "gte", startDate || "1970-01-01")
      .filter("created_at", "lte", endDate || "2099-12-31");

    if (error) throw error;

    const orders = data || [];
    const totalOrders = orders.length;
    const completedOrders = orders.filter((o) => o.order_status === 4).length; // DELIVERED
    const totalRevenue = orders
      .filter((o) => o.order_status === 4)
      .reduce((sum, order) => sum + order.total_amount, 0);
    const averageOrderValue =
      completedOrders > 0 ? totalRevenue / completedOrders : 0;

    return {
      total_orders: totalOrders,
      completed_orders: completedOrders,
      pending_orders: orders.filter((o) =>
        [0, 1, 2, 3].includes(o.order_status)
      ).length,
      cancelled_orders: orders.filter((o) => [5, 6].includes(o.order_status))
        .length,
      total_revenue: totalRevenue,
      average_order_value: averageOrderValue,
    };
  },
};
