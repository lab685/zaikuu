import { useCurrentUser, useGetToken } from "@/hooks";
import { UserType } from "@/models";
import React from "react";
import { Text, View } from "react-native";

export function RoleBasedNavigationTest() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const { authState: isAuthenticated } = useGetToken();

  if (!isAuthenticated || !user) {
    return (
      <View className="p-4 bg-red-100 border border-red-300 rounded">
        <Text className="text-red-800 font-semibold">
          Not Authenticated - Should redirect to login
        </Text>
      </View>
    );
  }

  return (
    <View className="p-4 bg-green-100 border border-green-300 rounded">
      <Text className="text-green-800 font-semibold">
        Authenticated User: {user.first_name} {user.last_name}
      </Text>
      <Text className="text-green-700">
        Role: {user.user_type === UserType.VENDOR ? "Vendor" : "Student"}
      </Text>
      <Text className="text-green-700">
        Expected Interface:{" "}
        {user.user_type === UserType.VENDOR ? "Vendor Tabs" : "Student Tabs"}
      </Text>
    </View>
  );
}
