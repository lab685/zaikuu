import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useGetToken } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { router } from "expo-router";
import React from "react";
import { ActivityIndicator, View } from "react-native";

export function withAuth<P extends object>(
  WrappedComponent: React.ComponentType<P>
) {
  return function AuthenticatedComponent(props: P) {
    const { authState: isAuthenticated, isLoadingToken: isLoading } =
      useGetToken();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];

    if (isLoading) {
      // Loading state
      return (
        <ThemedView className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <ThemedText className="mt-4 text-center">
            Checking authentication...
          </ThemedText>
        </ThemedView>
      );
    }

    if (!isAuthenticated) {
      // Not authenticated - redirect to login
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
              onPress={() => router.push("/auth/login")}
            >
              Go to Login
            </ThemedText>
          </View>
        </ThemedView>
      );
    }

    // Authenticated - render the wrapped component
    return <WrappedComponent {...props} />;
  };
}
