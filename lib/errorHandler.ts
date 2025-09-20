// ==================================================================
// COMPREHENSIVE ERROR HANDLING UTILITY
// ==================================================================

import { showErrorToast, showWarningToast } from "./toastUtils";

export interface AppError {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
  context?: string;
}

export enum ErrorCode {
  // Network errors
  NETWORK_ERROR = "NETWORK_ERROR",
  TIMEOUT_ERROR = "TIMEOUT_ERROR",
  OFFLINE_ERROR = "OFFLINE_ERROR",

  // Authentication errors
  AUTH_EXPIRED = "AUTH_EXPIRED",
  AUTH_INVALID = "AUTH_INVALID",
  AUTH_REQUIRED = "AUTH_REQUIRED",

  // API errors
  API_ERROR = "API_ERROR",
  VALIDATION_ERROR = "VALIDATION_ERROR",
  NOT_FOUND = "NOT_FOUND",
  FORBIDDEN = "FORBIDDEN",

  // App errors
  UNKNOWN_ERROR = "UNKNOWN_ERROR",
  STORAGE_ERROR = "STORAGE_ERROR",
  PERMISSION_ERROR = "PERMISSION_ERROR",
}

export class ErrorHandler {
  private static errorLog: AppError[] = [];
  private static maxLogSize = 100;

  /**
   * Handle and display error to user
   */
  static handle(error: any, context?: string): AppError {
    const appError = this.createAppError(error, context);
    this.logError(appError);
    this.displayError(appError);
    return appError;
  }

  /**
   * Create standardized app error
   */
  private static createAppError(error: any, context?: string): AppError {
    let code = ErrorCode.UNKNOWN_ERROR;
    let message = "An unexpected error occurred";
    let details = error;

    if (error?.message) {
      message = error.message;
    }

    // Categorize common errors
    if (error?.code === "NETWORK_ERROR" || error?.name === "NetworkError") {
      code = ErrorCode.NETWORK_ERROR;
      message =
        "Network connection failed. Please check your internet connection.";
    } else if (error?.code === "TIMEOUT" || error?.name === "TimeoutError") {
      code = ErrorCode.TIMEOUT_ERROR;
      message = "Request timed out. Please try again.";
    } else if (error?.code === "PGRST301" || error?.message?.includes("JWT")) {
      code = ErrorCode.AUTH_EXPIRED;
      message = "Your session has expired. Please sign in again.";
    } else if (error?.code === "PGRST116" || error?.status === 404) {
      code = ErrorCode.NOT_FOUND;
      message = "The requested resource was not found.";
    } else if (error?.status === 403) {
      code = ErrorCode.FORBIDDEN;
      message = "You don't have permission to perform this action.";
    } else if (error?.status >= 400 && error?.status < 500) {
      code = ErrorCode.VALIDATION_ERROR;
      message = error?.message || "Invalid request. Please check your input.";
    } else if (error?.status >= 500) {
      code = ErrorCode.API_ERROR;
      message = "Server error. Please try again later.";
    }

    return {
      code,
      message,
      details,
      timestamp: new Date().toISOString(),
      context,
    };
  }

  /**
   * Log error for debugging and analytics
   */
  private static logError(error: AppError): void {
    // Add to in-memory log
    this.errorLog.unshift(error);

    // Keep log size manageable
    if (this.errorLog.length > this.maxLogSize) {
      this.errorLog = this.errorLog.slice(0, this.maxLogSize);
    }

    // Console log for development
    if (__DEV__) {
      console.error(`[${error.code}] ${error.message}`, error.details);
    }

    // TODO: Send to analytics service in production
    // Analytics.logError(error);
  }

  /**
   * Display user-friendly error message
   */
  private static displayError(error: AppError): void {
    switch (error.code) {
      case ErrorCode.NETWORK_ERROR:
      case ErrorCode.OFFLINE_ERROR:
        showWarningToast("Connection Issue", error.message);
        break;

      case ErrorCode.AUTH_EXPIRED:
        showErrorToast("Session Expired", error.message);
        // TODO: Redirect to login
        break;

      case ErrorCode.VALIDATION_ERROR:
        showErrorToast("Invalid Input", error.message);
        break;

      case ErrorCode.NOT_FOUND:
        showErrorToast("Not Found", error.message);
        break;

      case ErrorCode.FORBIDDEN:
        showErrorToast("Access Denied", error.message);
        break;

      default:
        showErrorToast("Error", error.message);
    }
  }

  /**
   * Get recent errors for debugging
   */
  static getRecentErrors(): AppError[] {
    return [...this.errorLog];
  }

  /**
   * Clear error log
   */
  static clearErrors(): void {
    this.errorLog = [];
  }

  /**
   * Handle async operations with error handling
   */
  static async withErrorHandling<T>(
    operation: () => Promise<T>,
    context?: string
  ): Promise<T | null> {
    try {
      return await operation();
    } catch (error) {
      this.handle(error, context);
      return null;
    }
  }

  /**
   * Retry operation with exponential backoff
   */
  static async retry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    baseDelay: number = 1000,
    context?: string
  ): Promise<T | null> {
    let lastError: any;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;

        if (attempt === maxRetries) {
          this.handle(error, `${context} (after ${maxRetries} retries)`);
          return null;
        }

        // Exponential backoff
        const delay = baseDelay * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }

    return null;
  }
}

/**
 * Higher-order function for wrapping async functions with error handling
 */
export function withErrorHandler<T extends any[], R>(
  fn: (...args: T) => Promise<R>,
  context?: string
) {
  return async (...args: T): Promise<R | null> => {
    return ErrorHandler.withErrorHandling(() => fn(...args), context);
  };
}

/**
 * React Query error handler
 */
export function handleQueryError(error: any, context?: string): void {
  ErrorHandler.handle(error, context);
}
