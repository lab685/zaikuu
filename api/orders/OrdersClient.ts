// ==================================================================
// ORDERS API CLIENT
// ==================================================================

import { supabase } from "@/utils/supabase";
import type {
  CreateOrderRequest,
  DailySales,
  DashboardStats,
  DayStats,
  EarningsBreakdown,
  ExportableReport,
  HourlyStats,
  MonthlySales,
  OrderSearchFilters,
  OrderStats,
  OrderWithDetails,
  PerformanceMetrics,
  ProductAnalytics,
  ReportSummary,
  SalesAnalytics,
  TimePeriod,
  UpdateOrderStatusRequest,
  VendorAnalytics,
  WeeklySales,
} from "@/models/ordersModels";
import { OrderStatus, ProductCategoryEnum } from "@/models/enums";
import { getProductCategoryLabel } from "@/utils/commonUtils";

export class OrdersClient {
  /**
   * Create new order
   */
  async createOrder(
    buyerId: string,
    request: CreateOrderRequest
  ): Promise<OrderWithDetails> {
    // Atomic server-side order creation: prices are computed from the
    // products table inside the RPC (client-sent totals are never trusted)
    const { data: order, error } = await supabase.rpc("create_order_atomic", {
      p_buyer_id: buyerId,
      p_store_id: request.store_id,
      p_delivery_address_id: request.delivery_address_id,
      p_custom_instructions: request.custom_instructions ?? null,
      p_items: request.items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
      })),
    });

    if (error) {
      throw new Error(error.message);
    }

    const orderId = (order as { id: string }).id;

    if (!orderId) {
      throw new Error("Order creation failed");
    }

    // Return order with details
    return this.getOrderById(orderId);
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
    //TODO: Explicity check like this for enum values if we are rendering based on them in project.
    if (filters?.status !== undefined && filters?.status !== null) {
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

    // Apply pagination (default cap keeps queries bounded)
    const limit = filters?.limit ?? 50;
    const offset = filters?.offset ?? 0;
    query = query.range(offset, offset + limit - 1);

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

    if (request.status === OrderStatus.DELIVERED) {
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
      status: OrderStatus.CANCELLED,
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
      status: OrderStatus.INITIATED,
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
      (o) => o.order_status === OrderStatus.DELIVERED
    ).length;
    const cancelledOrders = orders.filter((o) =>
      ["cancelled", "rejected"].includes(o.order_status)
    ).length;

    const totalRevenue = orders
      .filter((o) => o.order_status === OrderStatus.DELIVERED)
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
    const [statsResult, recentOrders] = await Promise.all([
      supabase.rpc("get_vendor_dashboard_stats", { p_seller_id: sellerId }),
      this.getOrders({
        seller_id: sellerId,
        sort_by: "created_at",
        sort_order: "desc",
        limit: 10,
      }),
    ]);

    if (statsResult.error) {
      throw new Error(statsResult.error.message);
    }

    const periods = statsResult.data as unknown as {
      today: OrderStats;
      week: OrderStats;
      month: OrderStats;
    };

    return {
      today: periods.today,
      week: periods.week,
      month: periods.month,
      recent_orders: recentOrders,
    };
  }

  /**
   * Subscribe to real-time order updates
   */
  subscribeToOrderUpdates(
    sellerId: string,
    callback: (payload: any) => void
  ): () => void {
    const channel = supabase
      .channel(`order-updates-${sellerId}`)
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

    return () => {
      supabase.removeChannel(channel);
    };
  }

  /**
   * Subscribe to order status changes
   */
  subscribeToOrderStatus(
    orderId: string,
    callback: (payload: any) => void
  ): () => void {
    const channel = supabase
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

    return () => {
      supabase.removeChannel(channel);
    };
  }

  /**
   * Get comprehensive vendor analytics
   */
  async getVendorAnalytics(
    sellerId: string,
    period: TimePeriod = "month",
    customDateFrom?: string,
    customDateTo?: string
  ): Promise<VendorAnalytics> {
    const dateRange = this.getDateRangeForPeriod(
      period,
      customDateFrom,
      customDateTo
    );

    const [earnings, sales, products, performance] = await Promise.all([
      this.getEarningsBreakdown(sellerId, period, dateRange.from, dateRange.to),
      this.getSalesAnalytics(sellerId, period, dateRange.from, dateRange.to),
      this.getProductAnalytics(sellerId, dateRange.from, dateRange.to),
      this.getPerformanceMetrics(sellerId, dateRange.from, dateRange.to),
    ]);

    return {
      earnings,
      sales,
      products,
      performance,
    };
  }

  /**
   * Get earnings breakdown with transparent commission calculation
   */
  async getEarningsBreakdown(
    sellerId: string,
    period: TimePeriod,
    dateFrom: string,
    dateTo: string
  ): Promise<EarningsBreakdown> {
    const { data: orders, error } = await supabase
      .from("orders")
      .select("total_amount, order_status, created_at")
      .eq("seller_id", sellerId)
      .eq("order_status", OrderStatus.DELIVERED)
      .gte("created_at", dateFrom)
      .lte("created_at", dateTo);

    if (error) throw new Error(error.message);

    const totalOrders = orders?.length || 0;
    const grossRevenue =
      orders?.reduce((sum, order) => sum + Number(order.total_amount), 0) || 0;
    const commissionRate = 0.1; // 10% platform fee
    const platformFee = grossRevenue * commissionRate;
    const netEarnings = grossRevenue - platformFee;
    const averageOrderValue = totalOrders > 0 ? grossRevenue / totalOrders : 0;

    return {
      period,
      gross_revenue: grossRevenue,
      platform_fee: platformFee,
      net_earnings: netEarnings,
      commission_rate: commissionRate,
      total_orders: totalOrders,
      average_order_value: averageOrderValue,
    };
  }

  /**
   * Get sales analytics with time-based breakdowns
   */
  async getSalesAnalytics(
    sellerId: string,
    period: TimePeriod,
    dateFrom: string,
    dateTo: string
  ): Promise<SalesAnalytics> {
    const { data: orders, error } = await supabase
      .from("orders")
      .select("total_amount, created_at, order_status")
      .eq("seller_id", sellerId)
      .eq("order_status", OrderStatus.DELIVERED)
      .gte("created_at", dateFrom)
      .lte("created_at", dateTo)
      .order("created_at", { ascending: true });

    if (error) throw new Error(error.message);

    const dailySales = this.groupSalesByDay(orders || []);
    const weeklySales = this.groupSalesByWeek(orders || []);
    const monthlySales = this.groupSalesByMonth(orders || []);
    const peakHours = this.calculatePeakHours(orders || []);
    const peakDays = this.calculatePeakDays(orders || []);

    return {
      period,
      daily_sales: dailySales,
      weekly_sales: weeklySales,
      monthly_sales: monthlySales,
      peak_hours: peakHours,
      peak_days: peakDays,
    };
  }

  /**
   * Get product analytics including best sellers and category performance
   */
  async getProductAnalytics(
    sellerId: string,
    dateFrom: string,
    dateTo: string
  ): Promise<ProductAnalytics> {
    // Get best selling products
    const { data: bestSelling, error: bestSellingError } = await supabase
      .from("order_items")
      .select(
        `
        product_id,
        quantity,
        unit_price,
        products!inner(name, category),
        orders!inner(seller_id, order_status, created_at)
      `
      )
      .eq("orders.seller_id", sellerId)
      .eq("orders.order_status", OrderStatus.DELIVERED)
      .gte("orders.created_at", dateFrom)
      .lte("orders.created_at", dateTo);

    if (bestSellingError) throw new Error(bestSellingError.message);

    // Process best selling products
    const productStats = new Map();
    bestSelling?.forEach((item) => {
      const key = item.product_id;
      if (!productStats.has(key)) {
        productStats.set(key, {
          product_id: item.product_id,
          product_name: (item.products as any)?.name || "Unknown",
          category: getProductCategoryLabel(
            (item.products as any)?.category as ProductCategoryEnum
          ),
          total_orders: 0,
          total_revenue: 0,
          units_sold: 0,
          average_rating: 0,
        });
      }
      const stats = productStats.get(key);
      stats.total_orders += 1;
      stats.total_revenue += Number(item.unit_price) * item.quantity;
      stats.units_sold += item.quantity;
    });

    const bestSellingProducts = Array.from(productStats.values())
      .sort((a, b) => b.total_revenue - a.total_revenue)
      .slice(0, 10);

    // Get category performance
    const categoryStats = new Map();
    bestSelling?.forEach((item) => {
      const category = getProductCategoryLabel(
        (item.products as any)?.category as ProductCategoryEnum
      );
      if (!categoryStats.has(category)) {
        categoryStats.set(category, {
          category,
          total_orders: 0,
          total_revenue: 0,
          average_order_value: 0,
          growth_rate: 0,
        });
      }
      const stats = categoryStats.get(category);
      stats.total_orders += 1;
      stats.total_revenue += Number(item.unit_price) * item.quantity;
    });

    const categoryPerformance = Array.from(categoryStats.values()).map(
      (cat) => ({
        ...cat,
        average_order_value:
          cat.total_orders > 0 ? cat.total_revenue / cat.total_orders : 0,
      })
    );

    // Get low performing products (products with no recent orders)
    const { data: allProducts, error: productsError } = await supabase
      .from("products")
      .select("id, name, category, created_at, stores!inner(user_id)")
      .eq("stores.user_id", sellerId)
      .eq("is_active", true);

    if (productsError) throw new Error(productsError.message);

    const lowPerforming =
      allProducts
        ?.filter((product) => !productStats.has(product.id))
        .map((product) => ({
          product_id: product.id,
          product_name: product.name,
          category: getProductCategoryLabel(
            product.category as ProductCategoryEnum
          ),
          total_orders: 0,
          last_order_date: undefined,
          days_since_last_order: Math.floor(
            (Date.now() - new Date(product.created_at).getTime()) /
              (1000 * 60 * 60 * 24)
          ),
        })) || [];

    return {
      best_selling: bestSellingProducts,
      category_performance: categoryPerformance,
      low_performing: lowPerforming.slice(0, 10),
      trending_products: [], // TODO: Implement trending calculation
    };
  }

  /**
   * Get performance metrics
   */
  async getPerformanceMetrics(
    sellerId: string,
    dateFrom: string,
    dateTo: string
  ): Promise<PerformanceMetrics> {
    const { data: orders, error } = await supabase
      .from("orders")
      .select("id, order_status, created_at, updated_at, buyer_id")
      .eq("seller_id", sellerId)
      .gte("created_at", dateFrom)
      .lte("created_at", dateTo);

    if (error) throw new Error(error.message);

    const totalOrders = orders?.length || 0;
    const completedOrders =
      orders?.filter((o) => o.order_status === OrderStatus.DELIVERED).length ||
      0;
    const completionRate =
      totalOrders > 0 ? (completedOrders / totalOrders) * 100 : 0;

    // Average preparation time: order created -> first OUT_FOR_DELIVERY status row
    const orderIds = (orders || []).map((o) => o.id);
    let avgPrepTime: number | null = null;
    if (orderIds.length > 0) {
      // shortcut: loads one row per qualifying order client-side; move server-side (RPC) if a vendor's period contains many orders
      const { data: history, error: historyError } = await supabase
        .from("order_status_history")
        .select("order_id, status, created_at")
        .eq("status", OrderStatus.OUT_FOR_DELIVERY)
        .in("order_id", orderIds);

      if (historyError) throw new Error(historyError.message);

      const firstOutOfDelivery = new Map<string, string>();
      history?.forEach((row) => {
        const current = firstOutOfDelivery.get(row.order_id);
        if (!current || row.created_at < current) {
          firstOutOfDelivery.set(row.order_id, row.created_at);
        }
      });

      const durations: number[] = [];
      orders?.forEach((o) => {
        const outForDeliveryAt = firstOutOfDelivery.get(o.id);
        if (outForDeliveryAt) {
          durations.push(
            new Date(outForDeliveryAt).getTime() -
              new Date(o.created_at).getTime()
          );
        }
      });

      if (durations.length > 0) {
        const totalMs = durations.reduce((sum, ms) => sum + ms, 0);
        avgPrepTime =
          Math.round((totalMs / durations.length / 60000) * 10) / 10;
      }
    }

    // Customer satisfaction: average of the seller's active review ratings
    const { data: reviews, error: reviewsError } = await supabase
      .from("reviews")
      .select("rating")
      .eq("seller_id", sellerId)
      .eq("is_active", true);

    if (reviewsError) throw new Error(reviewsError.message);

    const customerSatisfaction =
      reviews && reviews.length > 0
        ? Math.round(
            (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) *
              10
          ) / 10
        : null;

    // Repeat customer rate: share of customers with more than one order
    const ordersPerCustomer = new Map<string, number>();
    orders?.forEach((o) => {
      ordersPerCustomer.set(
        o.buyer_id,
        (ordersPerCustomer.get(o.buyer_id) || 0) + 1
      );
    });
    const uniqueCustomers = ordersPerCustomer.size;
    const repeatCustomers = Array.from(ordersPerCustomer.values()).filter(
      (count) => count > 1
    ).length;
    const repeatCustomerRate =
      uniqueCustomers > 0 ? (repeatCustomers / uniqueCustomers) * 100 : 0;

    return {
      completion_rate: completionRate,
      average_preparation_time: avgPrepTime,
      customer_satisfaction: customerSatisfaction,
      repeat_customer_rate: repeatCustomerRate,
    };
  }

  /**
   * Generate exportable report
   */
  async generateExportableReport(
    sellerId: string,
    reportType: "earnings" | "sales" | "products" | "performance",
    period: TimePeriod,
    customDateFrom?: string,
    customDateTo?: string
  ): Promise<ExportableReport> {
    const analytics = await this.getVendorAnalytics(
      sellerId,
      period,
      customDateFrom,
      customDateTo
    );

    let data: any;
    switch (reportType) {
      case "earnings":
        data = analytics.earnings;
        break;
      case "sales":
        data = analytics.sales;
        break;
      case "products":
        data = analytics.products;
        break;
      case "performance":
        data = analytics.performance;
        break;
    }

    const summary: ReportSummary = {
      total_revenue: analytics.earnings.gross_revenue,
      total_orders: analytics.earnings.total_orders,
      average_order_value: analytics.earnings.average_order_value,
      top_product: analytics.products.best_selling[0]?.product_name || "N/A",
      best_day: analytics.sales.daily_sales.reduce(
        (best, day) => (day.revenue > best.revenue ? day : best),
        analytics.sales.daily_sales[0] || { date: "N/A", revenue: 0 }
      ).date,
      growth_rate: 0, // Would need historical comparison
    };

    return {
      report_type: reportType,
      period,
      generated_at: new Date().toISOString(),
      data,
      summary,
    };
  }

  // Helper methods for data processing
  getDateRangeForPeriod(
    period: TimePeriod,
    customFrom?: string,
    customTo?: string
  ) {
    const now = new Date();
    let from: string, to: string;

    if (period === "custom" && customFrom && customTo) {
      return { from: customFrom, to: customTo };
    }

    switch (period) {
      case "today":
        from = now.toISOString().split("T")[0] + "T00:00:00.000Z";
        to = now.toISOString().split("T")[0] + "T23:59:59.999Z";
        break;
      case "week":
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        from = weekAgo.toISOString();
        to = now.toISOString();
        break;
      case "month":
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        from = monthAgo.toISOString();
        to = now.toISOString();
        break;
      case "quarter":
        const quarterAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        from = quarterAgo.toISOString();
        to = now.toISOString();
        break;
      case "year":
        const yearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        from = yearAgo.toISOString();
        to = now.toISOString();
        break;
      default:
        from = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
        to = now.toISOString();
    }

    return { from, to };
  }

  groupSalesByDay(orders: any[]): DailySales[] {
    const dailyMap = new Map();

    orders.forEach((order) => {
      const date = order.created_at.split("T")[0];
      if (!dailyMap.has(date)) {
        dailyMap.set(date, { date, orders: 0, revenue: 0 });
      }
      const day = dailyMap.get(date);
      day.orders += 1;
      day.revenue += Number(order.total_amount);
    });

    return Array.from(dailyMap.values()).sort((a, b) =>
      a.date.localeCompare(b.date)
    );
  }

  groupSalesByWeek(orders: any[]): WeeklySales[] {
    // Simplified weekly grouping
    const weeklyMap = new Map();

    orders.forEach((order) => {
      const date = new Date(order.created_at);
      const weekStart = new Date(
        date.getTime() - date.getDay() * 24 * 60 * 60 * 1000
      );
      const weekEnd = new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000);
      const weekKey = weekStart.toISOString().split("T")[0];

      if (!weeklyMap.has(weekKey)) {
        weeklyMap.set(weekKey, {
          week_start: weekStart.toISOString().split("T")[0],
          week_end: weekEnd.toISOString().split("T")[0],
          orders: 0,
          revenue: 0,
        });
      }
      const week = weeklyMap.get(weekKey);
      week.orders += 1;
      week.revenue += Number(order.total_amount);
    });

    return Array.from(weeklyMap.values());
  }

  groupSalesByMonth(orders: any[]): MonthlySales[] {
    const monthlyMap = new Map();

    orders.forEach((order) => {
      const date = new Date(order.created_at);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

      if (!monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, {
          month: monthKey,
          year: date.getFullYear(),
          orders: 0,
          revenue: 0,
        });
      }
      const month = monthlyMap.get(monthKey);
      month.orders += 1;
      month.revenue += Number(order.total_amount);
    });

    return Array.from(monthlyMap.values());
  }

  calculatePeakHours(orders: any[]): HourlyStats[] {
    const hourlyMap = new Map();

    for (let hour = 0; hour < 24; hour++) {
      hourlyMap.set(hour, { hour, orders: 0, revenue: 0 });
    }

    orders.forEach((order) => {
      const hour = new Date(order.created_at).getHours();
      const stats = hourlyMap.get(hour);
      stats.orders += 1;
      stats.revenue += Number(order.total_amount);
    });

    return Array.from(hourlyMap.values());
  }

  calculatePeakDays(orders: any[]): DayStats[] {
    const dayNames = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    const dailyMap = new Map();

    for (let day = 0; day < 7; day++) {
      dailyMap.set(day, {
        day_of_week: day,
        day_name: dayNames[day],
        orders: 0,
        revenue: 0,
      });
    }

    orders.forEach((order) => {
      const dayOfWeek = new Date(order.created_at).getDay();
      const stats = dailyMap.get(dayOfWeek);
      stats.orders += 1;
      stats.revenue += Number(order.total_amount);
    });

    return Array.from(dailyMap.values());
  }
}

export const ordersClient = new OrdersClient();
