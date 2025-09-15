import { Stack } from "expo-router";
import React from "react";

export default function SupportLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="chat" />
    </Stack>
  );
}
