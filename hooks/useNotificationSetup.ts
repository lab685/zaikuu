// ==================================================================
// NOTIFICATION SETUP HOOK
// ==================================================================

import { notificationService } from "@/utils/notificationService";
import { realtimeService } from "@/utils/realtimeService";
import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { Alert } from "react-native";
import { useLogout, useCurrentUser } from "./useAuth";
import { useRouter } from "expo-router";

export function useNotificationSetup() {
  const { data: currentUser } = useCurrentUser();
  const isAuthenticated = !!currentUser?.user;
  const user = currentUser?.user;
  const queryClient = useQueryClient();
  const router = useRouter();
  const { mutateAsync: logout } = useLogout();

  useEffect(() => {
    if (isAuthenticated && user?.user_id) {
      console.log(
        "[useNotificationSetup] 🚀 Initializing GLOBAL notification setup for user:",
        user.user_id
      );

      // Initialize notification service for the authenticated user
      notificationService.initialize(user.user_id).catch((error) => {
        console.error(
          "[useNotificationSetup] Failed to initialize notification service:",
          error
        );
      });

      // If this device's session is removed remotely ("Logged In Devices"
      // screen on another device), sign out here immediately.
      notificationService.setDeviceRevokedHandler(async () => {
        Alert.alert(
          "Session ended",
          "Your session on this device was removed. You will be signed out.",
          [
            {
              text: "OK",
              onPress: async () => {
                try {
                  await logout();
                } finally {
                  router.replace("/auth/login");
                }
              },
            },
          ]
        );
      });

      // Set up GLOBAL realtime subscription that persists across navigation
      console.log(
        "[useNotificationSetup] 🌐 Setting up GLOBAL realtime subscription"
      );
      const unsubscribeRealtime = realtimeService.subscribeToNotifications(
        user.user_id,
        async (payload: RealtimePostgresChangesPayload<any>) => {
          console.log("[useNotificationSetup] 🔔 GLOBAL REALTIME EVENT:", {
            eventType: payload.eventType,
            table: payload.table,
            new: payload.new,
            timestamp: new Date().toISOString(),
          });

          // Show in-app notification for INSERT events
          if (payload.eventType === "INSERT" && payload.new) {
            const notification = payload.new;
            console.log(
              "[useNotificationSetup] ✅ Processing global INSERT event:",
              notification.id
            );

            try {
              // Show in-app notification
              console.log(
                "[useNotificationSetup] 📱 Showing global in-app notification"
              );
              notificationService.handleInAppNotification({
                id: notification.id,
                type: notification.type,
                title: notification.title,
                body: notification.body,
                timestamp: notification.created_at,
                data: notification.data || {},
                autoHide: true,
                duration: 5000,
                onPress: () => {
                  router.push(`/notification/${notification.id}`);
                },
              });
            } catch (error) {
              console.error(
                "[useNotificationSetup] ❌ Error showing global in-app notification:",
                error
              );
            }
          }

          // Invalidate ALL notification-related queries globally
          console.log(
            "[useNotificationSetup] 🔄 Invalidating ALL notification queries globally"
          );
          try {
            await Promise.all([
              queryClient.invalidateQueries({
                queryKey: ["notifications"],
              }),
              queryClient.invalidateQueries({
                queryKey: ["notification-preferences"],
              }),
            ]);
            console.log(
              "[useNotificationSetup] ✅ Global queries invalidated successfully"
            );
          } catch (error) {
            console.error(
              "[useNotificationSetup] ❌ Error invalidating global queries:",
              error
            );
          }
        }
      );

      console.log(
        "[useNotificationSetup] ✅ Global notification setup complete"
      );

      // Cleanup function
      return () => {
        console.log(
          "[useNotificationSetup] 🧹 Cleaning up GLOBAL notification setup for user:",
          user.user_id
        );

        // Clear revocation handler first so no stale closure fires
        notificationService.setDeviceRevokedHandler(null);

        // Cleanup realtime subscription
        unsubscribeRealtime();

        // Cleanup notification service
        notificationService.cleanup().catch((error) => {
          console.error(
            "[useNotificationSetup] Failed to cleanup notification service:",
            error
          );
        });
      };
    } else {
      console.log(
        "[useNotificationSetup] Skipping initialization - user not authenticated"
      );
    }
  }, [isAuthenticated, user?.user_id, queryClient, logout, router]);

  // Return notification service methods for manual use if needed
  return {
    notificationService,
  };
}
