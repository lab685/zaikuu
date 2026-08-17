// types/utility.ts
// Utility types, interfaces, and helper types used across the application

import {
  NotificationType,
  OrderStatus,
  ProductCategoryEnum,
  StoreCategory,
  UserType,
} from "./enums";

// UNUSED: Not currently referenced in the project
// Utility types for forms and UI components
export interface SelectOption<T = string | number> {
  value: T;
  label: string;
  disabled?: boolean;
  icon?: string;
}

// UNUSED: Not currently referenced in the project (see CartItem in database.ts and cartModels.ts)
// Shopping cart related types
export interface CartItemUI {
  product_id: string;
  product_name: string;
  product_image?: string;
  store_id: string;
  store_name: string;
  quantity: number;
  unit_price: number;
  discounted_price?: number;
  discount_percentage?: number;
  total_price: number;
  is_available: boolean;
  max_quantity?: number;
}

// UNUSED: Not currently referenced in the project
export interface CartSummary {
  items: CartItemUI[];
  subtotal: number;
  delivery_fee: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  items_count: number;
  store_id: string;
  store_name: string;
  estimated_delivery_time?: number; // in minutes
}

// UNUSED: Not currently referenced in the project
// Search and filtering types
export interface SearchFilters {
  category?: StoreCategory | ProductCategoryEnum;
  price_min?: number;
  price_max?: number;
  rating_min?: number;
  is_open?: boolean;
  has_deals?: boolean;
  distance_max?: number; // in km
  delivery_time_max?: number; // in minutes
  sort_by?:
    | "rating"
    | "distance"
    | "price"
    | "popularity"
    | "newest"
    | "discount";
  sort_order?: "asc" | "desc";
}

// UNUSED: Not currently referenced in the project
export interface LocationFilter {
  latitude: number;
  longitude: number;
  radius: number; // in km
  address?: string;
}

// UNUSED: Not currently referenced in the project
// Geolocation types
export interface Coordinates {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

// UNUSED: Not currently referenced in the project
export interface AddressComponents {
  street_number?: string;
  street_name?: string;
  locality?: string; // city
  administrative_area?: string; // state/province
  postal_code?: string;
  country?: string;
}

// UNUSED: Not currently referenced in the project
export interface GeolocationResult extends Coordinates {
  address?: string;
  components?: AddressComponents;
  timestamp: number;
}

// UNUSED: Not currently referenced in the project
// Order tracking types
export interface DeliveryLocation extends Coordinates {
  address?: string;
  landmark?: string;
}

// UNUSED: Not currently referenced in the project
export interface DeliveryTracking {
  order_id: string;
  current_status: OrderStatus;
  estimated_delivery_time?: string;
  delivery_person?: {
    name?: string;
    phone?: string;
    location?: Coordinates;
  };
  status_updates: {
    status: OrderStatus;
    timestamp: string;
    notes?: string;
  }[];
  pickup_location?: DeliveryLocation;
  delivery_location?: DeliveryLocation;
}

// Payment related types (moved to paymentsModels.ts)
// Re-export for backwards compatibility
export type {
  PaymentDetails,
  DbPaymentMethod as PaymentMethod,
} from "./paymentsModels";

// UNUSED: Not currently referenced in the project
// File upload types
export interface FileUpload {
  file: File;
  preview?: string; // for images
  progress?: number; // 0-100
  status: "pending" | "uploading" | "completed" | "failed";
  error?: string;
}

// UNUSED: Not currently referenced in the project
export interface ImageUpload extends FileUpload {
  dimensions?: {
    width: number;
    height: number;
  };
  size_mb: number;
}

// UNUSED: Not currently referenced in the project
// Form validation types
export interface ValidationRule {
  required?: boolean;
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean | string;
}

// UNUSED: Not currently referenced in the project
export interface FormField<T = any> {
  value: T;
  error?: string;
  touched: boolean;
  dirty: boolean;
  valid: boolean;
  rules?: ValidationRule[];
}

// UNUSED: Not currently referenced in the project
export interface FormState<T extends Record<string, any>> {
  fields: {
    [K in keyof T]: FormField<T[K]>;
  };
  isValid: boolean;
  isSubmitting: boolean;
  isDirty: boolean;
  errors: Record<string, string>;
}

// UNUSED: Not currently referenced in the project
// Time and date utility types
export interface TimeSlot {
  start_time: string; // HH:MM format
  end_time: string; // HH:MM format
  is_available: boolean;
  delivery_fee?: number;
}

// UNUSED: Not currently referenced in the project
export interface BusinessHours {
  day: number; // 0-6 (Monday-Sunday)
  is_open: boolean;
  opening_time?: string;
  closing_time?: string;
  break_start?: string;
  break_end?: string;
}

// UNUSED: Not currently referenced in the project
export interface DeliverySchedule {
  date: string; // YYYY-MM-DD
  time_slots: TimeSlot[];
  is_available: boolean;
  special_notes?: string;
}

// UNUSED: Not currently referenced in the project
// Analytics and reporting types
export interface MetricValue {
  current: number;
  previous: number;
  change: number;
  change_percentage: number;
  trend: "up" | "down" | "stable";
}

// UNUSED: Not currently referenced in the project
export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
  color?: string;
}

// UNUSED: Not currently referenced in the project
export interface AnalyticsMetrics {
  revenue: MetricValue;
  orders: MetricValue;
  customers: MetricValue;
  avg_order_value: MetricValue;
  conversion_rate: MetricValue;
  customer_retention: MetricValue;
}

