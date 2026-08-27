import { useCurrentUser } from "@/hooks";
import { UserType } from "@/models/enums";
import { Redirect } from "expo-router";
import React from "react";
import { View, Text } from "react-native";

export function RoleBasedRouter() {
  const { data, isLoading } = useCurrentUser();
  const user = data?.user;

  console.log("user in index is: ", user);

  //TODO: make below screen better or add a splash screen here.
  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900">
        <Text className="text-gray-600 dark:text-gray-400">Loading...</Text>
      </View>
    );
  }
  // Always redirect to student interface (home page)
  // Authentication will be handled by withAuth HOC on individual screens
  if (user?.user_type === UserType.VENDOR) {
    return <Redirect href="/(vendor-tabs)/dashboard" />;
  }
  return <Redirect href="/(tabs)" />;
}
