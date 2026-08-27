import {
  CreateNotificationRequest,
  Notification,
  NotificationBatchRequest,
  NotificationBatchResponse,
  NotificationPreferences,
  NotificationSearchFilters,
  NotificationStats,
  PushNotificationToken,
  RegisterDeviceSessionRequest,
  RegisterPushTokenRequest,
  RegisterPushTokenResponse,
  UpdateNotificationPreferencesRequest,
  UpdateNotificationRequest,
} from "@/models/notificationsModels";

export interface INotificationsClient {
  getNotifications: (
    userId: string,
    filters?: NotificationSearchFilters
  ) => Promise<Notification[]>;
  getNotificationById: (
    notificationId: string,
    userId: string
  ) => Promise<Notification>;
  createNotification: (
    request: CreateNotificationRequest
  ) => Promise<Notification>;
  updateNotification: (
    notificationId: string,
    userId: string,
    request: UpdateNotificationRequest
  ) => Promise<Notification>;
  deleteNotification: (notificationId: string, userId: string) => Promise<void>;
  markAllAsRead: (userId: string) => Promise<void>;

  // notification preferences
  getNotificationStats: (userId: string) => Promise<NotificationStats>;
  getNotificationPreferences: (
    userId: string
  ) => Promise<NotificationPreferences>;
  updateNotificationPreferences: (
    userId: string,
    request: UpdateNotificationPreferencesRequest
  ) => Promise<NotificationPreferences>;
  createDefaultNotificationPreferences: (
    userId: string
  ) => Promise<NotificationPreferences>; //private

  // push notification tokens
  registerPushToken: (
    userId: string,
    request: RegisterPushTokenRequest
  ) => Promise<RegisterPushTokenResponse>;
  registerDeviceSession: (
    userId: string,
    request: RegisterDeviceSessionRequest
  ) => Promise<RegisterPushTokenResponse>;
  getPushTokens: (userId: string) => Promise<PushNotificationToken[]>;
  deactivatePushToken: (tokenId: string, userId: string) => Promise<void>;

  // batch operations
  createBatchNotifications: (
    request: NotificationBatchRequest
  ) => Promise<NotificationBatchResponse>;
}
