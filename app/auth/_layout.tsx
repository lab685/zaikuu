import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="forgetpassword" />
      <Stack.Screen name="verifycode" />
      <Stack.Screen name="role-selection" />
    </Stack>
  );
}
