// ==================================================================
// NOTIFICATIONS HOOKS WITH REALTIME
// ==================================================================

import { notificationsClient } from "@/api/notifications/client";
import { NotificationStatus } from "@/models";
import type {
  CreateNotificationRequest,
  NotificationBatchRequest,
  NotificationSearchFilters,
  RegisterPushTokenRequest,
  UpdateNotificationPreferencesRequest,
  UpdateNotificationRequest,
} from "@/models/notificationsModels";
import { realtimeService } from "@/utils/realtimeService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

// ===== NOTIFICATIONS QUERIES =====

export function useNotifications(
  userId: string,
  filters?: NotificationSearchFilters
) {
  const queryClient = useQueryClient();

  // Set up realtime subscription for new notifications
  useEffect(() => {
    if (!userId) return;

    const unsubscribe = realtimeService.subscribeToNotifications(
      userId,
      async (payload) => {
        console.log("[Realtime] New notification:", payload);

        // Show in-app notification when realtime update arrives
        if (payload.eventType === "INSERT" && payload.new) {
          const notification = payload.new;
          const { notificationService } = await import(
            "@/utils/notificationService"
          );

          // Create in-app notification
          notificationService.showInAppNotification({
            id: notification.id,
            type: notification.type,
            title: notification.title,
            body: notification.body,
            timestamp: notification.created_at,
            data: notification.data || {},
            autoHide: true,
            duration: 5000,
            onPress: () => {
              // Handle notification tap
              console.log("Notification tapped:", notification.id);
            },
          });
        }

        // Invalidate queries to refetch data
        queryClient.invalidateQueries({
          queryKey: ["notifications", userId],
        });
        queryClient.invalidateQueries({
          queryKey: ["notifications", "stats", userId],
        });
      }
    );

    return () => {
      unsubscribe();
    };
  }, [userId, queryClient]);

  return useQuery({
    queryKey: ["notifications", userId, filters],
    queryFn: () => notificationsClient.getNotifications(userId, filters),
    enabled: !!userId,
  });
}

export function useNotification(notificationId: string, userId: string) {
  return useQuery({
    queryKey: ["notifications", notificationId, userId],
    queryFn: () =>
      notificationsClient.getNotificationById(notificationId, userId),
    enabled: !!notificationId && !!userId,
  });
}

// Alias for better naming
export const useNotificationById = useNotification;

export function useNotificationStats(userId: string) {
  const queryClient = useQueryClient();

  // Set up realtime subscription for notification stats
  useEffect(() => {
    if (!userId) return;

    const unsubscribe = realtimeService.subscribeToNotifications(
      userId,
      (payload) => {
        // Update stats when new notifications arrive
        queryClient.invalidateQueries({
          queryKey: ["notifications", "stats", userId],
        });
      }
    );

    return () => {
      unsubscribe();
    };
  }, [userId, queryClient]);

  return useQuery({
    queryKey: ["notifications", "stats", userId],
    queryFn: () => notificationsClient.getNotificationStats(userId),
    enabled: !!userId,
  });
}

export function useUnreadNotifications(userId: string) {
  const queryClient = useQueryClient();

  // Set up realtime subscription for unread notifications
  useEffect(() => {
    if (!userId) return;

    // Subscribe to new notifications
    const unsubscribeNew = realtimeService.subscribeToNotifications(
      userId,
      (payload) => {
        queryClient.invalidateQueries({
          queryKey: ["notifications", userId, { status: "unread" }],
        });
      }
    );

    // Subscribe to notification updates (when marked as read)
    const unsubscribeUpdates = realtimeService.subscribeToNotificationUpdates(
      userId,
      (payload) => {
        queryClient.invalidateQueries({
          queryKey: ["notifications", userId, { status: "unread" }],
        });
      }
    );

    return () => {
      unsubscribeNew();
      unsubscribeUpdates();
    };
  }, [userId, queryClient]);

  return useQuery({
    queryKey: ["notifications", userId, { status: NotificationStatus.UNREAD }],
    queryFn: () =>
      notificationsClient.getNotifications(userId, {
        status: NotificationStatus.READ,
      }),
    enabled: !!userId,
  });
}

// ===== NOTIFICATION PREFERENCES =====

export function useNotificationPreferences(userId: string) {
  return useQuery({
    queryKey: ["notification-preferences", userId],
    queryFn: () => notificationsClient.getNotificationPreferences(userId),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useUpdateNotificationPreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      preferences,
    }: {
      userId: string;
      preferences: UpdateNotificationPreferencesRequest;
    }) =>
      notificationsClient.updateNotificationPreferences(userId, preferences),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(
        ["notification-preferences", variables.userId],
        data
      );
      queryClient.invalidateQueries({
        queryKey: ["notification-preferences", variables.userId],
      });
    },
  });
}

// ===== PUSH TOKENS =====

export function usePushTokens(userId: string) {
  return useQuery({
    queryKey: ["push-tokens", userId],
    queryFn: () => notificationsClient.getPushTokens(userId),
    enabled: !!userId,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useRegisterPushToken() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      tokenData,
    }: {
      userId: string;
      tokenData: RegisterPushTokenRequest;
    }) => notificationsClient.registerPushToken(userId, tokenData),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["push-tokens", variables.userId],
      });
    },
  });
}

export function useDeactivatePushToken() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ tokenId, userId }: { tokenId: string; userId: string }) =>
      notificationsClient.deactivatePushToken(tokenId, userId),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["push-tokens", variables.userId],
      });
    },
  });
}

// ===== NOTIFICATION MUTATIONS =====

export function useCreateNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateNotificationRequest) =>
      notificationsClient.createNotification(request),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["notifications", data.user_id],
      });
      queryClient.invalidateQueries({
        queryKey: ["notifications", "stats", data.user_id],
      });
    },
  });
}

export function useUpdateNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      notificationId,
      userId,
      data,
    }: {
      notificationId: string;
      userId: string;
      data: UpdateNotificationRequest;
    }) => notificationsClient.updateNotification(notificationId, userId, data),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(
        ["notifications", variables.notificationId, variables.userId],
        data
      );
      queryClient.invalidateQueries({
        queryKey: ["notifications", variables.userId],
      });
      queryClient.invalidateQueries({
        queryKey: ["notifications", "stats", variables.userId],
      });
    },
  });
}

export function useDeleteNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      notificationId,
      userId,
    }: {
      notificationId: string;
      userId: string;
    }) => notificationsClient.deleteNotification(notificationId, userId),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["notifications", variables.userId],
      });
      queryClient.invalidateQueries({
        queryKey: ["notifications", "stats", variables.userId],
      });
    },
  });
}

export function useMarkAllNotificationsAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => notificationsClient.markAllAsRead(userId),
    onSuccess: (data, userId) => {
      queryClient.invalidateQueries({
        queryKey: ["notifications", userId],
      });
      queryClient.invalidateQueries({
        queryKey: ["notifications", "stats", userId],
      });
    },
  });
}

export function useCreateBatchNotifications() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: NotificationBatchRequest) =>
      notificationsClient.createBatchNotifications(request),
    onSuccess: (data, variables) => {
      // Invalidate notifications for all affected users
      variables.user_ids.forEach((userId) => {
        queryClient.invalidateQueries({
          queryKey: ["notifications", userId],
        });
        queryClient.invalidateQueries({
          queryKey: ["notifications", "stats", userId],
        });
      });
    },
  });
}
