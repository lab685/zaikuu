// api/notifications/queries.ts
// Notification related database operations

import {
  CreateNotificationRequest,
  MarkNotificationReadRequest,
  Notification,
  PushNotificationToken,
  RegisterPushTokenRequest,
  UpdateNotificationPreferencesRequest,
  UpdateNotificationRequest,
} from "@/models";
import { NotificationPreference } from "@/models/database";
import { supabase } from "@/utils/supabase";
import { TABLES } from "../../constants/constants";

export const notificationQueries = {
  // Get notifications for user
  async getNotifications(
    userId: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<Notification[]> {
    const { data, error } = await supabase
      .from(TABLES.NOTIFICATIONS)
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;
    return data || [];
  },

  // Create notification
  async createNotification(
    notification: CreateNotificationRequest
  ): Promise<Notification> {
    const { data, error } = await supabase
      .from(TABLES.NOTIFICATIONS)
      .insert({
        ...notification,
        status: 0, // UNREAD
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Update notification
  async updateNotification(
    notificationId: string,
    updates: UpdateNotificationRequest
  ): Promise<Notification> {
    const { data, error } = await supabase
      .from(TABLES.NOTIFICATIONS)
      .update(updates)
      .eq("id", notificationId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Mark notifications as read
  async markNotificationsAsRead(
    request: MarkNotificationReadRequest
  ): Promise<void> {
    const { error } = await supabase
      .from(TABLES.NOTIFICATIONS)
      .update({
        status: 1, // READ
        read_at: new Date().toISOString(),
      })
      .in("id", request.notification_ids);

    if (error) throw error;
  },

  // Mark all notifications as read for user
  async markAllNotificationsAsRead(userId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.NOTIFICATIONS)
      .update({
        status: 1, // READ
        read_at: new Date().toISOString(),
      })
      .eq("user_id", userId)
      .eq("status", 0); // Only unread ones

    if (error) throw error;
  },

  // Get unread notification count
  async getUnreadNotificationCount(userId: string): Promise<number> {
    const { count, error } = await supabase
      .from(TABLES.NOTIFICATIONS)
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("status", 0); // UNREAD

    if (error) throw error;
    return count || 0;
  },

  // Delete notification
  async deleteNotification(notificationId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.NOTIFICATIONS)
      .delete()
      .eq("id", notificationId);

    if (error) throw error;
  },

  // Notification preferences
  async getNotificationPreferences(
    userId: string
  ): Promise<NotificationPreference | null> {
    const { data, error } = await supabase
      .from(TABLES.NOTIFICATION_PREFERENCES)
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error && error.code !== "PGRST116") throw error; // PGRST116 is "not found"
    return data;
  },

  async updateNotificationPreferences(
    userId: string,
    preferences: UpdateNotificationPreferencesRequest
  ): Promise<NotificationPreference> {
    const { data, error } = await supabase
      .from(TABLES.NOTIFICATION_PREFERENCES)
      .upsert({ ...preferences, user_id: userId })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Push notification tokens
  async registerPushToken(
    userId: string,
    tokenRequest: RegisterPushTokenRequest
  ): Promise<PushNotificationToken> {
    // Check if this exact token already exists
    const { data: existingToken } = await supabase
      .from(TABLES.PUSH_NOTIFICATION_TOKENS)
      .select("*")
      .eq("user_id", userId)
      .eq("token", tokenRequest.token)
      .single();

    // If token already exists and is active, just update last_active_at
    if (existingToken && existingToken.is_active) {
      const { data, error } = await supabase
        .from(TABLES.PUSH_NOTIFICATION_TOKENS)
        .update({ last_active_at: new Date().toISOString() })
        .eq("id", existingToken.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    }

    // If token exists but is inactive, reactivate it
    if (existingToken && !existingToken.is_active) {
      const { data, error } = await supabase
        .from(TABLES.PUSH_NOTIFICATION_TOKENS)
        .update({
          is_active: true,
          last_active_at: new Date().toISOString(),
        })
        .eq("id", existingToken.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    }

    // Token doesn't exist, create new one
    // Only deactivate OTHER tokens (not this one) for this user and platform
    await supabase
      .from(TABLES.PUSH_NOTIFICATION_TOKENS)
      .update({ is_active: false })
      .eq("user_id", userId)
      .eq("platform", tokenRequest.platform)
      .neq("token", tokenRequest.token);

    const { data, error } = await supabase
      .from(TABLES.PUSH_NOTIFICATION_TOKENS)
      .insert({
        user_id: userId,
        token: tokenRequest.token,
        platform: tokenRequest.platform,
        is_active: true,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getPushTokens(userId: string): Promise<PushNotificationToken[]> {
    const { data, error } = await supabase
      .from(TABLES.PUSH_NOTIFICATION_TOKENS)
      .select("*")
      .eq("user_id", userId)
      .eq("is_active", true);

    if (error) throw error;
    return data || [];
  },

  async deactivatePushToken(tokenId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.PUSH_NOTIFICATION_TOKENS)
      .update({ is_active: false })
      .eq("id", tokenId);

    if (error) throw error;
  },

  // Bulk notification operations
  async createBulkNotifications(
    notifications: CreateNotificationRequest[]
  ): Promise<Notification[]> {
    const { data, error } = await supabase
      .from(TABLES.NOTIFICATIONS)
      .insert(notifications.map((n) => ({ ...n, status: 0 })))
      .select();

    if (error) throw error;
    return data || [];
  },

  async getNotificationsByType(
    userId: string,
    type: number
  ): Promise<Notification[]> {
    const { data, error } = await supabase
      .from(TABLES.NOTIFICATIONS)
      .select("*")
      .eq("user_id", userId)
      .eq("type", type)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },
};
