// ==================================================================
// PRODUCTS API CLIENT
// ==================================================================

import { supabase } from "@/utils/supabase";
import type {
  CreateProductRequest,
  Product,
  ProductCategory,
  ProductSearchFilters,
  ProductStats,
  ProductWithStore,
  TrendingProduct,
  UpdateProductRequest,
} from "@/models/productsModels";
import { ProductCategoryEnum } from "@/models/enums";

export class ProductsClient {
  /**
   * Get all products with optional filters
   */
  async getProducts(
    filters?: ProductSearchFilters
  ): Promise<ProductWithStore[]> {
    let query = supabase
      .from("products")
      .select(
        `
      id,
      store_id,
      name,
      description,
      category,
      product_images,
      price,
      discount_percentage,
      discounted_price,
      trending_score,
      average_rating,
      total_reviews,
      is_promoted,
      is_available,
      is_active,
      created_at,
      updated_at,
      store:stores!products_store_id_fkey(
        id,
        name,
        average_rating,
        is_verified,
        address
      )
    `
      )
      .eq("is_active", true);

    // Apply filters
    if (filters?.query) {
      query = query.or(
        `name.ilike.%${filters.query}%,description.ilike.%${filters.query}%`
      );
    }

    if (filters?.category !== undefined && filters.category !== null) {
      query = query.eq("category", filters.category);
    }

    if (filters?.store_id) {
      query = query.eq("store_id", filters.store_id);
    }

    if (filters?.min_price) {
      query = query.gte("discounted_price", filters.min_price);
    }

    if (filters?.max_price) {
      query = query.lte("discounted_price", filters.max_price);
    }

    if (filters?.is_available !== undefined) {
      query = query.eq("is_available", filters.is_available);
    }

    if (filters?.is_promoted !== undefined) {
      query = query.eq("is_promoted", filters.is_promoted);
    }

    // Apply sorting
    if (filters?.sort_by) {
      const ascending = filters.sort_order === "asc";
      switch (filters.sort_by) {
        case "price":
          query = query.order("discounted_price", { ascending });
          break;
        case "name":
          query = query.order("name", { ascending });
          break;
        case "newest":
          query = query.order("created_at", { ascending });
          break;
        case "trending":
          query = query.order("trending_score", { ascending: false });
          break;
        default:
          query = query.order("created_at", { ascending: false });
      }
    } else {
      query = query.order("created_at", { ascending: false });
    }

    // Apply pagination (default cap keeps queries bounded)
    const limit = filters?.limit ?? 100;
    const offset = filters?.offset ?? 0;
    query = query.range(offset, offset + limit - 1);

    const { data, error } = await query;

    if (error) {
      throw new Error(error.message);
    }

    // Supabase infers the aliased embed as an array without generated DB types
    return (data || []) as unknown as ProductWithStore[];
  }

  /**
   * Get product by ID with store details
   */
  async getProductById(
    productId: string,
    userId?: string
  ): Promise<ProductWithStore> {
    const { data, error } = await supabase
      .from("products")
      .select(
        `
        id,
        store_id,
        name,
        description,
        category,
        product_images,
        price,
        discount_percentage,
        discounted_price,
        trending_score,
        average_rating,
        total_reviews,
        is_promoted,
        is_available,
        is_active,
        ingredients,
        allergens,
        customizations,
        nutritional_info,
        preparation_time,
        created_at,
        updated_at,
        store:stores!products_store_id_fkey(
          id,
          name,
          average_rating,
          is_verified,
          address
        )
      `
      )
      .eq("id", productId)
      .eq("is_active", true)
      .single();

    if (error) {
      throw new Error(error.message);
    }

    // Check if favorited by current user
    let is_favorited = false;
    if (userId) {
      // maybeSingle() avoids a PGRST116/406 when no row exists
      const { data: favorite } = await supabase
        .from("user_favorites")
        .select("id")
        .eq("user_id", userId)
        .eq("product_id", productId)
        .maybeSingle();

      is_favorited = !!favorite;
    }

    return {
      ...(data as unknown as ProductWithStore),
      is_favorited,
    };
  }

