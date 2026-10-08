// ==================================================================
// NOTIFICATIONS API CLIENT
// ==================================================================

import { NotificationStatus } from "@/models/enums";
import type {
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
import { supabase } from "@/utils/supabase";

/** Maximum number of simultaneously active device sessions per account. */
const MAX_ACTIVE_DEVICE_SESSIONS = 5;

export class NotificationsClient {
  // ===== NOTIFICATIONS CRUD =====

  async getNotifications(
    userId: string,
    filters?: NotificationSearchFilters
  ): Promise<Notification[]> {
    let query = supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId);

    if (filters?.type !== undefined) {
      query = query.eq("type", filters.type);
    }

    if (filters?.status !== undefined) {
      query = query.eq("status", filters.status);
    }

    if (filters?.date_from) {
      query = query.gte("created_at", filters.date_from);
    }

    if (filters?.date_to) {
      query = query.lte("created_at", filters.date_to);
    }

    const sortBy = filters?.sort_by || "created_at";
    const sortOrder = filters?.sort_order || "desc";
    query = query.order(sortBy, { ascending: sortOrder === "asc" });

    // Apply pagination (default cap keeps queries bounded)
    const limit = filters?.limit ?? 100;
    const offset = filters?.offset ?? 0;
    query = query.range(offset, offset + limit - 1);

    const { data, error } = await query;

    if (error) {
      throw new Error(`Failed to fetch notifications: ${error.message}`);
    }

    return data || [];
  }

  async getNotificationById(
    notificationId: string,
    userId: string
  ): Promise<Notification> {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("id", notificationId)
      .eq("user_id", userId)
      .single();

    if (error) {
      throw new Error(`Failed to fetch notification: ${error.message}`);
    }

    return data;
  }

  async createNotification(
    request: CreateNotificationRequest
  ): Promise<Notification> {
    const { data, error } = await supabase
      .from("notifications")
      .insert([
        {
          ...request,
          status: NotificationStatus.UNREAD,
        },
      ])
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create notification: ${error.message}`);
    }

    return data;
  }

  async updateNotification(
    notificationId: string,
    userId: string,
    request: UpdateNotificationRequest
  ): Promise<Notification> {
    const updateData: any = { ...request };

    if (request.status === NotificationStatus.READ && !request.read_at) {
      updateData.read_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from("notifications")
      .update(updateData)
      .eq("id", notificationId)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update notification: ${error.message}`);
    }

    return data;
  }

  async deleteNotification(
    notificationId: string,
    userId: string
  ): Promise<void> {
    const { error } = await supabase
      .from("notifications")
      .delete()
      .eq("id", notificationId)
      .eq("user_id", userId);

    if (error) {
      throw new Error(`Failed to delete notification: ${error.message}`);
    }
  }

  async markAllAsRead(userId: string): Promise<void> {
    const { error } = await supabase
      .from("notifications")
      .update({
        status: NotificationStatus.READ,
        read_at: new Date().toISOString(),
      })
      .eq("user_id", userId)
      .eq("status", NotificationStatus.UNREAD);

    if (error) {
      throw new Error(
        `Failed to mark all notifications as read: ${error.message}`
      );
    }
  }

  async getNotificationStats(userId: string): Promise<NotificationStats> {
    const countFor = async (status?: NotificationStatus): Promise<number> => {
      let query = supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId);

      if (status !== undefined) {
        query = query.eq("status", status);
      }

      const { count, error } = await query;
      if (error) {
        throw new Error(`Failed to fetch notification stats: ${error.message}`);
      }
      return count || 0;
    };

    const [total_notifications, unread_count, read_count, archived_count] =
      await Promise.all([
        countFor(),
        countFor(NotificationStatus.UNREAD),
        countFor(NotificationStatus.READ),
        countFor(NotificationStatus.ARCHIVED),
      ]);

    return {
      total_notifications,
      unread_count,
      read_count,
      archived_count,
    };
  }

  // ===== NOTIFICATION PREFERENCES =====

  async getNotificationPreferences(
    userId: string
  ): Promise<NotificationPreferences> {
    const { data, error } = await supabase
      .from("notification_preferences")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        // No preferences found, create default ones
        return this.createDefaultNotificationPreferences(userId);
      }
      throw new Error(
        `Failed to fetch notification preferences: ${error.message}`
      );
    }
    return data;
  }

  async updateNotificationPreferences(
    userId: string,
    request: UpdateNotificationPreferencesRequest
  ): Promise<NotificationPreferences> {
    const { data, error } = await supabase
      .from("notification_preferences")
      .upsert(
        {
          user_id: userId,
          ...request,
        },
        {
          onConflict: "user_id",
        }
      )
      .select()
      .single();

    if (error) {
      throw new Error(
        `Failed to update notification preferences: ${error.message}`
      );
    }

    return data;
  }

  private async createDefaultNotificationPreferences(
    userId: string
  ): Promise<NotificationPreferences> {
    const defaultPreferences = {
      user_id: userId,
      push_notifications: true,
      email_notifications: true,
      order_updates: true,
      new_orders: true,
      chat_messages: true,
      system_announcements: true,
      store_updates: true,
      payment_updates: true,
      review_updates: true,
      support_updates: true,
      sound_enabled: true,
      vibration_enabled: true,
      quiet_hours_enabled: false,
    };

    const { data, error } = await supabase
      .from("notification_preferences")
      .insert([defaultPreferences])
      .select()
      .single();

    if (error) {
      throw new Error(
        `Failed to create default notification preferences: ${error.message}`
      );
    }

    return data;
  }

  // ===== PUSH NOTIFICATION TOKENS =====

  async registerPushToken(
    userId: string,
    request: RegisterPushTokenRequest
  ): Promise<RegisterPushTokenResponse> {
    // Check if this exact token already exists
    const { data: existingToken } = await supabase
      .from("push_notification_tokens")
      .select("id, is_active")
      .eq("user_id", userId)
      .eq("token", request.token)
      .single();

    // If token already exists and is active, just return it
    if (existingToken && existingToken.is_active) {
      console.log(
        "Token already exists and is active, updating last_active_at"
      );

      // Update last_active_at to show it's still in use
      await supabase
        .from("push_notification_tokens")
        .update({ last_active_at: new Date().toISOString() })
        .eq("id", existingToken.id)
        .select()
        .single();

      return {
        success: true,
        token_id: existingToken.id,
      };
    }

    // If token exists but is inactive, reactivate it
    if (existingToken && !existingToken.is_active) {
      console.log("Token exists but is inactive, reactivating");

      await supabase
        .from("push_notification_tokens")
        .update({
          is_active: true,
          last_active_at: new Date().toISOString(),
        })
        .eq("id", existingToken.id)
        .select()
        .single();

      return {
        success: true,
        token_id: existingToken.id,
      };
    }

    // Token doesn't exist, create new one
    // Insert the new token
    const { data, error } = await supabase
      .from("push_notification_tokens")
      .insert([
        {
          user_id: userId,
          token: request.token,
          platform: request.platform,
          is_active: true,
        },
      ])
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to register push token: ${error.message}`);
    }

    return {
      success: true,
      token_id: data.id,
    };
  }

  /**
   * Registers (or reactivates) a device session row for this user + physical
   * device, regardless of whether a push token could be obtained. The device
   * is identified by device_identifier so the same physical device keeps a
   * single stable row per user. A synthetic token is used as fallback when
   * Expo push is unavailable (emulator, Expo Go, missing FCM config) so the
   * NOT NULL + UNIQUE constraints on `token` are still satisfied.
   */
  async registerDeviceSession(
    userId: string,
    request: RegisterDeviceSessionRequest
  ): Promise<RegisterPushTokenResponse> {
    const identifier = request.device_identifier || "unknown";
    const tokenValue =
      request.expoPushToken || `device-${userId}-${identifier}`;
    const now = new Date().toISOString();

    const baseFields = {
      platform: request.platform,
      device_name: request.device_name,
      device_model: request.device_model,
      device_brand: request.device_brand,
      device_os_version: request.device_os_version,
      device_identifier: identifier,
      is_active: true,
      last_active_at: now,
    };

    // Find an existing session row for this user on this physical device
    const { data: existingRows } = await supabase
      .from("push_notification_tokens")
      .select("id")
      .eq("user_id", userId)
      .eq("device_identifier", identifier)
      .order("created_at", { ascending: false })
      .limit(1);

    const existingId = existingRows?.[0]?.id;

    if (existingId) {
      let { data, error } = await supabase
        .from("push_notification_tokens")
        .update({ ...baseFields, token: tokenValue })
        .eq("id", existingId)
        .select("id");

      if (error && error.code === "23505") {
        // Another stale row of ours already owns this token - clear and retry
        await supabase
          .from("push_notification_tokens")
          .delete()
          .eq("user_id", userId)
          .eq("token", tokenValue)
          .neq("id", existingId);

        ({ data, error } = await supabase
          .from("push_notification_tokens")
          .update({ ...baseFields, token: tokenValue })
          .eq("id", existingId)
          .select("id"));
      }

      if (error) {
        throw new Error(`Failed to register device session: ${error.message}`);
      }

      if (!data || data.length === 0) {
        throw new Error("Failed to register device session: no rows updated");
      }

      return { success: true, token_id: existingId };
    }

    // No session for this device yet - insert a fresh one
    let { data, error } = await supabase
      .from("push_notification_tokens")
      .insert([{ user_id: userId, token: tokenValue, ...baseFields }])
      .select("id")
      .single();

    if (error && error.code === "23505") {
      await supabase
        .from("push_notification_tokens")
        .delete()
        .eq("user_id", userId)
        .eq("token", tokenValue);

      ({ data, error } = await supabase
        .from("push_notification_tokens")
        .insert([{ user_id: userId, token: tokenValue, ...baseFields }])
        .select("id")
        .single());
    }

    if (error || !data) {
      throw new Error(
        `Failed to register device session: ${error?.message ?? "no data returned"}`
      );
    }

    // Enforce the max active device sessions cap (evicts oldest if exceeded)
    await this.enforceSessionLimit(userId);

    return { success: true, token_id: data.id };
  }

  /**
   * Keeps active device sessions per account at or below
   * MAX_ACTIVE_DEVICE_SESSIONS. When the cap is exceeded, the oldest
   * sessions (by last_active_at) are deactivated first. The just-registered
   * session is never evicted because its last_active_at was just bumped.
   */
  private async enforceSessionLimit(userId: string): Promise<void> {
    try {
      const { data: activeRows } = await supabase
        .from("push_notification_tokens")
        .select("id")
        .eq("user_id", userId)
        .eq("is_active", true)
        .order("last_active_at", { ascending: true });

      const excess = (activeRows?.length ?? 0) - MAX_ACTIVE_DEVICE_SESSIONS;
      if (!activeRows || excess <= 0) {
        return;
      }

      const evictIds = activeRows.slice(0, excess).map((row) => row.id);
      const { error } = await supabase
        .from("push_notification_tokens")
        .update({ is_active: false })
        .in("id", evictIds);

      if (error) {
        console.error("Failed to evict oldest device sessions:", error);
      } else {
        console.log(
          `[NotificationsClient] Evicted ${excess} oldest device session(s) - limit of ${MAX_ACTIVE_DEVICE_SESSIONS} reached`
        );
      }
    } catch (error) {
      console.error("Error enforcing device session limit:", error);
    }
  }

  async getPushTokens(userId: string): Promise<PushNotificationToken[]> {
    const { data, error } = await supabase
      .from("push_notification_tokens")
      .select("*")
      .eq("user_id", userId)
      .eq("is_active", true);

    if (error) {
      throw new Error(`Failed to fetch push tokens: ${error.message}`);
    }

    return data || [];
  }

  async deactivatePushToken(tokenId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from("push_notification_tokens")
      .update({ is_active: false })
      .eq("id", tokenId)
      .eq("user_id", userId);

    if (error) {
      throw new Error(`Failed to deactivate push token: ${error.message}`);
    }
  }

  // ===== BATCH OPERATIONS =====

  async createBatchNotifications(
    request: NotificationBatchRequest
  ): Promise<NotificationBatchResponse> {
    const notifications = request.user_ids.map((userId) => ({
      user_id: userId,
      type: request.type,
      title: request.title,
      body: request.body,
      data: request.data,
      status: NotificationStatus.UNREAD,
    }));

    const { data, error } = await supabase
      .from("notifications")
      .insert(notifications)
      .select();

    if (error) {
      return {
        success_count: 0,
        failure_count: request.user_ids.length,
        failed_user_ids: request.user_ids,
      };
    }

    return {
      success_count: data.length,
      failure_count: request.user_ids.length - data.length,
      failed_user_ids: [],
    };
  }
}

export const notificationsClient = new NotificationsClient();
