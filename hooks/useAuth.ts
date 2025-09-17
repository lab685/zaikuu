import { router } from "expo-router";
import Toast from "react-native-toast-message";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAuthUser, getUserId, login, logout, register } from "@/clients/authClient";
import { LoginInteraction, RegisterInteraction } from "@/models/authModel";

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: LoginInteraction) => login(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Welcome back!",
      });
      router.push("/(s-tabs)/index");
    },
    onError: (error) => {
      console.error("Login error:", error);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: RegisterInteraction) => register(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Account created successfully!",
      });
      router.push("/(s-tabs)/index");
    },
    onError: (error) => {
      console.error("Register error:", error);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
    },
  });
}

export function useLogout() {
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Logged out successfully!",
      });
      router.replace("/login");
    },
    onError: (error) => {
      console.error("Logout error:", error);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
    },
  });
}

export function useGetAuthUser() {
  return useQuery({
    queryKey: ["authUser"],
    queryFn: getAuthUser,
  });
}


export  function useGetUserId() {
  return useQuery({
    queryKey: ["userId"],
    queryFn: getUserId,
  });
}