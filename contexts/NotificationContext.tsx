import InAppNotificationComponent from "@/components/InAppNotification";
import type { InAppNotification } from "@/models/notification";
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
    // Subscribe to in-app notifications from the notification service
    const unsubscribe = notificationService.addInAppNotificationListener(
      (notification) => {
        showNotification(notification);
      }
    );

    return unsubscribe;
  }, []);

  const showNotification = (notification: InAppNotification) => {
    setNotifications((prev) => {
      // Remove any existing notification with the same ID
      const filtered = prev.filter((n) => n.id !== notification.id);
      // Add the new notification at the beginning
      return [notification, ...filtered];
    });
  };

  const hideNotification = (id: string) => {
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
          top: 0,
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
