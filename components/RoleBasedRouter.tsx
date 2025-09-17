import { useCurrentUser, useGetToken } from "@/hooks";
import { UserType } from "@/models/common";
import { Redirect } from "expo-router";
import React from "react";
import { ActivityIndicator, View } from "react-native";

export function RoleBasedRouter() {
  const { data, isLoading } = useCurrentUser();
  const user = data?.user;
  const { authState: isAuthenticated } = useGetToken();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated || !user) {
    return <Redirect href="/auth/login" />;
  }

  // Redirect based on user role
  if (user.user_type === UserType.VENDOR) {
    return <Redirect href="/(vendor-tabs)/dashboard" />;
  } else {
    return <Redirect href="/(tabs)" />;
  }
}
