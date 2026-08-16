// components/withAuth.tsx
// Higher-order component for authentication protection

import { useCurrentUser } from "@/hooks";
import { UserType } from "@/models/enums";
import { useRouter } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface WithAuthOptions {
  requireAuth?: boolean;
  allowedRoles?: UserType[];
  fallbackComponent?: React.ComponentType;
  redirectTo?: string;
}

export function withAuth<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: WithAuthOptions = {}
) {
  const {
    requireAuth = true,
    allowedRoles,
    fallbackComponent: FallbackComponent,
    redirectTo = "/auth/login",
  } = options;

  return function AuthenticatedComponent(props: P) {
    const { data, isLoading } = useCurrentUser();
    const router = useRouter();
    const user = data?.user;
    console.log("user is with auth: ", data, user);

    // Show loading while checking authentication
    if (isLoading) {
      return (
        <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900">
          <Text className="text-gray-600 dark:text-gray-400">Loading...</Text>
        </View>
      );
    }

    // Check authentication requirement
    if (requireAuth && !user) {
      if (FallbackComponent) {
        return <FallbackComponent />;
      }

      return (
        <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900 p-6">
          <Text className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4 text-center">
            Authentication Required
          </Text>
          <Text className="text-gray-600 dark:text-gray-400 mb-6 text-center">
            You need to sign in to access this feature.
          </Text>
          <TouchableOpacity
            onPress={() => router.push(redirectTo)}
            className="bg-blue-500 px-6 py-3 rounded-lg"
          >
            <Text className="text-white font-semibold">Sign In</Text>
          </TouchableOpacity>
        </View>
      );
    }

    // Check role requirements
    if (allowedRoles && user && !allowedRoles.includes(user.user_type)) {
      if (FallbackComponent) {
        return <FallbackComponent />;
      }

      return (
        <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900 p-6">
          <Text className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4 text-center">
            Access Restricted
          </Text>
          <Text className="text-gray-600 dark:text-gray-400 mb-6 text-center">
            You don't have permission to access this feature.
          </Text>
          <TouchableOpacity
            onPress={() => router.back()}
            className="bg-gray-500 px-6 py-3 rounded-lg"
          >
            <Text className="text-white font-semibold">Go Back</Text>
          </TouchableOpacity>
        </View>
      );
    }

    // User is authenticated and authorized, render the component
    return <WrappedComponent {...props} />;
  };
}

// Convenience HOCs for common use cases
export const withStudentAuth = <P extends object>(
  WrappedComponent: React.ComponentType<P>
) =>
  withAuth(WrappedComponent, {
    requireAuth: true,
    allowedRoles: [UserType.STUDENT],
  });

export const withVendorAuth = <P extends object>(
  WrappedComponent: React.ComponentType<P>
) =>
  withAuth(WrappedComponent, {
    requireAuth: true,
    allowedRoles: [UserType.VENDOR],
  });

export const withOptionalAuth = <P extends object>(
  WrappedComponent: React.ComponentType<P>
) =>
  withAuth(WrappedComponent, {
    requireAuth: false,
  });

// Hook version for use within components
export function useAuthGuard(options: WithAuthOptions = {}) {
  const { data, isLoading } = useCurrentUser();
  const router = useRouter();
  const user = data?.user;

  const {
    requireAuth = true,
    allowedRoles,
    redirectTo = "/auth/login",
  } = options;

  const isAuthenticated = !!user;
  const isAuthorized =
    !allowedRoles || (user && allowedRoles.includes(user.user_type));
  const canAccess = (!requireAuth || isAuthenticated) && isAuthorized;

  const redirectToLogin = () => {
    router.push(redirectTo);
  };

  const redirectBack = () => {
    router.back();
  };

  return {
    user,
    isLoading,
    isAuthenticated,
    isAuthorized,
    canAccess,
    redirectToLogin,
    redirectBack,
  };
}
