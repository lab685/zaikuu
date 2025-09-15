// ==================================================================
// TEST NOTIFICATION UTILITIES
// ==================================================================

import { NotificationType } from "@/models/common";
import { notificationService } from "./notificationService";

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
      body: "Order #123456 - $25.99 from John Doe",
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
      sound: true,
    });
  },
};
