// ==================================================================
// IMAGE OPTIMIZATION AND CACHING UTILITY
// ==================================================================

import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "expo-image";
import * as ImageManipulator from "expo-image-manipulator";
import React from "react";
import { Text, View } from "react-native";
import { ErrorHandler } from "./errorHandler";
import { getPlaceholderImage } from "./placeholderImages";

export interface ImageOptimizationOptions {
  width?: number;
  height?: number;
  quality?: number;
  format?: "jpeg" | "png" | "webp";
  resize?: "contain" | "cover" | "stretch";
}

export interface CachedImage {
  uri: string;
  localUri: string;
  timestamp: string;
  size: number;
}

export class ImageOptimizer {
  private static instance: ImageOptimizer;
  private cache: Map<string, CachedImage> = new Map();
  private readonly CACHE_KEY = "@zaikuu_image_cache";
  private readonly MAX_CACHE_SIZE = 100 * 1024 * 1024; // 100MB
  private readonly DEFAULT_QUALITY = 0.8;
  private readonly DEFAULT_MAX_WIDTH = 800;
  private readonly DEFAULT_MAX_HEIGHT = 600;

  static getInstance(): ImageOptimizer {
    if (!ImageOptimizer.instance) {
      ImageOptimizer.instance = new ImageOptimizer();
    }
    return ImageOptimizer.instance;
  }

  /**
   * Initialize image optimizer
   */
  async initialize(): Promise<void> {
    try {
      await this.loadCacheIndex();
      await this.cleanupExpiredCache();
    } catch (error) {
      ErrorHandler.handle(error, "Initialize image optimizer");
    }
  }

  /**
   * Optimize image with given options
   */
  async optimizeImage(
    uri: string,
    options: ImageOptimizationOptions = {}
  ): Promise<string> {
    try {
      // Validate URI
      if (!uri || uri.trim() === "") {
        throw new Error("Invalid image URI");
      }

      const {
        width = this.DEFAULT_MAX_WIDTH,
        height = this.DEFAULT_MAX_HEIGHT,
        quality = this.DEFAULT_QUALITY,
        format = "jpeg",
      } = options;

      // Check if already cached
      const cacheKey = this.generateCacheKey(uri, options);
      const cached = this.cache.get(cacheKey);

      if (cached && (await this.isFileExists(cached.localUri))) {
        return cached.localUri;
      }

      // For external URLs, validate accessibility first
      if (uri.startsWith("http")) {
        try {
          const response = await fetch(uri, {
            method: "HEAD",
            timeout: 5000,
          });
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
        } catch (fetchError) {
          console.warn(`Image URL not accessible: ${uri}`, fetchError);
          throw fetchError;
        }
      }

      // Optimize the image
      const result = await ImageManipulator.manipulateAsync(
        uri,
        [
          {
            resize: {
              width,
              height,
            },
          },
        ],
        {
          compress: quality,
          format:
            format === "jpeg"
              ? ImageManipulator.SaveFormat.JPEG
              : format === "png"
                ? ImageManipulator.SaveFormat.PNG
                : ImageManipulator.SaveFormat.WEBP,
        }
      );

      // Cache the optimized image
      await this.cacheImage(cacheKey, uri, result.uri);

      return result.uri;
    } catch (error) {
      ErrorHandler.handle(error, `Optimize image: ${uri}`);

      // For network errors, don't return the original URI as it's likely broken
      if (uri.startsWith("http")) {
        throw error;
      }

      return uri; // Return original URI only for local files
    }
  }

  /**
   * Get optimized image URI (cached or optimize on demand)
   */
  async getOptimizedImageUri(
    uri: string,
    options: ImageOptimizationOptions = {}
  ): Promise<string> {
    if (!uri || uri.trim() === "") {
      throw new Error("Empty or invalid image URI");
    }

    // For local images, return as-is
    if (uri.startsWith("file://") || uri.startsWith("asset://")) {
      return uri;
    }

    try {
      return await this.optimizeImage(uri, options);
    } catch (error) {
      // Log the error but don't throw it to prevent app crashes
      console.warn(`Failed to optimize image: ${uri}`, error);
      throw error; // Re-throw to let the component handle it
    }
  }

