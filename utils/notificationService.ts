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
import { router } from "expo-router";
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
  private deviceIdentifier: string | null = null;
  private userId: string | null = null;
  private preferences: NotificationPreferences | null = null;
  private inAppNotificationListeners: ((
    notification: InAppNotification
  ) => void)[] = [];
  private appStateSubscription: NativeEventSubscription | null = null;
  private revocationChannel: ReturnType<typeof supabase.channel> | null = null;
  private deviceRevokedHandler: (() => void | Promise<void>) | null = null;
  private revocationHandled = false;
  private sessionRegistered = false;
  private notificationSubscriptions: Notifications.EventSubscription[] = [];
  private handledResponseIdentifiers = new Set<string>();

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
    this.sessionRegistered = false;
    this.revocationHandled = false;

    // Get device identifier early (works even without push token)
    try {
      const deviceInfo = await this.getDeviceInfo();
      this.deviceIdentifier = deviceInfo.device_identifier || "unknown";
      console.log(
        "[NotificationService] Device identifier:",
        this.deviceIdentifier
      );
    } catch (error) {
      console.warn(
        "[NotificationService] Failed to get device identifier:",
        error
      );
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

    // Register the device session (and push token when available) if enabled
    if (this.preferences?.push_notifications !== false) {
      console.log("[NotificationService] Registering device session...");
      await this.registerDeviceSession();
    } else {
      console.log(
        "[NotificationService] Push notifications disabled in preferences"
      );
    }

    // Set up notification listeners
    this.setupNotificationListeners();

    const lastResponse = Notifications.getLastNotificationResponse();
    if (lastResponse) {
      this.handleNotificationTap(lastResponse);
    }

    // Set up app state tracking
    this.setupAppStateTracking();

    // Set initial app state to foreground
    await this.updateAppState(true);

    console.log("[NotificationService] ✅ Initialization complete");
  }

  async cleanup(): Promise<void> {
    const uid = this.userId;
    const deviceId = this.deviceIdentifier;

    // Remove app state listener
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }

    this.notificationSubscriptions.forEach((subscription) =>
      subscription.remove()
    );
    this.notificationSubscriptions = [];

    // Remove revocation listener
    if (this.revocationChannel) {
      supabase.removeChannel(this.revocationChannel);
      this.revocationChannel = null;
    }
    this.deviceRevokedHandler = null;
    this.sessionRegistered = false;
    this.revocationHandled = false;

    this.userId = null;
    this.preferences = null;
    this.pushToken = null;
    this.pushTokenId = null;
    this.deviceIdentifier = null;
    this.inAppNotificationListeners = [];

    if (uid && deviceId) {
      await this.updateAppState(false, uid, deviceId);
    }
  }

  // ===== PUSH NOTIFICATIONS =====

  /**
   * Registers the current device as an active session for the logged-in user.
   *
   * The device row is ALWAYS written, even when Expo push is unavailable
   * (emulator/simulator, Expo Go, missing FCM config, denied permissions) so
   * the "Logged In Devices" screen works independently of push notifications.
   * When a push token is obtained it is attached to the same session row.
   */
  async registerDeviceSession(): Promise<string | null> {
    if (!this.userId) {
      console.warn(
        "[NotificationService] Cannot register device session: no user"
      );
      return null;
    }
    const uid = this.userId;

    // Collect device information first - it identifies the session
    const deviceInfo = await this.getDeviceInfo();
    this.deviceIdentifier =
      (deviceInfo.device_identifier as string) || "unknown";

    // FAST PATH: write/reactivate the device session row IMMEDIATELY, before
    // any push-token work. This guarantees the device shows up (and a removed
    // device gets reactivated) on login even if push setup is slow or fails.
    this.sessionRegistered = false;
    try {
      const response = await notificationsClient.registerDeviceSession(uid, {
        expoPushToken: null,
        platform: Platform.OS as "ios" | "android",
        ...deviceInfo,
      });
      if (this.userId !== uid) {
        return null;
      }
      this.pushTokenId = response.token_id;
      this.sessionRegistered = true;
      console.log(
        "[NotificationService] ✅ Device session registered (fast path)"
      );
    } catch (error) {
      console.error(
        "[NotificationService] Failed to register device session:",
        error
      );
    }

    // Start watching for remote revocation of this session
    this.setupRevocationListener();

    // Best-effort push token acquisition. Any failure here must NOT prevent
    // the device session from being registered.
    let pushToken: string | null = null;

    if (!Device.isDevice) {
      console.log(
        "[NotificationService] Not a physical device - registering session without push token"
      );
    } else {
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
          console.log(
            "[NotificationService] Push notification permissions not granted - registering session without push token"
          );
        } else {
          // Configure notification channels for Android (needed for local & in-app notifications)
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
                "[NotificationService] ⚠️ Push token unavailable: FCM/Firebase is not initialized (google-services.json is missing on this Android build). The device will still be registered for tracking."
              );
            } else {
              console.warn(
                "[NotificationService] ⚠️ Failed to get Expo push token:",
                errorMsg
              );
            }
          }

          pushToken = tokenData?.data ?? null;
        }
      } catch (error) {
        console.warn(
          "[NotificationService] Push registration failed - registering session without push token:",
          error
        );
      }
    }

    this.pushToken = pushToken;

    // Attach the push token to the session row once obtained (same row,
    // matched by device_identifier on the client)
    if (pushToken && this.userId) {
      try {
        const response = await notificationsClient.registerDeviceSession(
          this.userId,
          {
            expoPushToken: pushToken,
            platform: Platform.OS as "ios" | "android",
            ...deviceInfo,
          }
        );
        this.pushTokenId = response.token_id;
        console.log(
          "[NotificationService] ✅ Push token attached to device session"
        );
      } catch (error) {
        console.warn(
          "[NotificationService] Failed to attach push token to session:",
          error
        );
      }
    }

    return pushToken;
  }

  private async setupAndroidChannels(): Promise<void> {
    await Notifications.setNotificationChannelAsync("orders", {
      name: "Order Updates",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });

    await Notifications.setNotificationChannelAsync("chat", {
      name: "Chat Messages",
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250],
    });

    await Notifications.setNotificationChannelAsync("system", {
      name: "System Notifications",
      importance: Notifications.AndroidImportance.DEFAULT,
    });

    await Notifications.setNotificationChannelAsync("promotions", {
      name: "Promotions",
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250],
    });
  }

  private setupNotificationListeners(): void {
    // Handle notification received while app is in foreground
    this.notificationSubscriptions.push(
      Notifications.addNotificationReceivedListener((notification) => {
        this.handleForegroundNotification(notification);
      })
    );

    // Handle notification tapped
    this.notificationSubscriptions.push(
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log(
          "[NotificationService] 👆 Notification tapped listener triggered"
        );
        this.handleNotificationTap(response);
      })
    );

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
    const identifier = response?.notification?.request?.identifier;
    if (identifier && this.handledResponseIdentifiers.has(identifier)) {
      Notifications.clearLastNotificationResponse();
      return;
    }
    if (identifier) {
      this.handledResponseIdentifiers.add(identifier);
    }
    Notifications.clearLastNotificationResponse();
    const data = response.notification.request.content.data;
    this.handleNotificationAction(data as Record<string, any>);
  }

  private handleNotificationAction(data: Record<string, any>): void {
    if (!data) return;

    if (data.notification_id) {
      router.push(`/notification/${data.notification_id}`);
      return;
    }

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
      await this.registerDeviceSession();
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

  private async updateAppState(
    isInForeground: boolean,
    uidOverride?: string,
    deviceIdOverride?: string
  ): Promise<void> {
    const uid = uidOverride ?? this.userId;
    const deviceId = deviceIdOverride ?? this.deviceIdentifier;
    if (!uid || !deviceId) {
      return;
    }

    try {
      // Update the device session record with current app state.
      // Matched by device_identifier so it also works for sessions
      // registered without a push token.
      const { data, error } = await supabase
        .from("push_notification_tokens")
        .update({
          is_app_in_foreground: isInForeground,
          last_active_at: new Date().toISOString(),
        })
        .eq("user_id", uid)
        .eq("device_identifier", deviceId)
        .eq("is_active", true)
        .select("id");

      // If our active session row is gone (0 rows updated), this session was
      // revoked remotely ("Removed" from another device) - sign out locally.
      // Guarded by sessionRegistered so a transient registration failure can
      // never trigger a false forced logout.
      if (
        !error &&
        this.sessionRegistered &&
        (!data || data.length === 0) &&
        isInForeground
      ) {
        const { data: sessionData } = await supabase.auth.getSession();
        if (sessionData.session && sessionData.session.user.id === uid) {
          console.warn(
            "[NotificationService] ⚠️ Active session not found on foreground update - session may have been revoked remotely"
          );
          await this.handleDeviceRevoked();
        } else {
          console.warn(
            "[NotificationService] Skipping revocation check - no live session for this user"
          );
        }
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

  // ===== REMOTE SESSION REVOCATION =====

  /**
   * Registers the callback invoked when THIS device's session is removed
   * remotely from the "Logged In Devices" screen of another device.
   */
  setDeviceRevokedHandler(handler: (() => void | Promise<void>) | null): void {
    this.deviceRevokedHandler = handler;
  }

  /** Identifier of the physical device this service instance runs on. */
  getCurrentDeviceIdentifier(): string | null {
    return this.deviceIdentifier;
  }

  private async handleDeviceRevoked(): Promise<void> {
    if (this.revocationHandled) {
      return;
    }
    this.revocationHandled = true;

    console.warn(
      "[NotificationService] 🚪 This device's session was revoked - signing out"
    );

    const handler = this.deviceRevokedHandler;
    if (handler) {
      try {
        await handler();
      } catch (error) {
        console.error(
          "[NotificationService] Revocation handler failed:",
          error
        );
      }
    }
  }

  /**
   * Subscribes to realtime changes of this user's device session rows so a
   * remote "Remove device" signs this device out immediately (requires
   * push_notification_tokens in the supabase_realtime publication).
   */
  private setupRevocationListener(): void {
    if (this.revocationChannel || !this.userId) {
      return;
    }
    // Reset once-per-login guard
    this.revocationHandled = false;

    this.revocationChannel = supabase
      .channel(`device-session-${this.userId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "push_notification_tokens",
          filter: `user_id=eq.${this.userId}`,
        },
        (payload) => {
          const row = payload.new as {
            device_identifier?: string | null;
            is_active?: boolean;
          };
          if (
            this.sessionRegistered &&
            row?.is_active === false &&
            row?.device_identifier === this.deviceIdentifier
          ) {
            this.handleDeviceRevoked().catch(() => {});
          }
        }
      )
      .subscribe();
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

  // Get all devices for current user
  async getUserDevices(): Promise<any[]> {
    if (!this.userId) {
      return [];
    }

    try {
      const { data, error } = await supabase
        .from("push_notification_tokens")
        .select(
          "id, device_name, device_model, device_brand, platform, is_active, is_app_in_foreground, last_active_at, created_at, device_identifier"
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
        .update({ is_active: false, is_app_in_foreground: false })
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
