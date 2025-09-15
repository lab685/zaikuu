import { useUserProfile } from "@/hooks";
import { UserType } from "@/models/common";
import { Redirect } from "expo-router";
import React from "react";
import { ActivityIndicator, View } from "react-native";

export function RoleBasedRouter() {
  const { data: profile, isLoading } = useUserProfile();

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (profile && profile.user_type === UserType.VENDOR) {
    return <Redirect href="/(vendor-tabs)/dashboard" />;
  } else {
    return <Redirect href="/(tabs)" />;
  }
}
