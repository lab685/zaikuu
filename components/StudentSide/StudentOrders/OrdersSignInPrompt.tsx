import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function OrdersSignInPrompt() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1 justify-center items-center px-4">
        <Ionicons name="receipt-outline" size={64} color={colors.text} />
        <ThemedText type="title" className="mt-4 mb-2 text-center">
          Sign in to view your orders
        </ThemedText>
        <ThemedText className="text-center opacity-70 mb-6">
          Please sign in to track your orders and view order history
        </ThemedText>
        <TouchableOpacity
          onPress={() => router.push("/auth/login")}
          className="bg-primary-500 px-8 py-3 rounded-2xl"
        >
          <ThemedText className="text-white font-semibold">Sign In</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    </SafeAreaView>
  );
}
