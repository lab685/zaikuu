import { ThemedText } from "@/components/ThemedText";
import { ThemeToggle } from "@/components/ThemeToggle";
import { View } from "react-native";

export function ProfileHeader() {
  return (
    <>
      {/* Theme Toggle Button */}
      <View className="absolute top-4 right-4 z-10">
        <ThemeToggle size={28} />
      </View>

      {/* Header */}
      <View className="px-4 pt-6 pb-6">
        <ThemedText type="title" className="mb-2">
          Profile
        </ThemedText>
        <ThemedText className="opacity-70">
          Manage your account and preferences
        </ThemedText>
      </View>
    </>
  );
}
