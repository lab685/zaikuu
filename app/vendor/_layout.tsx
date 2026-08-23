import { Stack } from "expo-router";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";

export default function VendorLayout() {
  return (
    // <SafeAreaView className="flex-1" edges={["top"]}>
    <Stack>
      <Stack.Screen name="[id]" options={{ headerShown: false }} />
      <Stack.Screen
        name="store-info"
        options={{
          title: "Store Information",
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="operating-hours"
        options={{
          title: "Operating Hours",
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="promotions"
        options={{
          title: "Promotions & Deals",
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="product-detail/[id]"
        options={{ headerShown: false }}
      />
    </Stack>
    // </SafeAreaView>
  );
}