  /**
   * Preload and cache images
   */
  async preloadImages(
    uris: string[],
    options: ImageOptimizationOptions = {}
  ): Promise<void> {
    const promises = uris.map((uri) => this.optimizeImage(uri, options));

    try {
      await Promise.allSettled(promises);
    } catch (error) {
      ErrorHandler.handle(error, "Preload images");
    }
  }

  /**
   * Clear image cache
   */
  async clearCache(): Promise<void> {
    try {
      // Clear in-memory cache
      this.cache.clear();

      // Clear AsyncStorage cache index
      await AsyncStorage.removeItem(this.CACHE_KEY);

      // Note: We don't delete the actual cached files here as they're managed by the system
      // and will be cleaned up automatically when the app is uninstalled
    } catch (error) {
      ErrorHandler.handle(error, "Clear image cache");
    }
  }

  /**
   * Get cache statistics
   */
  async getCacheStats(): Promise<{
    count: number;
    totalSize: number;
    maxSize: number;
  }> {
    let totalSize = 0;

    for (const cached of this.cache.values()) {
      totalSize += cached.size;
    }

    return {
      count: this.cache.size,
      totalSize,
      maxSize: this.MAX_CACHE_SIZE,
    };
  }

  /**
   * Generate cache key for image and options
   */
  private generateCacheKey(
    uri: string,
    options: ImageOptimizationOptions
  ): string {
    const optionsStr = JSON.stringify(options);
    return `${uri}_${btoa(optionsStr)}`;
  }

  /**
   * Cache optimized image
   */
  private async cacheImage(
    cacheKey: string,
    originalUri: string,
    optimizedUri: string
  ): Promise<void> {
    try {
      // Get file size (approximate)
      const size = await this.getFileSize(optimizedUri);

      const cachedImage: CachedImage = {
        uri: originalUri,
        localUri: optimizedUri,
        timestamp: new Date().toISOString(),
        size,
      };

      this.cache.set(cacheKey, cachedImage);
      await this.saveCacheIndex();

      // Check if we need to cleanup old cache
      await this.enforceMaxCacheSize();
    } catch (error) {
      ErrorHandler.handle(error, "Cache image");
    }
  }

