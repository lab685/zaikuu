// ==================================================================
// USERS HOOKS
// ==================================================================

import { userQueries } from "@/api/users/queries";
import { UserStatus } from "@/models/enums";
import { CreateFavoriteRequest, CreateProfileRequest } from "@/models/request";
import type {
  CreateDeliveryAddressRequest,
  UpdateDeliveryAddressRequest,
  UpdateProfileRequest,
} from "@/models/usersModels";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useUserPublicProfile(userId: string | undefined | null) {
  return useQuery({
    queryKey: ["users", userId],
    queryFn: () => userQueries.getProfile(userId as string),
    enabled: Boolean(userId),
  });
}

export function useCreateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      data,
    }: {
      userId: string;
      data: CreateProfileRequest;
    }) => userQueries.createProfile(userId, data),
    onSuccess: (data) => {
      // queryClient.setQueryData(["users", data.id], data);
      queryClient.invalidateQueries({ queryKey: ["users", data.id] });
      queryClient.invalidateQueries({ queryKey: ["auth", "user"] });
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
    }) => userQueries.updateProfile(userId, data),
    onSuccess: (data) => {
      // queryClient.setQueryData(["users", data.id], data);
      queryClient.invalidateQueries({ queryKey: ["users", data.id] });
      queryClient.invalidateQueries({ queryKey: ["auth", "user"] });
    },
  });
}

export function useUploadProfileImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, file }: { userId: string; file: File }) =>
      userQueries.uploadProfileImage(userId, file),
    onSuccess: (imageUrl, variables) => {
      queryClient.invalidateQueries({ queryKey: ["users", variables.userId] });
      queryClient.invalidateQueries({ queryKey: ["auth", "user"] });
    },
  });
}

export function useDeliveryAddresses(userId: string | undefined | null) {
  return useQuery({
    queryKey: ["users", userId, "addresses"],
    queryFn: () => userQueries.getDeliveryAddresses(userId as string),
    enabled: Boolean(userId),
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
    }) => userQueries.createDeliveryAddress(userId, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["users", data.user_id, "addresses"],
      });
    },
    onError: (error) => {
      console.log("Error while creating delivery address: ", error);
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
    }) => userQueries.updateDeliveryAddress(addressId, data),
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
      userQueries.deleteDeliveryAddress(addressId),
    onSuccess: (_, addressId) => {
      // Invalidate all address queries since we don't have the user_id
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

export function useUserFavorites(userId: string) {
  return useQuery({
    queryKey: ["users", userId, "favorites"],
    queryFn: () => userQueries.getFavorites(userId),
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
      data: CreateFavoriteRequest;
    }) => userQueries.addFavorite(userId, data),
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
    mutationFn: (favoriteId: string) => userQueries.removeFavorite(favoriteId),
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
    queryFn: () => userQueries.isFavorited(userId, storeId, productId),
    enabled: !!userId && (!!storeId || !!productId),
  });
}

export function useUserStats(userId: string) {
  return useQuery({
    queryKey: ["users", userId, "stats"],
    queryFn: () => userQueries.getUserStats(userId),
    enabled: !!userId,
  });
}

export function useDeleteProfileImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => userQueries.deleteProfileImage(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: ["users", userId] });
    },
  });
}

// useValidateUserRole is exported from useAuth.ts to avoid duplication

export function useUpdateUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: UserStatus }) =>
      userQueries.updateUserStatus(userId, status),
    onSuccess: (data) => {
      queryClient.setQueryData(["users", data.user_id], data);
      queryClient.invalidateQueries({ queryKey: ["users", data.user_id] });
    },
  });
}

export function useVerifyUserEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => userQueries.verifyUserEmail(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: ["users", userId] });
    },
  });
}

export function useVerifyUserPhone() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => userQueries.verifyUserPhone(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: ["users", userId] });
    },
  });
}
