import { Redirect } from "expo-router";
import React from "react";

export function RoleBasedRouter() {
  // Always redirect to student interface (home page)
  // Authentication will be handled by withAuth HOC on individual screens
  return <Redirect href="/(tabs)" />;
}
