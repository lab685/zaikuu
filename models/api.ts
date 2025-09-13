// ==================================================================
// API & UTILITY TYPES
// ==================================================================

// Generic API Responses
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

// Search & Filtering
export interface SearchFilters {
  category?: string; // Can be StoreCategory or ProductCategory
  price_min?: number;
  price_max?: number;
  rating_min?: number;
  is_open?: boolean;
  has_deals?: boolean;
  distance_max?: number;
  sort_by?: "rating" | "distance" | "price" | "popularity";
  sort_order?: "asc" | "desc";
}

// File Upload Types
export interface FileUploadResponse {
  url: string;
  path: string;
  bucket: string;
}

export interface ImageUploadRequest {
  file: File;
  bucket: "user-profiles" | "store-images" | "product-images" | "review-images";
  folder?: string;
  optimize?: boolean;
}

// Error Types
export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ApiError {
  message: string;
  code: string;
  details?: any;
  validation_errors?: ValidationError[];
}
