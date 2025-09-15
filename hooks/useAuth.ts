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
import { UserType } from "@/models";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import Toast from "react-native-toast-message";

export function useGoogleAuth() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: GoogleAuthRequest) =>
      authClient.signInWithGoogle(request),
    onSuccess: (data) => {
      queryClient.setQueryData(["auth", "user"], data.user);
      queryClient.setQueryData(["auth", "session"], data.session);
    },
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: LoginRequest) => authClient.signIn(request),
    onSuccess: (data) => {
      // queryClient.setQueryData(["auth", "user"], data.user);
      // queryClient.setQueryData(["auth", "session"], data.session);
      queryClient.invalidateQueries({ queryKey: ["authUser", "profile"] });
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Welcome back!",
      });
      router.push("/");
    },
    onError: (error) => {
      console.error("Login error:", error);
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: RegisterRequest) => authClient.register(request),
    onSuccess: (data) => {
      // queryClient.setQueryData(["auth", "user"], data.user);
      // queryClient.setQueryData(["auth", "session"], {
      //   access_token: data.access_token,
      //   refresh_token: data.refresh_token,
      //   expires_at: data.expires_at,
      // });
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Account created successfully!",
      });
    },
    onError: (error) => {
      console.error("Register error:", error);
    },
  });
}

export function useGetAuthUser() {
  return useQuery({
    queryKey: ["authUser"],
    queryFn: authClient.getAuthUser,
    staleTime: 5 * 60 * 1000, // 5 minutes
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

  return useMutation({
    mutationFn: () => authClient.signOut(),
    onSuccess: () => {
      queryClient.clear();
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
