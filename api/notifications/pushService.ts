// ==================================================================
// PUSH NOTIFICATION SERVICE (SUPABASE FUNCTIONS)
// ==================================================================

import {
  SendPushNotificationRequest,
  SendPushNotificationResponse,
} from "@/models/notificationsModels";
import { NotificationType } from "@/models/enums";
import { supabase } from "@/utils/supabase";

export class PushNotificationService {
  /**
   * Send push notifications via Supabase Edge Function
   */
  static async sendPushNotifications(
    request: SendPushNotificationRequest
  ): Promise<SendPushNotificationResponse> {
    try {
      const { title, body, data, user_ids, tokens } = request;
      const userIds = new Set<string>(user_ids ?? []);

      if (tokens && tokens.length > 0) {
        const { data: tokenRows, error: tokenError } = await supabase
          .from("push_notification_tokens")
          .select("user_id")
          .in("token", tokens)
          .eq("is_active", true);

        if (tokenError) {
          throw new Error(
            `Failed to resolve push tokens: ${tokenError.message}`
          );
        }

        tokenRows?.forEach((row) => userIds.add(row.user_id));
      }

      if (userIds.size === 0) {
        return {
          success: false,
          error: "No target users",
        };
      }

      const type =
        typeof data?.type === "number"
          ? (data.type as NotificationType)
          : NotificationType.SYSTEM_ANNOUNCEMENT;

      const responses = await Promise.all(
        Array.from(userIds).map((user_id) =>
          supabase.functions.invoke("push", {
            body: { record: { user_id, title, body, type, data } },
          })
        )
      );

      const failed = responses.find((response) => response.error);
      if (failed?.error) {
        throw new Error(`Supabase function error: ${failed.error.message}`);
      }

      return {
        success: true,
        sent_count: responses.length,
      };
    } catch (error) {
      console.error("Failed to send push notifications:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Send push notification to specific users by user IDs
   */
  static async sendToUsers(
    userIds: string[],
    title: string,
    body: string,
    data?: Record<string, any>
  ): Promise<SendPushNotificationResponse> {
    return this.sendPushNotifications({
      user_ids: userIds,
      title,
      body,
      data,
    });
  }

  /**
   * Send push notification to specific tokens
   */
  static async sendToTokens(
    tokens: string[],
    title: string,
    body: string,
    data?: Record<string, any>
  ): Promise<SendPushNotificationResponse> {
    return this.sendPushNotifications({
      tokens,
      title,
      body,
      data,
    });
  }

  /**
   * Send push notification to all active users
   */
  static async sendToAllUsers(
    title: string,
    body: string,
    data?: Record<string, any>
  ): Promise<SendPushNotificationResponse> {
    try {
      // Get all active user IDs from the database
      const { data: users, error } = await supabase
        .from("push_notification_tokens")
        .select("user_id")
        .eq("is_active", true);

      if (error) {
        throw new Error(`Failed to fetch users: ${error.message}`);
      }

      const userIds = [...new Set(users?.map((u) => u.user_id) || [])];

      if (userIds.length === 0) {
        return {
          success: false,
          error: "No active users found",
        };
      }

      return this.sendToUsers(userIds, title, body, data);
    } catch (error) {
      console.error("Failed to send to all users:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Send order notification to a specific user
   */
  static async sendOrderNotification(
    userId: string,
    orderId: string,
    status: string,
    message?: string
  ): Promise<SendPushNotificationResponse> {
    const title = `Order ${status}`;
    const body =
      message || `Your order #${orderId} is now ${status.toLowerCase()}`;

    return this.sendToUsers([userId], title, body, {
      type:
        status === "confirmed"
          ? NotificationType.NEW_ORDER
          : NotificationType.ORDER_UPDATE,
      order_id: orderId,
      status,
    });
  }

  /**
   * Send chat message notification
   */
  static async sendChatNotification(
    userId: string,
    senderName: string,
    message: string,
    chatRoomId: string
  ): Promise<SendPushNotificationResponse> {
    const title = `New message from ${senderName}`;
    const body =
      message.length > 50 ? `${message.substring(0, 50)}...` : message;

    return this.sendToUsers([userId], title, body, {
      type: NotificationType.CHAT_MESSAGE,
      chat_room_id: chatRoomId,
      sender_name: senderName,
    });
  }

  /**
   * Send system announcement
   */
  static async sendSystemAnnouncement(
    title: string,
    message: string,
    targetUserIds?: string[]
  ): Promise<SendPushNotificationResponse> {
    const data = {
      type: NotificationType.SYSTEM_ANNOUNCEMENT,
      timestamp: new Date().toISOString(),
    };

    if (targetUserIds && targetUserIds.length > 0) {
      return this.sendToUsers(targetUserIds, title, message, data);
    } else {
      return this.sendToAllUsers(title, message, data);
    }
  }
}

// Export singleton instance
export const pushNotificationService = PushNotificationService;
