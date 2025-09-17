import { useCurrentUser, useLogout } from "@/hooks";
import { UserType } from "@/models";
import { showInfoToast } from "@/utils/toastUtils";
import React from "react";
import { Pressable, Text, View } from "react-native";

export function RoleSwitcherTest() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const { mutateAsync: logout } = useLogout();

  const handleRoleSwitch = () => {
    showInfoToast(
      "Switch Role",
      "This would simulate switching between student and vendor roles. In a real app, this would be handled through proper authentication flow."
    );
    // For now, just logout to simulate role switching
    setTimeout(() => logout(), 2000);
  };

  if (!user) return null;

  return (
    <View className="p-4 bg-blue-100 border border-blue-300 rounded mb-4">
      <Text className="text-blue-800 font-semibold mb-2">
        Role Switcher Test
      </Text>
      <Text className="text-blue-700 mb-3">
        Current Role:{" "}
        {user.user_type === UserType.VENDOR ? "Vendor" : "Student"}
      </Text>
      <Pressable
        onPress={handleRoleSwitch}
        className="bg-blue-500 px-4 py-2 rounded"
      >
        <Text className="text-white text-center font-semibold">
          Test Role Switch
        </Text>
      </Pressable>
    </View>
  );
}
