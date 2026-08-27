// ==================================================================
// NOTIFICATIONS HOOKS WITH REALTIME
// ==================================================================

import { notificationsClient } from "@/api/notifications/NotificationsClient";
import { NotificationStatus } from "@/models/enums";
import type {
  CreateNotificationRequest,
  NotificationBatchRequest,
  NotificationSearchFilters,
  RegisterPushTokenRequest,
  UpdateNotificationPreferencesRequest,
  UpdateNotificationRequest,
} from "@/models/notificationsModels";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// ===== NOTIFICATIONS QUERIES =====

export function useNotifications(
  userId: string,
  filters?: NotificationSearchFilters
) {
  return useQuery({
    queryKey: ["notifications", userId, filters],
    queryFn: () => {
      return notificationsClient.getNotifications(userId, filters);
    },
    enabled: !!userId,
    staleTime: 30000, // 30 seconds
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
  // NOTE: Realtime subscription is now handled globally in useNotificationSetup
  // This hook only handles data fetching

  return useQuery({
    queryKey: ["notifications", "stats", userId],
    queryFn: () => {
      console.log(
        "[useNotificationStats] 📊 Fetching notification stats for user:",
        userId
      );
      return notificationsClient.getNotificationStats(userId);
    },
    enabled: !!userId,
  });
}

export function useUnreadNotifications(userId: string) {
  return useQuery({
    queryKey: ["notifications", userId, { status: NotificationStatus.UNREAD }],
    queryFn: () => {
      return notificationsClient.getNotifications(userId, {
        status: NotificationStatus.UNREAD, // FIX: Was incorrectly set to READ
      });
    },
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