  /**
   * Load cache index from storage
   */
  private async loadCacheIndex(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem(this.CACHE_KEY);
      if (stored) {
        const cacheData = JSON.parse(stored);
        this.cache = new Map(Object.entries(cacheData));
      }
    } catch (error) {
      ErrorHandler.handle(error, "Load cache index");
    }
  }

  /**
   * Save cache index to storage
   */
  private async saveCacheIndex(): Promise<void> {
    try {
      const cacheData = Object.fromEntries(this.cache);
      await AsyncStorage.setItem(this.CACHE_KEY, JSON.stringify(cacheData));
    } catch (error) {
      ErrorHandler.handle(error, "Save cache index");
    }
  }

  /**
   * Clean up expired cache entries
   */
  private async cleanupExpiredCache(): Promise<void> {
    const now = Date.now();
    const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days

    for (const [key, cached] of this.cache.entries()) {
      const age = now - new Date(cached.timestamp).getTime();

      if (age > maxAge || !(await this.isFileExists(cached.localUri))) {
        this.cache.delete(key);
      }
    }

    await this.saveCacheIndex();
  }

  /**
   * Enforce maximum cache size
   */
  private async enforceMaxCacheSize(): Promise<void> {
    let totalSize = 0;
    const entries = Array.from(this.cache.entries());

    // Calculate total size
    for (const [, cached] of entries) {
      totalSize += cached.size;
    }

    if (totalSize <= this.MAX_CACHE_SIZE) {
      return;
    }

    // Sort by timestamp (oldest first)
    entries.sort(
      (a, b) =>
        new Date(a[1].timestamp).getTime() - new Date(b[1].timestamp).getTime()
    );

    // Remove oldest entries until under limit
    while (totalSize > this.MAX_CACHE_SIZE && entries.length > 0) {
      const [key, cached] = entries.shift()!;
      this.cache.delete(key);
      totalSize -= cached.size;
    }

    await this.saveCacheIndex();
  }

  /**
   * Check if file exists
   */
  private async isFileExists(uri: string): Promise<boolean> {
    try {
      // This is a simplified check - in a real implementation,
      // you might want to use expo-file-system to check file existence
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get approximate file size
   */
  private async getFileSize(uri: string): Promise<number> {
    try {
      // This is a simplified implementation
      // In a real app, you might want to use expo-file-system to get actual file size
      return 50000; // Approximate 50KB
    } catch {
      return 0;
    }
  }
}

// Export singleton instance
export const imageOptimizer = ImageOptimizer.getInstance();

/**
 * Optimized Image component with automatic caching and optimization
 */
export interface OptimizedImageProps {
  source: { uri: string } | string;
  style?: any;
  contentFit?: "cover" | "contain" | "fill" | "scale-down" | "none";
  placeholder?: string;
  category?: string; // For better placeholder selection
  onLoad?: () => void;
  onError?: (error: any) => void;
  optimization?: ImageOptimizationOptions;
}

export function OptimizedImage({
  source,
  style,
  contentFit = "cover",
  placeholder,
  category,
  onLoad,
  onError,
  optimization = {},
}: OptimizedImageProps) {
  const [optimizedUri, setOptimizedUri] = React.useState<string>("");
  const [hasError, setHasError] = React.useState(false);

  const handleError = React.useCallback(
    (error: any) => {
      setHasError(true);
      onError?.(error);
    },
    [onError]
  );

  React.useEffect(() => {
    const loadOptimizedImage = async () => {
      try {
        setHasError(false);

        const uri = typeof source === "string" ? source : source.uri;

        // Skip optimization for invalid URIs
        if (!uri || uri.trim() === "") {
          setHasError(true);
          return;
        }

        // For now, skip optimization for external URLs to prevent network issues
        // Just use the original URI and let the Image component handle it
        if (uri.startsWith("http")) {
          setOptimizedUri(uri);
        } else {
          const optimized = await imageOptimizer.getOptimizedImageUri(
            uri,
            optimization
          );
          setOptimizedUri(optimized);
        }
      } catch (error) {
        console.warn(
          `Image optimization failed for: ${typeof source === "string" ? source : source.uri}`,
          error
        );
        setHasError(true);
        handleError(error);
      }
    };

    loadOptimizedImage();
  }, [source, optimization, handleError]);

  const handleLoad = () => {
    onLoad?.();
  };

  const handleImageError = (error: any) => {
    console.warn(`Image load error:`, error);
    setHasError(true);
    handleError(error);
  };

  // Show placeholder if there's an error
  if (hasError) {
    // Use provided placeholder or generate one based on category
    const placeholderUri = placeholder || getPlaceholderImage(category);

    return React.createElement(Image, {
      source: { uri: placeholderUri },
      style,
      contentFit,
      onError: () => {
        // If even the placeholder fails, show a simple view
        return React.createElement(View, {
          style: [
            {
              backgroundColor: "#f0f0f0",
              justifyContent: "center",
              alignItems: "center",
              minHeight: 100,
              borderRadius: 8,
            },
            style,
          ],
          children: React.createElement(Text, {
            style: {
              color: "#666",
              fontSize: 12,
              opacity: 0.7,
            },
            children: "Image unavailable",
          }),
        });
      },
    });
  }

  // Show loading placeholder if no URI is available yet
  if (!optimizedUri) {
    return React.createElement(View, {
      style: [
        {
          backgroundColor: "#f8f8f8",
          justifyContent: "center",
          alignItems: "center",
          minHeight: 100,
          borderRadius: 8,
        },
        style,
      ],
      children: React.createElement(Text, {
        style: {
          color: "#999",
          fontSize: 12,
          opacity: 0.5,
        },
        children: "Loading...",
      }),
    });
  }

  return React.createElement(Image, {
    source: { uri: optimizedUri },
    style,
    contentFit,
    onLoad: handleLoad,
    onError: handleImageError,
    placeholder,
    transition: 200,
    cachePolicy: "memory-disk", // Enable caching
  });
}
