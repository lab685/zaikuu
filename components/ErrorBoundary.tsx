// ==================================================================
// ERROR BOUNDARY COMPONENT
// ==================================================================

import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { ErrorHandler } from "@/utils/errorHandler";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { ThemedText } from "./ThemedText";
import { ThemedView } from "./ThemedView";

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{
    error: Error;
    resetError: () => void;
  }>;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log the error
    ErrorHandler.handle(error, "React Error Boundary");

    this.setState({
      error,
      errorInfo,
    });
  }

  resetError = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        const FallbackComponent = this.props.fallback;
        return (
          <FallbackComponent
            error={this.state.error!}
            resetError={this.resetError}
          />
        );
      }

      return (
        <DefaultErrorFallback
          error={this.state.error!}
          resetError={this.resetError}
        />
      );
    }

    return this.props.children;
  }
}

/**
 * Default error fallback component
 */
interface DefaultErrorFallbackProps {
  error: Error;
  resetError: () => void;
}

function DefaultErrorFallback({
  error,
  resetError,
}: DefaultErrorFallbackProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <ThemedView className="flex-1 justify-center items-center p-6">
      <View className="items-center max-w-sm">
        {/* Error Icon */}
        <View
          className="w-20 h-20 rounded-full items-center justify-center mb-6"
          style={{ backgroundColor: colors.error + "20" }}
        >
          <Text style={{ fontSize: 32 }}>💥</Text>
        </View>

        {/* Error Title */}
        <ThemedText type="title" className="text-center mb-3">
          Oops! Something went wrong
        </ThemedText>

        {/* Error Message */}
        <ThemedText className="text-center opacity-70 mb-6 leading-6">
          We encountered an unexpected error. Don't worry, we've been notified
          and are working on a fix.
        </ThemedText>

        {/* Error Details (Development only) */}
        {__DEV__ && (
          <View className="mb-6 p-4 rounded-lg bg-gray-100 dark:bg-gray-800 w-full">
            <ThemedText className="text-xs font-mono">
              {error.message}
            </ThemedText>
          </View>
        )}

        {/* Action Buttons */}
        <View className="flex-row space-x-3">
          <TouchableOpacity
            onPress={resetError}
            className="px-6 py-3 rounded-full"
            style={{ backgroundColor: colors.primary }}
          >
            <ThemedText style={{ color: "white" }} className="font-semibold">
              Try Again
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              // TODO: Navigate to home or restart app
              resetError();
            }}
            className="px-6 py-3 rounded-full border"
            style={{ borderColor: colors.border }}
          >
            <ThemedText style={{ color: colors.text }}>Go Home</ThemedText>
          </TouchableOpacity>
        </View>
      </View>
    </ThemedView>
  );
}

/**
 * Hook for handling errors in functional components
 */
export function useErrorHandler() {
  const [error, setError] = React.useState<Error | null>(null);

  const resetError = React.useCallback(() => {
    setError(null);
  }, []);

  const handleError = React.useCallback((error: Error) => {
    ErrorHandler.handle(error, "Component Error");
    setError(error);
  }, []);

  // Throw error to be caught by error boundary
  if (error) {
    throw error;
  }

  return { handleError, resetError };
}

/**
 * Higher-order component for wrapping components with error boundary
 */
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  fallback?: React.ComponentType<{
    error: Error;
    resetError: () => void;
  }>
) {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary fallback={fallback}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;

  return WrappedComponent;
}
