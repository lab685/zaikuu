// ==================================================================
// ORDERS API CLIENT
// ==================================================================

import { supabase } from "@/utils/supabase";
import type {
  CreateOrderRequest,
  DashboardStats,
  OrderSearchFilters,
  OrderStats,
  OrderStatus,
  OrderWithDetails,
  UpdateOrderStatusRequest,
} from "./interfaces";

export class OrdersClient {
  /**
   * Create new order
   */
  async createOrder(
    buyerId: string,
    request: CreateOrderRequest
  ): Promise<OrderWithDetails> {
    // Get store and seller info
    const { data: store, error: storeError } = await supabase
      .from("stores")
      .select("user_id, name")
      .eq("id", request.store_id)
      .single();

    if (storeError || !store) {
      throw new Error("Store not found");
    }

    // Calculate order totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of request.items) {
      const { data: product, error: productError } = await supabase
        .from("products")
        .select("price, discounted_price, name")
        .eq("id", item.product_id)
        .single();

      if (productError || !product) {
        throw new Error(`Product ${item.product_id} not found`);
      }

      const unitPrice = product.discounted_price || product.price;
      const itemTotal = unitPrice * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: unitPrice,
      });
    }

    const deliveryFee = 20; // Fixed delivery fee
    const taxAmount = subtotal * 0.05; // 5% tax
    const totalAmount = subtotal + deliveryFee + taxAmount;

    // Create order
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        buyer_id: buyerId,
        seller_id: store.user_id,
        store_id: request.store_id,
        delivery_address_id: request.delivery_address_id,
        subtotal,
        delivery_fee: deliveryFee,
        tax_amount: taxAmount,
        total_amount: totalAmount,
        custom_instructions: request.custom_instructions,
        order_status: "initiated",
      })
      .select()
      .single();

    if (orderError) {
      throw new Error(orderError.message);
    }

    // Create order items
    const { error: itemsError } = await supabase.from("order_items").insert(
      orderItems.map((item) => ({
        order_id: order.id,
        ...item,
      }))
    );

    if (itemsError) {
      throw new Error(itemsError.message);
    }

    // Create initial status history
    await supabase.from("order_status_history").insert({
      order_id: order.id,
      status: "initiated",
      notes: "Order placed successfully",
    });

    // Return order with details
    return this.getOrderById(order.id);
  }

  /**
   * Get order by ID with full details
   */
  async getOrderById(orderId: string): Promise<OrderWithDetails> {
    const { data, error } = await supabase
      .from("orders")
      .select(
        `
        *,
        buyer:users!orders_buyer_id_fkey(id, first_name, last_name, email, phone_no),
        seller:users!orders_seller_id_fkey(id, first_name, last_name, email, phone_no),
        store:stores!orders_store_id_fkey(id, name, address),
        delivery_address:delivery_addresses!orders_delivery_address_id_fkey(*),
        items:order_items(
          *,
          product:products(id, name, description, product_images, category)
        ),
        status_history:order_status_history(*)
      `
      )
      .eq("id", orderId)
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Get orders with filters
   */
  async getOrders(filters?: OrderSearchFilters): Promise<OrderWithDetails[]> {
    let query = supabase.from("orders").select(`
        *,
        buyer:users!orders_buyer_id_fkey(id, first_name, last_name),
        seller:users!orders_seller_id_fkey(id, first_name, last_name),
        store:stores!orders_store_id_fkey(id, name),
        items:order_items(
          *,
          product:products(id, name, product_images)
        )
      `);

    // Apply filters
    if (filters?.status) {
      query = query.eq("order_status", filters.status);
    }

    if (filters?.store_id) {
      query = query.eq("store_id", filters.store_id);
    }

    if (filters?.buyer_id) {
      query = query.eq("buyer_id", filters.buyer_id);
    }

    if (filters?.seller_id) {
      query = query.eq("seller_id", filters.seller_id);
    }

    if (filters?.date_from) {
      query = query.gte("created_at", filters.date_from);
    }

    if (filters?.date_to) {
      query = query.lte("created_at", filters.date_to);
    }

    if (filters?.min_amount) {
      query = query.gte("total_amount", filters.min_amount);
    }

    if (filters?.max_amount) {
      query = query.lte("total_amount", filters.max_amount);
    }

    // Apply sorting
    const sortBy = filters?.sort_by || "created_at";
    const ascending = filters?.sort_order === "asc";
    query = query.order(sortBy, { ascending });

    const { data, error } = await query;

    if (error) {
      throw new Error(error.message);
    }

    return data || [];
  }

  /**
   * Update order status (vendor only)
   */
  async updateOrderStatus(
    orderId: string,
    request: UpdateOrderStatusRequest
  ): Promise<OrderWithDetails> {
    // Update order
    const updateData: any = {
      order_status: request.status,
    };

    if (request.rejection_reason) {
      updateData.rejection_reason = request.rejection_reason;
    }

    if (request.estimated_delivery_time) {
      updateData.estimated_delivery_time = request.estimated_delivery_time;
    }

    if (request.status === "delivered") {
      updateData.actual_delivery_time = new Date().toISOString();
    }

    const { error: updateError } = await supabase
      .from("orders")
      .update(updateData)
      .eq("id", orderId);

    if (updateError) {
      throw new Error(updateError.message);
    }

    // Add status history
    await supabase.from("order_status_history").insert({
      order_id: orderId,
      status: request.status,
      notes: request.notes,
    });

    // Return updated order
    return this.getOrderById(orderId);
  }

  /**
   * Cancel order (buyer only)
   */
  async cancelOrder(
    orderId: string,
    reason?: string
  ): Promise<OrderWithDetails> {
    return this.updateOrderStatus(orderId, {
      status: "cancelled",
      notes: reason || "Order cancelled by customer",
    });
  }

  /**
   * Get orders for buyer
   */
  async getBuyerOrders(
    buyerId: string,
    status?: OrderStatus
  ): Promise<OrderWithDetails[]> {
    return this.getOrders({
      buyer_id: buyerId,
      status,
      sort_by: "created_at",
      sort_order: "desc",
    });
  }

  /**
   * Get orders for vendor
   */
  async getVendorOrders(
    sellerId: string,
    status?: OrderStatus
  ): Promise<OrderWithDetails[]> {
    return this.getOrders({
      seller_id: sellerId,
      status,
      sort_by: "created_at",
      sort_order: "desc",
    });
  }

  /**
   * Get pending orders for vendor (real-time dashboard)
   */
  async getPendingOrders(sellerId: string): Promise<OrderWithDetails[]> {
    return this.getOrders({
      seller_id: sellerId,
      status: "initiated",
      sort_by: "created_at",
      sort_order: "asc",
    });
  }

  /**
   * Get order statistics
   */
  async getOrderStats(
    userId: string,
    userType: "buyer" | "seller",
    dateFrom?: string,
    dateTo?: string
  ): Promise<OrderStats> {
    const userField = userType === "buyer" ? "buyer_id" : "seller_id";

    let query = supabase
      .from("orders")
      .select("order_status, total_amount")
      .eq(userField, userId);

    if (dateFrom) {
      query = query.gte("created_at", dateFrom);
    }

    if (dateTo) {
      query = query.lte("created_at", dateTo);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(error.message);
    }

    const orders = data || [];
    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) =>
      ["initiated", "confirmed", "preparing", "out_for_delivery"].includes(
        o.order_status
      )
    ).length;
    const completedOrders = orders.filter(
      (o) => o.order_status === "delivered"
    ).length;
    const cancelledOrders = orders.filter((o) =>
      ["cancelled", "rejected"].includes(o.order_status)
    ).length;

    const totalRevenue = orders
      .filter((o) => o.order_status === "delivered")
      .reduce((sum, order) => sum + Number(order.total_amount), 0);

    const averageOrderValue =
      completedOrders > 0 ? totalRevenue / completedOrders : 0;

    return {
      total_orders: totalOrders,
      pending_orders: pendingOrders,
      completed_orders: completedOrders,
      cancelled_orders: cancelledOrders,
      total_revenue: totalRevenue,
      average_order_value: averageOrderValue,
    };
  }

  /**
   * Get vendor dashboard statistics
   */
  async getVendorDashboardStats(sellerId: string): Promise<DashboardStats> {
    const now = new Date();
    const today = now.toISOString().split("T")[0];
    const weekAgo = new Date(
      now.getTime() - 7 * 24 * 60 * 60 * 1000
    ).toISOString();
    const monthAgo = new Date(
      now.getTime() - 30 * 24 * 60 * 60 * 1000
    ).toISOString();

    // Get stats for different periods
    const [todayStats, weekStats, monthStats, recentOrders] = await Promise.all(
      [
        this.getOrderStats(sellerId, "seller", today),
        this.getOrderStats(sellerId, "seller", weekAgo),
        this.getOrderStats(sellerId, "seller", monthAgo),
        this.getVendorOrders(sellerId).then((orders) => orders.slice(0, 10)),
      ]
    );

    return {
      today: todayStats,
      week: weekStats,
      month: monthStats,
      recent_orders: recentOrders,
    };
  }

  /**
   * Subscribe to real-time order updates
   */
  subscribeToOrderUpdates(sellerId: string, callback: (payload: any) => void) {
    return supabase
      .channel("order-updates")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
          filter: `seller_id=eq.${sellerId}`,
        },
        callback
      )
      .subscribe();
  }

  /**
   * Subscribe to order status changes
   */
  subscribeToOrderStatus(orderId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`order-${orderId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "order_status_history",
          filter: `order_id=eq.${orderId}`,
        },
        callback
      )
      .subscribe();
  }
}

export const ordersClient = new OrdersClient();
