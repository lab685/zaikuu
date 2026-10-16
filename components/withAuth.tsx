// components/withAuth.tsx
// Higher-order component for authentication protection

import { useCurrentUser } from "@/hooks";
import { UserType } from "@/models/enums";
import { Href, useRouter } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface WithAuthOptions {
  requireAuth?: boolean;
  allowedRoles?: UserType[];
  fallbackComponent?: React.ComponentType;
  /** Must be a real app route, so a typo'd path is caught at compile time. */
  redirectTo?: Href;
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
    const { data, isLoading, isFetching } = useCurrentUser();
    const router = useRouter();
    const user = data?.user;
    console.log("user is with auth: ", data, user);

    // `isFetching && !user` covers the window immediately after sign-in: the
    // login mutation only invalidates ["auth","user"], so the query is already
    // refetching while its cached data still says "no user". Judging auth from
    // that stale value flashes "Authentication Required" over the screen the
    // user just signed into, so hold on the loading state instead. An
    // established user is unaffected, so background refetches never blank out.
    if (isLoading || (isFetching && !user)) {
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
            You don&apos;t have permission to access this feature.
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