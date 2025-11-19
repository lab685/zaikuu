// ==================================================================
// AUTH HOOKS
// ==================================================================

import { authClient } from "@/api/auth/client";
import {
  GoogleAuthRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
  RoleSelectionRequest,
  UpdatePasswordRequest,
} from "@/models/authModels";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useGoogleAuth() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: GoogleAuthRequest) =>
      authClient.signInWithGoogle(request),
    onSuccess: (data) => {
      queryClient.setQueryData(["auth", "user"], data.user);
      queryClient.setQueryData(["auth", "session"], data.session);
      // Don't store custom token, let Supabase handle session persistence
    },
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: LoginRequest) => authClient.signIn(request),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["auth", "user"] });
      queryClient.setQueryData(["auth", "session"], data.session);
      // Don't store custom token, let Supabase handle session persistence
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: RegisterRequest) => authClient.register(request),
    onSuccess: (data) => {
      console.log("logged in successfully: ", data);
      queryClient.invalidateQueries({ queryKey: ["auth", "user"] });
      queryClient.setQueryData(["auth", "session"], data.session);
      // Don't store custom token, let Supabase handle session persistence
    },
  });
}

// export function useRegister() {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: (request: RegisterRequest) => authClient.register(request),
//     onSuccess: (data) => {
//       queryClient.setQueryData(["auth", "user"], data.user);
//       queryClient.setQueryData(["auth", "session"], data.session);
//     },
//   });
// }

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
    onSuccess: async () => {
      // Clean up all realtime subscriptions
      const { realtimeService } = await import("@/utils/realtimeService");
      realtimeService.unsubscribeAll();

      // Clear all cached data
      queryClient.clear();

      console.log("[Auth] Logout complete - cleaned up realtime and cache");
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
    queryFn: async () => {
      try {
        return await authClient.getCurrentUser();
      } catch (error) {
        console.log("Error in useCurrentUser:", error);
        return { user: null, supabaseUser: null };
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false, // Don't retry on auth errors
  });
}
