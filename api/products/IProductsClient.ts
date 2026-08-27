import { ProductCategoryEnum } from "@/models/enums";
import {
  CreateProductRequest,
  Product,
  ProductCategory,
  ProductSearchFilters,
  ProductStats,
  ProductWithStore,
  TrendingProduct,
  UpdateProductRequest,
} from "@/models/productsModels";

export interface IProductsClient {
  getProducts: (filters?: ProductSearchFilters) => Promise<ProductWithStore[]>;
  getProductById: (
    productId: string,
    userId?: string
  ) => Promise<ProductWithStore>;
  createProduct: (
    storeId: string,
    request: CreateProductRequest
  ) => Promise<Product>;
  updateProduct: (
    productId: string,
    request: UpdateProductRequest
  ) => Promise<Product>;
  deleteProduct: (productId: string) => Promise<void>;
  getProductsByStore: (storeId: string) => Promise<Product[]>;
  uploadProductImages: (productId: string, files: File[]) => Promise<string[]>;
  deleteProductImage: (productId: string, imageUrl: string) => Promise<void>;
  getCategories: () => Promise<ProductCategory[]>;
  getTrendingProducts: (limit?: number) => Promise<TrendingProduct[]>;
  getPromotedProducts: (limit?: number) => Promise<ProductWithStore[]>;
  toggleAvailability: (productId: string) => Promise<Product>;
  getProductStats: (productId: string) => Promise<ProductStats>;
  searchProducts: (
    query: string,
    filters?: Omit<ProductSearchFilters, "query">
  ) => Promise<ProductWithStore[]>;
  bulkUpdateAvailability: (
    productIds: string[],
    isAvailable: boolean
  ) => Promise<void>;
  bulkDeleteProducts: (productIds: string[]) => Promise<void>;
  bulkUpdatePromotion: (
    productIds: string[],
    isPromoted: boolean
  ) => Promise<void>;
  bulkUpdateCategory: (
    productIds: string[],
    category: ProductCategoryEnum
  ) => Promise<void>;
}
