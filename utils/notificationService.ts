// ==================================================================
// NOTIFICATION SERVICE
// ==================================================================

import { notificationsClient } from "@/api/notifications/client";
import type {
  InAppNotification,
  // NotificationPreferences,
  PushNotificationPayload,
} from "@/models";
import { NotificationType } from "@/models";
import { NotificationPreferences } from "@/models/notificationsModels";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Haptics from "expo-haptics";
import * as Notifications from "expo-notifications";
import { AppState, AppStateStatus, Platform } from "react-native";
import { supabase } from "./supabase";

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export class NotificationService {
  private static instance: NotificationService;
  private pushToken: string | null = null;
  private pushTokenId: string | null = null;
  private userId: string | null = null;
  private preferences: NotificationPreferences | null = null;
  private inAppNotificationListeners: ((
    notification: InAppNotification
  ) => void)[] = [];
  private appStateSubscription: any = null;

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  // ===== INITIALIZATION =====

  async initialize(userId: string): Promise<void> {
    this.userId = userId;

    // Load user preferences
    try {
      this.preferences =
        await notificationsClient.getNotificationPreferences(userId);
    } catch (error) {
      console.error("Failed to load notification preferences:", error);
    }

    // Register for push notifications if enabled
    if (this.preferences?.push_notifications !== false) {
      await this.registerForPushNotifications();
    }

    // Set up notification listeners
    this.setupNotificationListeners();

    // Set up app state tracking
    this.setupAppStateTracking();

    // Set initial app state to foreground
    await this.updateAppState(true);
  }

  async cleanup(): Promise<void> {
    // Update app state to background before cleanup
    await this.updateAppState(false);

    // Remove app state listener
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }

    this.userId = null;
    this.preferences = null;
    this.pushToken = null;
    this.pushTokenId = null;
    this.inAppNotificationListeners = [];
  }

  // ===== PUSH NOTIFICATIONS =====

  async registerForPushNotifications(): Promise<string | null> {
    if (!Device.isDevice) {
      console.log("Push notifications are not supported on simulator/emulator");
    }

    try {
      // Check existing permissions
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      // Request permissions if not granted
      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        console.log("Push notification permissions not granted");
        return null;
      }

      // Get push token
      const projectId =
        process.env.EXPO_PUBLIC_PROJECT_ID ||
        Constants.expoConfig?.extra?.eas?.projectId;

      const tokenData = await Notifications.getExpoPushTokenAsync({
        projectId,
      });

      this.pushToken = tokenData.data;

      // Register token with backend
      if (this.userId && this.pushToken) {
        const response = await notificationsClient.registerPushToken(
          this.userId,
          {
            token: this.pushToken,
            platform: Platform.OS as "ios" | "android",
          }
        );
        this.pushTokenId = response.token_id;
      }

      // Configure notification channels for Android
      if (Platform.OS === "android") {
        await this.setupAndroidChannels();
      }

      return this.pushToken;
    } catch (error) {
      console.error("Failed to register for push notifications:", error);
      return null;
    }
  }

  private async setupAndroidChannels(): Promise<void> {
    await Notifications.setNotificationChannelAsync("orders", {
      name: "Order Updates",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
      sound: "default",
    });

    await Notifications.setNotificationChannelAsync("chat", {
      name: "Chat Messages",
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250],
      sound: "default",
    });

    await Notifications.setNotificationChannelAsync("system", {
      name: "System Notifications",
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: "default",
    });
  }

  private setupNotificationListeners(): void {
    // Handle notification received while app is in foreground
    Notifications.addNotificationReceivedListener((notification) => {
      this.handleForegroundNotification(notification);
    });

    // Handle notification tapped
    Notifications.addNotificationResponseReceivedListener((response) => {
      this.handleNotificationTap(response);
    });
  }

  // ===== NOTIFICATION HANDLING =====

  private async handleForegroundNotification(
    notification: Notifications.Notification
  ): Promise<void> {
    console.log("foreground notification; ", notification);
    const { title, body, data } = notification.request.content;

    // Check if notifications are enabled and not in quiet hours
    if (!this.shouldShowNotification()) {
      return;
    }

    // Create in-app notification
    const inAppNotification: InAppNotification = {
      id: notification.request.identifier,
      type:
        (data?.type as NotificationType) ||
        NotificationType.SYSTEM_ANNOUNCEMENT,
      title: title || "Notification",
      body: body || "",
      timestamp: new Date().toISOString(),
      data: data as Record<string, any>,
      onPress: () => this.handleNotificationAction(data as Record<string, any>),
      autoHide: true,
      duration: 5000,
    };

    // Show in-app notification
    this.showInAppNotification(inAppNotification);

    // Play haptic feedback
    await this.playHapticFeedback();
  }

  private handleNotificationTap(
    response: Notifications.NotificationResponse
  ): void {
    const data = response.notification.request.content.data;
    console.log("handleNOtificatoinTap: response: ", response);
    console.log("handleNOtificatoinTap: notification: ", response.notification);

    this.handleNotificationAction(data as Record<string, any>);
  }

  private handleNotificationAction(data: Record<string, any>): void {
    console.log("handle ntoification action: data is: ", data);
    if (!data) return;

    // Handle different notification types
    switch (data.type) {
      case NotificationType.NEW_ORDER:
      case NotificationType.ORDER_UPDATE:
        if (data.order_id) {
          // Navigate to order details
          // This would be handled by the navigation system
          console.log("Navigate to order:", data.order_id);
        }
        break;

      case NotificationType.CHAT_MESSAGE:
        if (data.chat_room_id || data.order_id) {
          // Navigate to chat
          console.log("Navigate to chat:", data.chat_room_id || data.order_id);
        }
        break;

      case NotificationType.STORE_UPDATE:
        if (data.store_id) {
          // Navigate to store
          console.log("Navigate to store:", data.store_id);
        }
        break;

      default:
        console.log("Unknown notification type:", data.type);
    }
  }

  // ===== IN-APP NOTIFICATIONS =====

  showInAppNotification(notification: InAppNotification): void {
    this.inAppNotificationListeners.forEach((listener) => {
      listener(notification);
    });
  }

  addInAppNotificationListener(
    listener: (notification: InAppNotification) => void
  ): () => void {
    this.inAppNotificationListeners.push(listener);

    // Return cleanup function
    return () => {
      const index = this.inAppNotificationListeners.indexOf(listener);
      if (index > -1) {
        this.inAppNotificationListeners.splice(index, 1);
      }
    };
  }

  // ===== NOTIFICATION PREFERENCES =====

  async updatePreferences(preferences: NotificationPreferences): Promise<void> {
    this.preferences = preferences;

    // Re-register for push notifications if enabled
    if (preferences.push_notifications && !this.pushToken) {
      await this.registerForPushNotifications();
    }

    // Deactivate push token if disabled
    if (!preferences.push_notifications && this.pushToken && this.userId) {
      // This would deactivate the current token
      // Implementation depends on your backend setup
    }
  }

  private shouldShowNotification(): boolean {
    if (!this.preferences) return true;

    // Check if notifications are enabled
    if (!this.preferences.push_notifications) return false;

    // Check quiet hours
    if (this.preferences.quiet_hours_enabled) {
      const now = new Date();
      const currentTime = now.getHours() * 60 + now.getMinutes();

      if (
        this.preferences.quiet_hours_start &&
        this.preferences.quiet_hours_end
      ) {
        const [startHour, startMin] = this.preferences.quiet_hours_start
          .split(":")
          .map(Number);
        const [endHour, endMin] = this.preferences.quiet_hours_end
          .split(":")
          .map(Number);

        const startTime = startHour * 60 + startMin;
        const endTime = endHour * 60 + endMin;

        // Handle overnight quiet hours (e.g., 22:00 to 08:00)
        if (startTime > endTime) {
          if (currentTime >= startTime || currentTime <= endTime) {
            return false;
          }
        } else {
          if (currentTime >= startTime && currentTime <= endTime) {
            return false;
          }
        }
      }
    }

    return true;
  }

  private async playHapticFeedback(): Promise<void> {
    if (!this.preferences?.vibration_enabled) return;

    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.log("Haptic feedback failed:", error);
    }
  }

  // ===== UTILITY METHODS =====

  async sendLocalNotification(payload: PushNotificationPayload): Promise<void> {
    if (!this.shouldShowNotification()) return;

    const channelId = this.getChannelId(payload.data?.type);

    await Notifications.scheduleNotificationAsync({
      content: {
        title: payload.title,
        body: payload.body,
        data: payload.data,
        sound: payload.sound !== false ? "default" : undefined,
      },
      trigger: null, // Show immediately
      identifier: `local-${Date.now()}`,
    });
  }

  private getChannelId(type?: NotificationType): string {
    switch (type) {
      case NotificationType.NEW_ORDER:
      case NotificationType.ORDER_UPDATE:
        return "orders";
      case NotificationType.CHAT_MESSAGE:
        return "chat";
      default:
        return "system";
    }
  }

  async getBadgeCount(): Promise<number> {
    if (!this.userId) return 0;

    try {
      const stats = await notificationsClient.getNotificationStats(this.userId);
      return stats.unread_count;
    } catch (error) {
      console.error("Failed to get badge count:", error);
      return 0;
    }
  }

  async updateBadgeCount(): Promise<void> {
    const count = await this.getBadgeCount();
    await Notifications.setBadgeCountAsync(count);
  }

  // ===== REAL-TIME SUBSCRIPTIONS =====

  subscribeToNotifications(callback: (notification: any) => void): () => void {
    if (!this.userId) {
      return () => {};
    }

    return notificationsClient.subscribeToNotifications(this.userId, callback);
  }

  // ===== APP STATE TRACKING =====

  private setupAppStateTracking(): void {
    // Listen to app state changes
    this.appStateSubscription = AppState.addEventListener(
      "change",
      this.handleAppStateChange.bind(this)
    );
  }

  private async handleAppStateChange(
    nextAppState: AppStateStatus
  ): Promise<void> {
    const isActive = nextAppState === "active";
    console.log(`[NotificationService] App state changed to: ${nextAppState}`);

    // Update app state in database
    await this.updateAppState(isActive);
  }

  private async updateAppState(isInForeground: boolean): Promise<void> {
    if (!this.userId || !this.pushToken) {
      return;
    }

    try {
      // Update the push token record with current app state
      const { error } = await supabase
        .from("push_notification_tokens")
        .update({ is_app_in_foreground: isInForeground })
        .eq("user_id", this.userId)
        .eq("token", this.pushToken)
        .eq("is_active", true);

      if (error) {
        console.error("Failed to update app state:", error);
      } else {
        console.log(
          `[NotificationService] App state updated: ${isInForeground ? "foreground" : "background"}`
        );
      }
    } catch (error) {
      console.error("Error updating app state:", error);
    }
  }
}

// Export singleton instance
export const notificationService = NotificationService.getInstance();
