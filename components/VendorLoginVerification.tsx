import { useAuth } from "@/contexts/AuthContext";
import React from "react";
import { Alert, Pressable, Text, View } from "react-native";

export function VendorLoginVerification() {
  const { login, user, logout } = useAuth();

  const testVendorLogin = async () => {
    try {
      const success = await login("vendor@example.com", "vendor123");
      if (success) {
        Alert.alert(
          "✅ Vendor Login Test",
          "Vendor login successful! You should now see the vendor interface.",
          [{ text: "OK" }]
        );
      } else {
        Alert.alert(
          "❌ Vendor Login Test",
          "Vendor login failed. Check the credentials.",
          [{ text: "OK" }]
        );
      }
    } catch (error) {
      Alert.alert("❌ Error", `Login test failed: ${error}`, [{ text: "OK" }]);
    }
  };

  const testStudentLogin = async () => {
    try {
      const success = await login("john@example.com", "password123");
      if (success) {
        Alert.alert(
          "✅ Student Login Test",
          "Student login successful! You should now see the student interface.",
          [{ text: "OK" }]
        );
      } else {
        Alert.alert(
          "❌ Student Login Test",
          "Student login failed. Check the credentials.",
          [{ text: "OK" }]
        );
      }
    } catch (error) {
      Alert.alert("❌ Error", `Login test failed: ${error}`, [{ text: "OK" }]);
    }
  };

  return (
    <View className="p-4 bg-blue-100 border border-blue-300 rounded mb-4">
      <Text className="text-blue-800 font-bold text-lg mb-3">
        🧪 Login Verification Tests
      </Text>

      {user && (
        <View className="mb-3 p-3 bg-green-100 rounded">
          <Text className="text-green-800 font-semibold">
            Currently Logged In:
          </Text>
          <Text className="text-green-700">
            {user.first_name} {user.last_name} ({user.user_type})
          </Text>
          {user.vendor_business_name && (
            <Text className="text-green-700">
              Business: {user.vendor_business_name}
            </Text>
          )}
        </View>
      )}

      <View className="space-y-2">
        <Pressable
          onPress={testVendorLogin}
          className="bg-orange-500 px-4 py-3 rounded mb-2"
        >
          <Text className="text-white text-center font-semibold">
            🏪 Test Vendor Login
          </Text>
        </Pressable>

        <Pressable
          onPress={testStudentLogin}
          className="bg-blue-500 px-4 py-3 rounded mb-2"
        >
          <Text className="text-white text-center font-semibold">
            🎓 Test Student Login
          </Text>
        </Pressable>

        {user && (
          <Pressable onPress={logout} className="bg-gray-500 px-4 py-3 rounded">
            <Text className="text-white text-center font-semibold">
              🚪 Logout
            </Text>
          </Pressable>
        )}
      </View>

      <View className="mt-3 p-3 bg-yellow-100 rounded">
        <Text className="text-yellow-800 text-sm">
          Expected: Vendor login should show vendor tabs (Dashboard, Menu,
          Orders, Profile with store icon)
        </Text>
        <Text className="text-yellow-800 text-sm">
          Student login should show student tabs (Home, Explore, Orders, Profile
          with person icon)
        </Text>
      </View>
    </View>
  );
}
