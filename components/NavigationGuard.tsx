import { useAuth } from "@/contexts/AuthContext";
import { UserType } from "@/models/common";
import { Redirect } from "expo-router";
import React from "react";
import { ActivityIndicator, View } from "react-native";

interface NavigationGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  allowedRoles?: UserType[];
  redirectTo?: string;
}

export function NavigationGuard({
  children,
  requireAuth = true,
  allowedRoles,
  redirectTo,
}: NavigationGuardProps) {
  const { user, isLoading, isAuthenticated } = useAuth();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Redirect to auth if authentication is required but user is not authenticated
  if (requireAuth && !isAuthenticated) {
    return <Redirect href="/auth/login" />;
  }

  // Redirect to auth if user is authenticated but doesn't have required role
  if (
    isAuthenticated &&
    user &&
    allowedRoles &&
    !allowedRoles.includes(user.user_type)
  ) {
    // Redirect to appropriate default screen based on user role
    const defaultRedirect =
      user.user_type === UserType.VENDOR
        ? "/(vendor-tabs)/dashboard"
        : "/(tabs)";
    return <Redirect href={redirectTo || defaultRedirect} />;
  }

  // Redirect unauthenticated users away from auth screens if they're already logged in
  if (!requireAuth && isAuthenticated && user) {
    const defaultRedirect =
      user.user_type === UserType.VENDOR
        ? "/(vendor-tabs)/dashboard"
        : "/(tabs)";
    return <Redirect href={redirectTo || defaultRedirect} />;
  }

  return <>{children}</>;
}
// Higher-order component for role-based access control
export function withRoleGuard<P extends object>(
  Component: React.ComponentType<P>,
  options: {
    requireAuth?: boolean;
    allowedRoles?: UserType[];
    redirectTo?: string;
  } = {}
) {
  return function GuardedComponent(props: P) {
    return (
      <NavigationGuard {...options}>
        <Component {...props} />
      </NavigationGuard>
    );
  };
}
