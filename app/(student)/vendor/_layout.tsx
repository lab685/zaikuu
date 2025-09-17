import { Stack } from "expo-router";
import React from "react";

export default function VendorLayout() {
  return (
      <Stack>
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
      </Stack>
  );
}
