import InAppNotificationComponent from "@/components/InAppNotification";
import { InAppNotification } from "@/models/utility";
import { notificationService } from "@/utils/notificationService";
import React, { createContext, useContext, useEffect, useState } from "react";
import { View } from "react-native";

interface NotificationContextType {
  showNotification: (notification: InAppNotification) => void;
  hideNotification: (id: string) => void;
  clearAllNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined
);

export function NotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);

  useEffect(() => {
    console.log(
      "[NotificationContext] Setting up in-app notification listener"
    );

    // Subscribe to in-app notifications from the notification service
    const unsubscribe = notificationService.addInAppNotificationListener(
      (notification) => {
        console.log("[NotificationContext] 🔔 Received in-app notification:", {
          id: notification.id,
          type: notification.type,
          title: notification.title,
        });
        showNotification(notification);
      }
    );

    console.log(
      "[NotificationContext] In-app notification listener registered"
    );

    return () => {
      console.log(
        "[NotificationContext] Cleaning up in-app notification listener"
      );
      unsubscribe();
    };
  }, []);

  const showNotification = (notification: InAppNotification) => {
    console.log("[NotificationContext] Showing notification:", notification.id);
    setNotifications((prev) => {
      // Remove any existing notification with the same ID
      const filtered = prev.filter((n) => n.id !== notification.id);
      // Add the new notification at the beginning
      const updated = [notification, ...filtered];
      console.log(
        "[NotificationContext] Total visible notifications:",
        updated.length
      );
      return updated;
    });
  };

  const hideNotification = (id: string) => {
    console.log("[NotificationContext] Hiding notification:", id);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const value = {
    showNotification,
    hideNotification,
    clearAllNotifications,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}

      {/* Render in-app notifications */}
      <View
        style={{
          position: "absolute",
          top: 80,
          left: 0,
          right: 0,
          zIndex: 1000,
        }}
      >
        {notifications.map((notification, index) => (
          <View
            key={notification.id}
            style={{
              transform: [{ translateY: index * 80 }], // Stack notifications
            }}
          >
            <InAppNotificationComponent
              notification={notification}
              onDismiss={() => hideNotification(notification.id)}
              onPress={notification.onPress}
            />
          </View>
        ))}
      </View>
    </NotificationContext.Provider>
  );
}

export function useNotificationContext() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error(
      "useNotificationContext must be used within a NotificationProvider"
    );
  }
  return context;
}
