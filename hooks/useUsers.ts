// ==================================================================
// USERS HOOKS
// ==================================================================

import { usersClient } from "@/api/users/client";
import type {
  AddFavoriteRequest,
  CreateDeliveryAddressRequest,
  UpdateDeliveryAddressRequest,
  UpdateProfileRequest,
  UploadProfileImageRequest,
} from "@/api/users/interfaces";
import { changeRole } from "@/clients/userClient";
import { UserType } from "@/models";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useUserProfile() {
  return useQuery({
    queryKey: ["users"],
    queryFn: () => usersClient.getProfile(),
  });
}

export function useChangeRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ role }: { role: UserType }) => changeRole(role),
    onSuccess: (data) => {
      queryClient.setQueryData(["user"], data);
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      data,
    }: {
      userId: string;
      data: UpdateProfileRequest;
    }) => usersClient.updateProfile(userId, data),
    onSuccess: (data) => {
      queryClient.setQueryData(["users", data.id], data);
      queryClient.invalidateQueries({ queryKey: ["users", data.id] });
    },
  });
}

export function useUploadProfileImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UploadProfileImageRequest) =>
      usersClient.uploadProfileImage(request),
    onSuccess: (imageUrl, variables) => {
      queryClient.invalidateQueries({ queryKey: ["users", variables.userId] });
    },
  });
}

export function useDeliveryAddresses(userId: string) {
  return useQuery({
    queryKey: ["users", userId, "addresses"],
    queryFn: () => usersClient.getDeliveryAddresses(userId),
    enabled: !!userId,
  });
}

export function useCreateDeliveryAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      data,
    }: {
      userId: string;
      data: CreateDeliveryAddressRequest;
    }) => usersClient.createDeliveryAddress(userId, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["users", data.user_id, "addresses"],
      });
    },
  });
}

export function useUpdateDeliveryAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      addressId,
      data,
    }: {
      addressId: string;
      data: UpdateDeliveryAddressRequest;
    }) => usersClient.updateDeliveryAddress(addressId, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["users", data.user_id, "addresses"],
      });
    },
  });
}

export function useDeleteDeliveryAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (addressId: string) =>
      usersClient.deleteDeliveryAddress(addressId),
    onSuccess: (_, addressId) => {
      // Invalidate all address queries since we don't have the user_id
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

export function useUserFavorites(userId: string) {
  return useQuery({
    queryKey: ["users", userId, "favorites"],
    queryFn: () => usersClient.getFavorites(userId),
    enabled: !!userId,
  });
}

export function useAddFavorite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      data,
    }: {
      userId: string;
      data: AddFavoriteRequest;
    }) => usersClient.addFavorite(userId, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["users", data.user_id, "favorites"],
      });
      // Also invalidate store/product queries to update favorite status
      if (data.store_id) {
        queryClient.invalidateQueries({ queryKey: ["stores", data.store_id] });
      }
      if (data.product_id) {
        queryClient.invalidateQueries({
          queryKey: ["products", data.product_id],
        });
      }
    },
  });
}

export function useRemoveFavorite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (favoriteId: string) => usersClient.removeFavorite(favoriteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["stores"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useIsFavorited(
  userId: string,
  storeId?: string,
  productId?: string
) {
  return useQuery({
    queryKey: ["users", userId, "favorites", "check", { storeId, productId }],
    queryFn: () => usersClient.isFavorited(userId, storeId, productId),
    enabled: !!userId && (!!storeId || !!productId),
  });
}

export function useUserStats(userId: string) {
  return useQuery({
    queryKey: ["users", userId, "stats"],
    queryFn: () => usersClient.getUserStats(userId),
    enabled: !!userId,
  });
}

export function useDeleteProfileImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => usersClient.deleteProfileImage(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: ["users", userId] });
    },
  });
}

// useValidateUserRole is exported from useAuth.ts to avoid duplication

export function useUpdateUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      status,
    }: {
      userId: string;
      status: import("@/models/common").UserStatus;
    }) => usersClient.updateUserStatus(userId, status),
    onSuccess: (data) => {
      queryClient.setQueryData(["users", data.id], data);
      queryClient.invalidateQueries({ queryKey: ["users", data.id] });
    },
  });
}

export function useVerifyUserEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => usersClient.verifyUserEmail(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: ["users", userId] });
    },
  });
}

export function useVerifyUserPhone() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => usersClient.verifyUserPhone(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: ["users", userId] });
    },
  });
}