// Notification types
export interface PushNotificationPayload {
  title: string;
  body: string;
  icon?: string;
  image?: string;
  badge?: number;
  sound?: boolean | string;
  data?: Record<string, any>;
  action_buttons?: {
    title: string;
    action: string;
    icon?: string;
  }[];
}

// UNUSED: Not currently referenced in the project
export interface NotificationTemplate {
  type: string;
  title_template: string;
  body_template: string;
  variables: string[];
  channels: ("push" | "email" | "sms")[];
}

export interface InAppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  timestamp: string;
  data?: Record<string, any>;
  onPress?: () => void;
  autoHide?: boolean;
  duration?: number;
}

// UNUSED: Not currently referenced in the project
// Error handling types
export interface AppError {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
  user_id?: string;
  request_id?: string;
  stack?: string;
}

// UNUSED: Not currently referenced in the project
export interface ValidationError {
  field: string;
  message: string;
  code: string;
  value?: any;
}

// UNUSED: Not currently referenced in the project
// API client types
export interface RequestConfig {
  timeout?: number;
  retries?: number;
  headers?: Record<string, string>;
  params?: Record<string, any>;
}

// UNUSED: Not currently referenced in the project
export interface ApiClient {
  get<T>(url: string, config?: RequestConfig): Promise<T>;
  post<T>(url: string, data?: any, config?: RequestConfig): Promise<T>;
  put<T>(url: string, data?: any, config?: RequestConfig): Promise<T>;
  patch<T>(url: string, data?: any, config?: RequestConfig): Promise<T>;
  delete<T>(url: string, config?: RequestConfig): Promise<T>;
}

// UNUSED: Not currently referenced in the project
// State management types
export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  last_updated?: string;
}

// UNUSED: Not currently referenced in the project
export interface PaginatedState<T> extends AsyncState<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
  filters?: Record<string, any>;
}

// UNUSED: Not currently referenced in the project
// Component prop types
export interface BaseComponentProps {
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  testId?: string;
}

// UNUSED: Not currently referenced in the project
export interface LoadingProps {
  loading: boolean;
  error?: string | null;
  retry?: () => void;
  empty_message?: string;
}

// UNUSED: Not currently referenced in the project
// Route and navigation types
export interface RouteParams {
  id?: string;
  storeId?: string;
  productId?: string;
  orderId?: string;
  categoryId?: string;
}

// UNUSED: Not currently referenced in the project
export interface NavigationItem {
  id: string;
  label: string;
  icon?: string;
  path: string;
  badge?: number;
  requires_auth?: boolean;
  user_types?: UserType[];
}

// UNUSED: Not currently referenced in the project
// Theme and styling types
export interface ColorPalette {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: {
    primary: string;
    secondary: string;
    disabled: string;
  };
  status: {
    success: string;
    warning: string;
    error: string;
    info: string;
  };
}

// UNUSED: Not currently referenced in the project
export interface ThemeConfig {
  colors: ColorPalette;
  typography: {
    font_family: string;
    sizes: Record<string, number>;
    weights: Record<string, number>;
  };
  spacing: Record<string, number>;
  breakpoints: Record<string, number>;
  shadows: Record<string, string>;
  borders: Record<string, string>;
}

// UNUSED: Not currently referenced in the project
// Feature flags and configuration
export interface FeatureFlag {
  key: string;
  enabled: boolean;
  description?: string;
  user_types?: UserType[];
  rollout_percentage?: number;
}

// UNUSED: Not currently referenced in the project
export interface AppConfig {
  api_url: string;
  app_version: string;
  environment: "development" | "staging" | "production";
  feature_flags: Record<string, FeatureFlag>;
  limits: {
    max_cart_items: number;
    max_file_size_mb: number;
    max_images_per_product: number;
    order_cancel_time_minutes: number;
  };
  integrations: {
    google_maps_key?: string;
    payment_gateway_key?: string;
    analytics_key?: string;
    push_notification_key?: string;
  };
}

// UNUSED: Not currently referenced in the project
// Type guards and utility functions
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

// UNUSED: Not currently referenced in the project
export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

// UNUSED: Not currently referenced in the project
export type OptionalFields<T, K extends keyof T> = Omit<T, K> &
  Partial<Pick<T, K>>;

// UNUSED: Not currently referenced in the project
// Database query helpers
export interface QueryFilter {
  field: string;
  operator: "eq" | "ne" | "gt" | "gte" | "lt" | "lte" | "in" | "like" | "ilike";
  value: any;
}

// UNUSED: Not currently referenced in the project
export interface QueryOptions {
  select?: string[];
  filters?: QueryFilter[];
  sort?: { field: string; direction: "asc" | "desc" }[];
  limit?: number;
  offset?: number;
  include?: string[];
}

// UNUSED: Not currently referenced in the project
// Real-time event types
export interface RealtimeEvent<T = any> {
  type: string;
  payload: T;
  timestamp: string;
  user_id?: string;
}

// UNUSED: Not currently referenced in the project
export interface OrderUpdateEvent {
  order_id: string;
  status: OrderStatus;
  message?: string;
  location?: Coordinates;
}

// UNUSED: Not currently referenced in the project
export interface ChatMessageEvent {
  room_id: string;
  message_id: string;
  sender_id: string;
  message: string;
  message_type: number;
}

// UNUSED: Not currently referenced in the project
// Export commonly used union types
export type ID = string;
export type Timestamp = string;
// UNUSED: Not currently referenced in the project
export type JSONValue =
  | string
  | number
  | boolean
  | null
  | JSONObject
  | JSONArray;
// UNUSED: Not currently referenced in the project
export type JSONObject = { [key: string]: JSONValue };
// UNUSED: Not currently referenced in the project
export type JSONArray = JSONValue[];
