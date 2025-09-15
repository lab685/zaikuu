// ==================================================================
// NOTIFICATION MODELS
// ==================================================================

import { NotificationStatus, NotificationType } from "./common";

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
  sound_enabled: boolean;
  vibration_enabled: boolean;
  quiet_hours_enabled: boolean;
  quiet_hours_start?: string;
  quiet_hours_end?: string;
  created_at: string;
  updated_at: string;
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

export interface UpdateNotificationPreferencesRequest {
  push_notifications?: boolean;
  email_notifications?: boolean;
  order_updates?: boolean;
  new_orders?: boolean;
  chat_messages?: boolean;
  system_announcements?: boolean;
  store_updates?: boolean;
  payment_updates?: boolean;
  sound_enabled?: boolean;
  vibration_enabled?: boolean;
  quiet_hours_enabled?: boolean;
  quiet_hours_start?: string;
  quiet_hours_end?: string;
}

export interface NotificationSearchFilters {
  type?: NotificationType;
  status?: NotificationStatus;
  date_from?: string;
  date_to?: string;
  sort_by?: "created_at" | "read_at";
  sort_order?: "asc" | "desc";
}

export interface NotificationStats {
  total_notifications: number;
  unread_count: number;
  read_count: number;
  archived_count: number;
}

// Push notification payload structure
export interface PushNotificationPayload {
  title: string;
  body: string;
  data?: {
    type: NotificationType;
    id: string;
    order_id?: string;
    chat_room_id?: string;
    store_id?: string;
    [key: string]: any;
  };
  sound?: boolean;
  vibrate?: boolean;
  priority?: "default" | "high" | "max";
  channelId?: string;
}

// In-app notification display structure
export interface InAppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  icon?: string;
  color?: string;
  timestamp: string;
  data?: Record<string, any>;
  onPress?: () => void;
  onDismiss?: () => void;
  autoHide?: boolean;
  duration?: number;
}
