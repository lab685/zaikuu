import { NotificationStatus, NotificationType } from "./enums";

// Push notification service models
export interface SendPushNotificationRequest {
  user_ids?: string[];
  tokens?: string[];
  title: string;
  body: string;
  data?: Record<string, any>;
  sound?: boolean | string;
  badge?: number;
  priority?: "normal" | "high";
  channelId?: string;
}

export interface SendPushNotificationResponse {
  success: boolean;
  sent_count?: number;
  expo_response?: any;
  error?: string;
}

// Database notification model
export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, any>;
  status: NotificationStatus;
  read_at?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateNotificationRequest {
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, any>;
}

export interface UpdateNotificationRequest {
  status?: NotificationStatus;
  read_at?: string;
}

export interface NotificationSearchFilters {
  type?: NotificationType;
  status?: NotificationStatus;
  date_from?: string;
  date_to?: string;
  sort_by?: "created_at" | "updated_at";
  sort_order?: "asc" | "desc";
  /** Max rows to return (default 100) */
  limit?: number;
  /** Rows to skip, for pagination */
  offset?: number;
}

export interface NotificationStats {
  total_notifications: number;
  unread_count: number;
  read_count: number;
  archived_count: number;
}

export interface NotificationPreferences {
  id: string;
  user_id: string;
  push_notifications: boolean;
  email_notifications: boolean;
  order_updates: boolean;
  new_orders: boolean;
  chat_messages: boolean;
  system_announcements: boolean;
  store_updates: boolean;
  payment_updates: boolean;
  review_updates: boolean;
  support_updates: boolean;
  sound_enabled: boolean;
  vibration_enabled: boolean;
  quiet_hours_enabled: boolean;
  quiet_hours_start?: string;
  quiet_hours_end?: string;
  created_at: string;
  updated_at: string;
}

export interface UpdateNotificationPreferencesRequest {
  push_notifications?: boolean;
  email_notifications?: boolean;
  order_updates?: boolean;
  new_orders?: boolean;
  chat_messages?: boolean;
  system_announcements?: boolean;
  store_updates?: boolean;
  payment_updates?: boolean;
  review_updates?: boolean;
  support_updates?: boolean;
  sound_enabled?: boolean;
  vibration_enabled?: boolean;
  quiet_hours_enabled?: boolean;
  quiet_hours_start?: string;
  quiet_hours_end?: string;
}

export interface PushNotificationToken {
  id: string;
  user_id: string;
  token: string;
  platform: "ios" | "android" | "web";
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface RegisterPushTokenRequest {
  token: string;
  platform: "ios" | "android" | "web";
}

export interface RegisterDeviceSessionRequest {
  expoPushToken?: string | null;
  platform: "ios" | "android" | "web";
  device_name?: string;
  device_model?: string;
  device_brand?: string;
  device_os_version?: string;
  device_identifier?: string;
}

export interface RegisterPushTokenResponse {
  success: boolean;
  token_id: string;
}

export interface NotificationBatchRequest {
  user_ids: string[];
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, any>;
}

export interface NotificationBatchResponse {
  success_count: number;
  failure_count: number;
  failed_user_ids: string[];
}
