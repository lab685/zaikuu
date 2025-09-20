import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getUserById, getUserByUserId, updateUser } from "@/clients/userClient";
import Toast from "react-native-toast-message";
import { UserUpdateInteraction } from "@/models/userModel";

export function useUserById() {
  return useQuery({
    queryKey: ["user"],
    queryFn: getUserById,
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      request,
    }: {
      userId: string;
      request: UserUpdateInteraction;
    }) => updateUser(userId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "User updated successfully!",
      });
    },
    onError: (error) => {
      console.error("User update error:", error);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
    },
  });
}

export function useGetUserByUserId(userId: string) {
  return useQuery({
    queryKey: ["user", userId],
    queryFn: () => getUserByUserId(userId),
    enabled: Boolean(userId),
  });
}

export function useGetUserRole() {
  return useQuery({
    queryKey: ["userRole"],
    queryFn: getUserById,
  });
}