  /**
   * Create new product (vendor only)
   */
  async createProduct(
    storeId: string,
    request: CreateProductRequest
  ): Promise<Product> {
    console.log("creatign product with request: ", request, storeId);
    const { data, error } = await supabase
      .from("products")
      .insert({
        store_id: storeId,
        ...request,
      })
      .select()
      .single();

    if (error) {
      console.log("Error while creatin product: ", error);
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Update product (vendor only)
   */
  async updateProduct(
    productId: string,
    request: UpdateProductRequest
  ): Promise<Product> {
    const { data, error } = await supabase
      .from("products")
      .update(request)
      .eq("id", productId)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Delete product (vendor only)
   */
  async deleteProduct(productId: string): Promise<void> {
    const { error } = await supabase
      .from("products")
      .update({ is_active: false })
      .eq("id", productId);

    if (error) {
      throw new Error(error.message);
    }
  }

  /**
   * Get products by store ID
   */
  async getProductsByStore(storeId: string): Promise<Product[]> {
    const { data, error } = await supabase
      .from("products")
      .select(
        `
        id,
        store_id,
        name,
        description,
        category,
        product_images,
        price,
        discount_percentage,
        discounted_price,
        trending_score,
        average_rating,
        total_reviews,
        is_promoted,
        is_available,
        is_active,
        ingredients,
        allergens,
        customizations,
        nutritional_info,
        preparation_time,
        created_at,
        updated_at
      `
      )
      .eq("store_id", storeId)
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return (data || []) as unknown as Product[];
  }

  /**
   * Upload product images
   */
  async uploadProductImages(
    productId: string,
    files: File[]
  ): Promise<string[]> {
    const uploadPromises = files.map(async (file, index) => {
      const fileExt = file.type?.split("/")[1] || "jpg";
      const fileName = `${productId}/image_${Date.now()}_${index}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(fileName, file);

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { data } = supabase.storage
        .from("product-images")
        .getPublicUrl(fileName);

      return data.publicUrl;
    });

    const imageUrls = await Promise.all(uploadPromises);

    // Update product with new images
    const { data: product } = await supabase
      .from("products")
      .select("product_images")
      .eq("id", productId)
      .single();

    const updatedImages = [...(product?.product_images || []), ...imageUrls];

    await supabase
      .from("products")
      .update({ product_images: updatedImages })
      .eq("id", productId);

    return imageUrls;
  }

  /**
   * Delete product image
   */
  async deleteProductImage(productId: string, imageUrl: string): Promise<void> {
    // Remove from product_images array
    const { data: product } = await supabase
      .from("products")
      .select("product_images")
      .eq("id", productId)
      .single();

    if (product) {
      const updatedImages = product.product_images.filter(
        (img: string) => img !== imageUrl
      );

      await supabase
        .from("products")
        .update({ product_images: updatedImages })
        .eq("id", productId);
    }

    // Delete from storage
    const fileName = imageUrl.split("/").pop();
    if (fileName) {
      await supabase.storage
        .from("product-images")
        .remove([`${productId}/${fileName}`]);
    }
  }

  /**
   * Get product categories with counts
   */
  async getCategories(): Promise<ProductCategory[]> {
    const { data, error } = await supabase
      .from("products")
      .select("category")
      .eq("is_active", true)
      .eq("is_available", true);

    if (error) {
      throw new Error(error.message);
    }

    // Count products by category
    const categoryMap = new Map<string, number>();
    data?.forEach((product) => {
      const count = categoryMap.get(product.category) || 0;
      categoryMap.set(product.category, count + 1);
    });

    return Array.from(categoryMap.entries()).map(([name, count]) => ({
      id: name.toLowerCase().replace(/\s+/g, "-"),
      name,
      product_count: count,
    }));
  }

  /**
   * Get trending products
   */
  async getTrendingProducts(limit: number = 10): Promise<TrendingProduct[]> {
    const { data, error } = await supabase
      .from("products")
      .select(
        `
        *,
        store:stores!products_store_id_fkey(name)
      `
      )
      .eq("is_active", true)
      .eq("is_available", true)
      .order("trending_score", { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(error.message);
    }

    // Mock additional trending data
    return (data || []).map((product) => ({
      ...product,
      store_name: product.store?.name || "",
      order_count: Math.floor(Math.random() * 100) + 10,
      revenue: Math.floor(Math.random() * 10000) + 1000,
    }));
  }

  /**
   * Get promoted products
   */
  async getPromotedProducts(limit: number = 5): Promise<ProductWithStore[]> {
    return this.getProducts({
      is_promoted: true,
      is_available: true,
      sort_by: "newest",
    });
  }

  /**
   * Toggle product availability
   */
  async toggleAvailability(productId: string): Promise<Product> {
    // Get current availability
    const { data: product } = await supabase
      .from("products")
      .select("is_available")
      .eq("id", productId)
      .single();

    if (!product) {
      throw new Error("Product not found");
    }

    // Toggle availability
    const { data, error } = await supabase
      .from("products")
      .update({ is_available: !product.is_available })
      .eq("id", productId)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Get product statistics (vendor only)
   */
  async getProductStats(productId: string): Promise<ProductStats> {
    // Get delivered-order stats for this product (filtered server-side)
    const { data: orderItems, error } = await supabase
      .from("order_items")
      .select(
        `
        quantity,
        unit_price,
        order:orders!order_items_order_id_fkey!inner(order_status)
      `
      )
      .eq("product_id", productId)
      .eq("order.order_status", "delivered");

    if (error) {
      throw new Error(error.message);
    }

    const deliveredItems = orderItems || [];

    const totalOrders = deliveredItems.length;
    const totalRevenue = deliveredItems.reduce(
      (sum, item) => sum + item.quantity * Number(item.unit_price),
      0
    );

    // Get review stats (mock for now)
    const averageRating = Math.random() * 2 + 3; // 3-5 rating
    const totalReviews = Math.floor(Math.random() * totalOrders);
    const viewsCount = Math.floor(Math.random() * 1000) + totalOrders * 5;

    return {
      total_orders: totalOrders,
      total_revenue: totalRevenue,
      average_rating: averageRating,
      total_reviews: totalReviews,
      views_count: viewsCount,
    };
  }

  /**
   * Search products with advanced filters
   */
  async searchProducts(
    query: string,
    filters?: Omit<ProductSearchFilters, "query">
  ): Promise<ProductWithStore[]> {
    return this.getProducts({
      query,
      ...filters,
    });
  }

  /**
   * Bulk update product availability
   */
  async bulkUpdateAvailability(
    productIds: string[],
    isAvailable: boolean
  ): Promise<void> {
    const { error } = await supabase
      .from("products")
      .update({ is_available: isAvailable })
      .in("id", productIds);

    if (error) {
      throw new Error(error.message);
    }
  }

  /**
   * Bulk delete products (soft delete)
   */
  async bulkDeleteProducts(productIds: string[]): Promise<void> {
    const { error } = await supabase
      .from("products")
      .update({ is_active: false })
      .in("id", productIds);

    if (error) {
      throw new Error(error.message);
    }
  }

  /**
   * Bulk update product promotion status
   */
  async bulkUpdatePromotion(
    productIds: string[],
    isPromoted: boolean
  ): Promise<void> {
    const { error } = await supabase
      .from("products")
      .update({ is_promoted: isPromoted })
      .in("id", productIds);

    if (error) {
      throw new Error(error.message);
    }
  }

  /**
   * Update product category for multiple products
   */
  async bulkUpdateCategory(
    productIds: string[],
    category: ProductCategoryEnum
  ): Promise<void> {
    const { error } = await supabase
      .from("products")
      .update({ category })
      .in("id", productIds);

    if (error) {
      throw new Error(error.message);
    }
  }
}

export const productsClient = new ProductsClient();
