// ==================================================================
// AUTH HOOKS
// ==================================================================

import { authClient } from "@/api/auth/client";
import type {
  CreateUserProfileRequest,
  GoogleAuthRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
  RoleSelectionRequest,
  UpdatePasswordRequest,
} from "@/api/auth/interfaces";
import { getItemWithExpiry, setItemWithExpiry } from "@/helpers/auth-helpers";
import { UserType } from "@/models";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useGoogleAuth() {
  const queryClient = useQueryClient();
  const { handleSetToken } = useGetToken();

  return useMutation({
    mutationFn: (request: GoogleAuthRequest) =>
      authClient.signInWithGoogle(request),
    onSuccess: (data) => {
      queryClient.setQueryData(["auth", "user"], data.user);
      queryClient.setQueryData(["auth", "session"], data.session);
      handleSetToken(data.session.access_token);
    },
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const { handleSetToken } = useGetToken();

  return useMutation({
    mutationFn: (request: LoginRequest) => authClient.signIn(request),
    onSuccess: (data) => {
      queryClient.setQueryData(["auth", "user"], data.user);
      queryClient.setQueryData(["auth", "session"], data.session);
      handleSetToken(data.session.access_token);
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: RegisterRequest) => authClient.register(request),
    onSuccess: (data) => {
      queryClient.setQueryData(["auth", "user"], data.user);
      queryClient.setQueryData(["auth", "session"], data.session);
    },
  });
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: RoleSelectionRequest) =>
      authClient.updateUserRole(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth", "user"] });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const { handleDestroyToken } = useGetToken();

  return useMutation({
    mutationFn: () => authClient.signOut(),
    onSuccess: () => {
      queryClient.clear();
      handleDestroyToken();
    },
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (request: ResetPasswordRequest) =>
      authClient.resetPassword(request),
  });
}

export function useUpdatePassword() {
  return useMutation({
    mutationFn: (request: UpdatePasswordRequest) =>
      authClient.updatePassword(request),
  });
}

export function useCurrentSession() {
  return useQuery({
    queryKey: ["auth", "session"],
    queryFn: () => authClient.getCurrentSession(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useCurrentUser() {
  return useQuery({
    queryKey: ["auth", "user"],
    queryFn: () => authClient.getCurrentUser(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useCreateUserProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateUserProfileRequest) =>
      authClient.createUserProfile(request),
    onSuccess: (data) => {
      queryClient.setQueryData(["auth", "user"], data);
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

export function useValidateUserRole() {
  return useMutation({
    mutationFn: ({
      userId,
      userType,
    }: {
      userId: string;
      userType: UserType;
    }) => authClient.validateUserRole(userId, userType),
  });
}

export const useGetToken = () => {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    // Here using customQuery would lead to a circular dependency as handling events in BB requires these hooks
    queryFn: () => getItemWithExpiry("token"),
    queryKey: ["token"],
  });
  const { mutateAsync, isPending } = useMutation({
    // Here using customMutation would lead to a circular dependency as handling events in BB requires these hooks
    mutationFn: ({ token }: { token: string }) =>
      setItemWithExpiry("token", token, 60),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["token"] });
    },
  });
  const { mutateAsync: handleDestroyToken, isPending: isTokenRemovalPending } =
    useMutation({
      // Here using customMutation would lead to a circular dependency as handling events in BB requires these hooks
      mutationFn: () => AsyncStorage.removeItem("token"),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["token"] });
      },
    });
  return {
    handleSetToken: (token: string) => mutateAsync({ token }),
    token: data,
    pendingUpdateToken: isPending,
    isLoadingToken: isLoading,
    authState: Boolean(data),
    handleDestroyToken,
    isTokenRemovalPending,
  };
};
