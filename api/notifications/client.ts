// ==================================================================
// NOTIFICATIONS API CLIENT
// ==================================================================

import { NotificationStatus } from "@/models";
import type {
  CreateNotificationRequest,
  Notification,
  NotificationBatchRequest,
  NotificationBatchResponse,
  NotificationPreferences,
  NotificationSearchFilters,
  NotificationStats,
  PushNotificationToken,
  RegisterPushTokenRequest,
  RegisterPushTokenResponse,
  UpdateNotificationPreferencesRequest,
  UpdateNotificationRequest,
} from "@/models/notificationsModels";
import { supabase } from "@/utils/supabase";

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
    const { data, error } = await supabase
      .from("notifications")
      .select("status")
      .eq("user_id", userId);

    if (error) {
      throw new Error(`Failed to fetch notification stats: ${error.message}`);
    }

    const stats = {
      total_notifications: data.length,
      unread_count: data.filter((n) => n.status === NotificationStatus.UNREAD)
        .length,
      read_count: data.filter((n) => n.status === NotificationStatus.READ)
        .length,
      archived_count: data.filter(
        (n) => n.status === NotificationStatus.ARCHIVED
      ).length,
    };

    return stats;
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
        .eq("id", existingToken.id);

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
        .eq("id", existingToken.id);

      return {
        success: true,
        token_id: existingToken.id,
      };
    }

    // Token doesn't exist, create new one
    // Only deactivate OTHER tokens (not this one) for this user and platform
    await supabase
      .from("push_notification_tokens")
      .update({ is_active: false })
      .eq("user_id", userId)
      .eq("platform", request.platform)
      .neq("token", request.token); // Don't deactivate the token we're about to create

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

  // ===== REAL-TIME SUBSCRIPTIONS =====

  subscribeToNotifications(
    userId: string,
    callback: (notification: Notification) => void
  ) {
    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          callback(payload.new as Notification);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }
}

export const notificationsClient = new NotificationsClient();
