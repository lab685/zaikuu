import { Colors } from "@/constants/Colors";
import { useGetAuthUser } from "@/hooks/useAuth";
import { Redirect, router } from "expo-router";
import React from "react";
import { ActivityIndicator, useColorScheme, View } from "react-native";
import { ThemedText } from "../theme/ThemedText";
import { ThemedView } from "../theme/ThemedView";
import { Role } from "@/models/userModel";
import { useUserById } from "@/hooks/useUser";

export function withAuth<P extends object>(
  WrappedComponent: React.ComponentType<P>
) {
  return function AuthenticatedComponent(props: P) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];
    const {
      data: authUser,
      isLoading: isAuthLoading,
      isError: isAuthError,
    } = useGetAuthUser();
    const { data: profile, isLoading: isProfileLoading } = useUserById();
    const hasValidRole =
      profile?.role === Role.STUDENT || profile?.role === Role.VENDOR;

      console.log(isAuthLoading, isProfileLoading, authUser, profile, hasValidRole);

    if (isAuthLoading || isProfileLoading) {
      return (
        <ThemedView className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <ThemedText className="mt-4 text-center">
            Checking authentication...
          </ThemedText>
        </ThemedView>
      );
    }

    if (!authUser || isAuthError) {
      return (
        <ThemedView className="flex-1 justify-center items-center p-6">
          <ThemedText type="title" className="text-center mb-4">
            Authentication Required
          </ThemedText>
          <ThemedText className="text-center mb-6 opacity-70">
            Please log in to access this feature
          </ThemedText>
          <View className="bg-primary-500 px-6 py-3 rounded-lg">
            <ThemedText
              className="text-white font-semibold"
              onPress={() => router.push("/login")}
            >
              Go to Login
            </ThemedText>
          </View>
        </ThemedView>
      );
    }

    if (authUser && !hasValidRole) {
      return (
        <ThemedView className="flex-1 justify-center items-center p-6">
          <ThemedText type="title" className="text-center mb-4">
            Role Required
          </ThemedText>
          <ThemedText className="text-center mb-6 opacity-70">
            Please select your role to access this feature
          </ThemedText>
          <View className="bg-primary-500 px-6 py-3 rounded-lg">
            <ThemedText
              className="text-white font-semibold"
              onPress={() => router.push("/role")}
            >
              Go to Role Selection
            </ThemedText>
          </View>
        </ThemedView>
      );
    }

    return <WrappedComponent {...props} />;
  };
}
