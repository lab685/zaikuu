// ==================================================================
// NOTIFICATION SERVICE
// ==================================================================

import { notificationsClient } from "@/api/notifications/NotificationsClient";
import { NotificationType } from "@/models/enums";
import { NotificationPreferences } from "@/models/notificationsModels";
import { InAppNotification, PushNotificationPayload } from "@/models/utility";
import * as Application from "expo-application";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Haptics from "expo-haptics";
import * as Notifications from "expo-notifications";
import {
  AppState,
  AppStateStatus,
  NativeEventSubscription,
  Platform,
} from "react-native";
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
  private deviceIdentifier: string | null = null;
  private preferences: NotificationPreferences | null = null;
  private inAppNotificationListeners: ((
    notification: InAppNotification
  ) => void)[] = [];
  private appStateSubscription: NativeEventSubscription | null = null;

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  // ===== INITIALIZATION =====

  async initialize(userId: string): Promise<void> {
    console.log("[NotificationService] 🚀 Initializing for user:", userId);
    this.userId = userId;

    // Get device identifier early (works even without push token)
    try {
      const deviceInfo = await this.getDeviceInfo();
      this.deviceIdentifier = deviceInfo.device_identifier || "unknown";
      console.log("[NotificationService] Device identifier:", this.deviceIdentifier);
    } catch (error) {
      console.warn("[NotificationService] Failed to get device identifier:", error);
      this.deviceIdentifier = "unknown";
    }

    // Load user preferences
    try {
      // console.log("[NotificationService] Loading notification preferences...");
      this.preferences =
        await notificationsClient.getNotificationPreferences(userId);
      // console.log("[NotificationService] Preferences loaded:", {
      //   push_notifications: this.preferences?.push_notifications,
      //   email_notifications: this.preferences?.email_notifications,
      // });
    } catch (error) {
      console.error(
        "[NotificationService] Failed to load notification preferences:",
        error
      );
    }

    // Register for push notifications if enabled
    if (this.preferences?.push_notifications !== false) {
      console.log(
        "[NotificationService] Registering for push notifications..."
      );
      await this.registerForPushNotifications();
    } else {
      console.log(
        "[NotificationService] Push notifications disabled in preferences"
      );
    }

    // Ensure device record exists for app state tracking (even without push token)
    if (!this.pushToken && this.deviceIdentifier && this.deviceIdentifier !== "unknown") {
      await this.ensureDeviceRecord();
    }

    // Set up notification listeners
    this.setupNotificationListeners();

    // Set up app state tracking
    this.setupAppStateTracking();

    // Set initial app state to foreground
    await this.updateAppState(true);

    console.log("[NotificationService] ✅ Initialization complete");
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
    this.deviceIdentifier = null;
    this.inAppNotificationListeners = [];
  }

  // ===== PUSH NOTIFICATIONS =====

  async registerForPushNotifications(): Promise<string | null> {
    if (!Device.isDevice) {
      console.log("Push notifications are not supported on simulator/emulator");
      return null;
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

      // Configure notification channels for Android first (needed for local & in-app notifications)
      if (Platform.OS === "android") {
        try {
          await this.setupAndroidChannels();
        } catch (channelError) {
          console.warn(
            "[NotificationService] Failed to setup Android notification channels:",
            channelError
          );
        }
      }

      // Get push token
      const projectId =
        process.env.EXPO_PUBLIC_PROJECT_ID ||
        Constants.expoConfig?.extra?.eas?.projectId;

      let tokenData: Notifications.ExpoPushToken | null = null;
      try {
        tokenData = await Notifications.getExpoPushTokenAsync({
          projectId,
        });
      } catch (tokenError: any) {
        const errorMsg = tokenError?.message || String(tokenError);
        if (
          errorMsg.includes("FirebaseApp is not initialized") ||
          errorMsg.includes("fcm-credentials")
        ) {
          console.warn(
            "[NotificationService] ⚠️ Push notifications skipped: FCM/Firebase is not initialized (google-services.json is missing on this Android build). In-app realtime notifications will continue to work."
          );
        } else {
          console.warn(
            "[NotificationService] ⚠️ Failed to get Expo push token:",
            errorMsg
          );
        }
        return null;
      }

      if (!tokenData?.data) {
        return null;
      }

      this.pushToken = tokenData.data;

      // Get device information
      const deviceInfo = await this.getDeviceInfo();

      // Register token with backend including device information
      if (this.userId && this.pushToken) {
        // If we have a device identifier, try to update existing device record with the real push token
        if (this.deviceIdentifier && this.deviceIdentifier !== "unknown") {
          await this.updateDeviceRecordWithPushToken(deviceInfo);
        } else {
          const response = await notificationsClient.registerPushToken(
            this.userId,
            {
              token: this.pushToken,
              platform: Platform.OS as "ios" | "android",
            }
          );
          this.pushTokenId = response.token_id;

          // Update token with device information
          await this.updateDeviceInfo(deviceInfo);
        }
      }

      return this.pushToken;
    } catch (error) {
      console.warn(
        "[NotificationService] Failed to register for push notifications:",
        error
      );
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
      console.log(
        "[NotificationService] 👆 Notification tapped listener triggered"
      );
      this.handleNotificationTap(response);
    });

    console.log("[NotificationService] Expo notification listeners registered");
  }

  // ===== NOTIFICATION HANDLING =====

  private async handleForegroundNotification(
    notification: Notifications.Notification
  ): Promise<void> {
    console.log("[NotificationService] 📱 Foreground notification received:", {
      identifier: notification.request.identifier,
      title: notification.request.content.title,
      body: notification.request.content.body,
      data: notification.request.content.data,
    });

    const { title, body, data } = notification.request.content;

    // Check if notifications are enabled and not in quiet hours
    if (!this.shouldShowNotification()) {
      console.log(
        "[NotificationService] Notification blocked by preferences or quiet hours"
      );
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
    console.log("[NotificationService] Showing in-app notification");
    this.showInAppNotification(inAppNotification);

    // Play haptic feedback
    await this.playHapticFeedback();
  }

  private handleNotificationTap(
    response: Notifications.NotificationResponse
  ): void {
    const data = response.notification.request.content.data;
    this.handleNotificationAction(data as Record<string, any>);
  }

  private handleNotificationAction(data: Record<string, any>): void {
    if (!data) return;
    // The 'data' object contains routing information for handling the notification.
    // Note: If this notification was generated from a push notification, 'data' comes from the remote payload.
    // For in-app notifications, 'data' may have a different shape and should be validated accordingly.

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

  async handleInAppNotification(
    notification: InAppNotification
  ): Promise<void> {
    console.log("[NotificationService] 📱 Handling in-app notification:", {
      id: notification.id,
      type: notification.type,
      title: notification.title,
    });

    // Check if notifications are enabled and not in quiet hours
    if (!this.shouldShowNotification()) {
      console.log(
        "[NotificationService] In-app notification blocked by preferences or quiet hours"
      );
      return;
    }

    // Play haptic feedback
    await this.playHapticFeedback();

    // Create enhanced notification with tap handler
    const enhancedNotification: InAppNotification = {
      ...notification,
      onPress: () => {
        console.log(
          "[NotificationService] 👆 In-app notification tapped:",
          notification.id
        );

        // Handle notification tap action
        if (notification.data) {
          this.handleNotificationAction(notification.data);
        }

        // Call original onPress if provided
        if (notification.onPress) {
          notification.onPress();
        }
      },
    };

    // Show the in-app notification
    this.showInAppNotification(enhancedNotification);
  }

  // ===== IN-APP NOTIFICATIONS =====

  showInAppNotification(notification: InAppNotification): void {
    console.log("[NotificationService] 🔔 Showing in-app notification:", {
      id: notification.id,
      type: notification.type,
      title: notification.title,
      listenersCount: this.inAppNotificationListeners.length,
    });

    if (this.inAppNotificationListeners.length === 0) {
      console.warn(
        "[NotificationService] ⚠️ No in-app notification listeners registered!"
      );
    }

    this.inAppNotificationListeners.forEach((listener, index) => {
      try {
        listener(notification);
      } catch (error) {
        console.error(
          `[NotificationService] Error in listener ${index + 1}:`,
          error
        );
      }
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
  // Note: Realtime subscriptions are now handled by realtimeService
  // This method is kept for backward compatibility but delegates to realtimeService

  // ===== APP STATE TRACKING =====

  private setupAppStateTracking(): void {
    // Listen to app state changes
    this.appStateSubscription = AppState.addEventListener(
      "change",
      (nextAppState: AppStateStatus) => {
        const isActive = nextAppState === "active";

        // Update app state in database (don't await to avoid blocking)
        this.updateAppState(isActive).catch((error) => {
          console.error(
            "[NotificationService] Failed to update app state:",
            error
          );
        });
        console.log(
          `[NotificationService] App state changed to: ${nextAppState}, isActive: ${isActive}`
        );
      }
    );

    console.log("[NotificationService] App state tracking initialized");
  }

  private async updateAppState(isInForeground: boolean): Promise<void> {
    if (!this.userId) {
      console.log("[NotificationService] No user ID, skipping app state update");
      return;
    }

    try {
      const updateData = {
        is_app_in_foreground: isInForeground,
        last_active_at: new Date().toISOString(),
      };

      let error;
      if (this.pushToken) {
        // Update using push token
        const result = await supabase
          .from("push_notification_tokens")
          .update(updateData)
          .eq("user_id", this.userId)
          .eq("token", this.pushToken)
          .eq("is_active", true);
        error = result.error;
      } else if (this.deviceIdentifier && this.deviceIdentifier !== "unknown") {
        // Update using device identifier when push token is not available
        const result = await supabase
          .from("push_notification_tokens")
          .update(updateData)
          .eq("user_id", this.userId)
          .eq("device_identifier", this.deviceIdentifier)
          .eq("is_active", true);
        error = result.error;
      } else {
        console.log(
          "[NotificationService] No push token or device identifier, skipping app state update"
        );
        return;
      }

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

  // ===== DEVICE INFORMATION =====

  private async getDeviceInfo(): Promise<Record<string, any>> {
    try {
      const deviceInfo: Record<string, any> = {
        device_name: Device.deviceName || "Unknown Device",
        device_model: Device.modelName || "Unknown Model",
        device_brand: Device.brand || "Unknown Brand",
        device_os_version: Device.osVersion || "Unknown",
        platform: Platform.OS,
      };

      // Get device identifier (unique per device)
      try {
        if (Platform.OS === "ios") {
          deviceInfo.device_identifier =
            (await Application.getIosIdForVendorAsync()) || "unknown";
        } else if (Platform.OS === "android") {
          deviceInfo.device_identifier =
            (await Application.getAndroidId()) || "unknown";
        }
      } catch (err) {
        console.log("Could not get device identifier:", err);
        deviceInfo.device_identifier = "unknown";
      }

      return deviceInfo;
    } catch (error) {
      console.error("Error getting device info:", error);
      return {
        device_name: "Unknown Device",
        device_model: "Unknown Model",
        platform: Platform.OS,
      };
    }
  }

  private async updateDeviceInfo(
    deviceInfo: Record<string, any>
  ): Promise<void> {
    if (!this.userId) {
      return;
    }

    try {
      let error;
      if (this.pushToken) {
        // Update using push token
        const result = await supabase
          .from("push_notification_tokens")
          .update(deviceInfo)
          .eq("user_id", this.userId)
          .eq("token", this.pushToken);
        error = result.error;
      } else if (this.deviceIdentifier && this.deviceIdentifier !== "unknown") {
        // Update using device identifier when push token is not available
        const result = await supabase
          .from("push_notification_tokens")
          .update(deviceInfo)
          .eq("user_id", this.userId)
          .eq("device_identifier", this.deviceIdentifier)
          .eq("is_active", true);
        error = result.error;
      } else {
        console.log(
          "[NotificationService] No push token or device identifier, skipping device info update"
        );
        return;
      }

      if (error) {
        console.error("Failed to update device info:", error);
      } else {
        console.log("[NotificationService] Device info updated");
      }
    } catch (error) {
      console.error("Error updating device info:", error);
    }
  }

  private async ensureDeviceRecord(): Promise<void> {
    if (!this.userId || !this.deviceIdentifier || this.deviceIdentifier === "unknown") {
      return;
    }

    try {
      const deviceInfo = await this.getDeviceInfo();

      // Check if record already exists with this device identifier
      const { data: existing } = await supabase
        .from("push_notification_tokens")
        .select("id")
        .eq("user_id", this.userId)
        .eq("device_identifier", this.deviceIdentifier)
        .eq("is_active", true)
        .single();

      if (existing) {
        // Update existing record with latest device info
        await this.updateDeviceInfo(deviceInfo);
        return;
      }

      // Insert new record without push token
      const { error } = await supabase
        .from("push_notification_tokens")
        .insert([
          {
            user_id: this.userId,
            token: `device-${this.deviceIdentifier}`, // placeholder token for device tracking
            platform: Platform.OS as "ios" | "android" | "web",
            is_active: true,
            ...deviceInfo,
          },
        ])
        .select()
        .single();

      if (error) {
        console.error("Failed to create device record:", error);
      } else {
        console.log("[NotificationService] Device record created for app state tracking");
      }
    } catch (error) {
      console.error("Error ensuring device record:", error);
    }
  }

  private async updateDeviceRecordWithPushToken(
    deviceInfo: Record<string, any>
  ): Promise<void> {
    if (!this.userId || !this.pushToken || !this.deviceIdentifier || this.deviceIdentifier === "unknown") {
      return;
    }

    try {
      // Update the existing device record (created by ensureDeviceRecord) with the real push token
      const { data: existing, error: findError } = await supabase
        .from("push_notification_tokens")
        .select("id")
        .eq("user_id", this.userId)
        .eq("device_identifier", this.deviceIdentifier)
        .eq("is_active", true)
        .single();

      if (findError || !existing) {
        // No existing record, fall back to normal registration
        const response = await notificationsClient.registerPushToken(
          this.userId,
          {
            token: this.pushToken,
            platform: Platform.OS as "ios" | "android",
          }
        );
        this.pushTokenId = response.token_id;
        await this.updateDeviceInfo(deviceInfo);
        return;
      }

      // Update existing record with real push token and device info
      const { error } = await supabase
        .from("push_notification_tokens")
        .update({
          token: this.pushToken,
          ...deviceInfo,
          last_active_at: new Date().toISOString(),
        })
        .eq("id", existing.id);

      if (error) {
        console.error("Failed to update device record with push token:", error);
      } else {
        this.pushTokenId = existing.id;
        console.log("[NotificationService] Device record updated with push token");
      }
    } catch (error) {
      console.error("Error updating device record with push token:", error);
    }
  }

  // Get all devices for current user
  async getUserDevices(): Promise<any[]> {
    if (!this.userId) {
      return [];
    }

    try {
      const { data, error } = await supabase
        .from("push_notification_tokens")
        .select(
          "id, device_name, device_model, device_brand, platform, is_active, is_app_in_foreground, last_active_at, created_at"
        )
        .eq("user_id", this.userId)
        .order("last_active_at", { ascending: false });

      if (error) {
        console.error("Failed to get user devices:", error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error("Error getting user devices:", error);
      return [];
    }
  }

  // Deactivate a specific device
  async deactivateDevice(deviceId: string): Promise<boolean> {
    if (!this.userId) {
      return false;
    }

    try {
      const { error } = await supabase
        .from("push_notification_tokens")
        .update({ is_active: false })
        .eq("id", deviceId)
        .eq("user_id", this.userId);

      if (error) {
        console.error("Failed to deactivate device:", error);
        return false;
      }

      console.log("[NotificationService] Device deactivated:", deviceId);
      return true;
    } catch (error) {
      console.error("Error deactivating device:", error);
      return false;
    }
  }
}

// Export singleton instance
export const notificationService = NotificationService.getInstance();
