// ==================================================================
// TEST NOTIFICATION UTILITIES
// ==================================================================

import { NotificationType } from "@/models/enums";
import { notificationService } from "./notificationService";
import { pushNotificationService } from "@/api/notifications/pushService";

export const testNotifications = {
  // Test in-app notification
  showTestInAppNotification: () => {
    notificationService.showInAppNotification({
      id: `test-${Date.now()}`,
      type: NotificationType.SYSTEM_ANNOUNCEMENT,
      title: "Test Notification",
      body: "This is a test notification to verify the system is working correctly.",
      timestamp: new Date().toISOString(),
      autoHide: true,
      duration: 5000,
    });
  },

  // Test order notification
  showTestOrderNotification: () => {
    notificationService.showInAppNotification({
      id: `test-order-${Date.now()}`,
      type: NotificationType.NEW_ORDER,
      title: "New Order Received!",
      body: "Order #123456 - ₹25.99 from John Doe",
      timestamp: new Date().toISOString(),
      data: { order_id: "123456" },
      autoHide: true,
      duration: 6000,
    });
  },

  // Test chat notification
  showTestChatNotification: () => {
    notificationService.showInAppNotification({
      id: `test-chat-${Date.now()}`,
      type: NotificationType.CHAT_MESSAGE,
      title: "New Message",
      body: "You have a new message from a customer",
      timestamp: new Date().toISOString(),
      data: { chat_room_id: "chat123" },
      autoHide: true,
      duration: 4000,
    });
  },

  // Test local push notification
  showTestLocalNotification: async () => {
    await notificationService.sendLocalNotification({
      title: "Test Push Notification",
      body: "This is a test push notification",
      data: {
        type: NotificationType.SYSTEM_ANNOUNCEMENT,
        id: "test-push",
      },
    });
  },

  // Test Supabase push function
  testSupabasePushFunction: async (pushToken: string) => {
    try {
      const result = await pushNotificationService.sendToTokens(
        [pushToken],
        "Test from Supabase Function",
        "This notification was sent via Supabase Edge Function!",
        {
          type: NotificationType.SYSTEM_ANNOUNCEMENT,
          source: "supabase_function",
          timestamp: new Date().toISOString(),
        }
      );

      console.log("Supabase push result:", result);
      return result;
    } catch (error) {
      console.error("Supabase push test failed:", error);
      throw error;
    }
  },

  // Test system announcement to all users
  testSystemAnnouncement: async () => {
    try {
      const result = await pushNotificationService.sendSystemAnnouncement(
        "System Maintenance",
        "The app will be under maintenance from 2:00 AM to 4:00 AM UTC."
      );

      console.log("System announcement result:", result);
      return result;
    } catch (error) {
      console.error("System announcement test failed:", error);
      throw error;
    }
  },
};
