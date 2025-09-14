// ==================================================================
// OFFLINE SUPPORT AND DATA CACHING MANAGER
// ==================================================================

import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { QueryClient } from "@tanstack/react-query";
import { ErrorHandler } from "./errorHandler";
import { showInfoToast, showWarningToast } from "./toastUtils";

export interface OfflineAction {
  id: string;
  type: string;
  data: any;
  timestamp: string;
  retryCount: number;
  maxRetries: number;
}

export interface CacheConfig {
  key: string;
  data: any;
  timestamp: string;
  ttl: number; // Time to live in milliseconds
}

export class OfflineManager {
  private static instance: OfflineManager;
  private isOnline: boolean = true;
  private queryClient: QueryClient | null = null;
  private offlineActions: OfflineAction[] = [];
  private listeners: ((isOnline: boolean) => void)[] = [];

  private readonly OFFLINE_ACTIONS_KEY = "@zaikuu_offline_actions";
  private readonly CACHE_PREFIX = "@zaikuu_cache_";
  private readonly MAX_CACHE_SIZE = 50; // Maximum number of cached items

  static getInstance(): OfflineManager {
    if (!OfflineManager.instance) {
      OfflineManager.instance = new OfflineManager();
    }
    return OfflineManager.instance;
  }

  /**
   * Initialize offline manager
   */
  async initialize(queryClient: QueryClient): Promise<void> {
    this.queryClient = queryClient;

    // Load offline actions from storage
    await this.loadOfflineActions();

    // Set up network listener
    NetInfo.addEventListener((state) => {
      const wasOnline = this.isOnline;
      this.isOnline = state.isConnected ?? false;

      if (wasOnline !== this.isOnline) {
        this.handleNetworkChange(this.isOnline);
      }
    });

    // Get initial network state
    const netInfo = await NetInfo.fetch();
    this.isOnline = netInfo.isConnected ?? false;

    if (!this.isOnline) {
      showWarningToast(
        "Offline Mode",
        "You're currently offline. Some features may be limited."
      );
    }
  }

  /**
   * Check if device is online
   */
  isDeviceOnline(): boolean {
    return this.isOnline;
  }

  /**
   * Add network status listener
   */
  addNetworkListener(listener: (isOnline: boolean) => void): () => void {
    this.listeners.push(listener);

    // Return unsubscribe function
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  /**
   * Handle network status change
   */
  private handleNetworkChange(isOnline: boolean): void {
    if (isOnline) {
      showInfoToast("Back Online", "Connection restored. Syncing data...");
      this.syncOfflineActions();
    } else {
      showWarningToast(
        "Gone Offline",
        "You're now offline. Changes will be synced when connection is restored."
      );
    }

    // Notify listeners
    this.listeners.forEach((listener) => listener(isOnline));
  }

  /**
   * Queue action for offline execution
   */
  async queueOfflineAction(
    type: string,
    data: any,
    maxRetries: number = 3
  ): Promise<void> {
    const action: OfflineAction = {
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      data,
      timestamp: new Date().toISOString(),
      retryCount: 0,
      maxRetries,
    };

    this.offlineActions.push(action);
    await this.saveOfflineActions();

    if (this.isOnline) {
      // If we're online, try to execute immediately
      this.syncOfflineActions();
    }
  }

  /**
   * Sync offline actions when back online
   */
  private async syncOfflineActions(): Promise<void> {
    if (!this.isOnline || this.offlineActions.length === 0) {
      return;
    }

    const actionsToSync = [...this.offlineActions];

    for (const action of actionsToSync) {
      try {
        await this.executeOfflineAction(action);

        // Remove successful action
        this.offlineActions = this.offlineActions.filter(
          (a) => a.id !== action.id
        );
      } catch (error) {
        action.retryCount++;

        if (action.retryCount >= action.maxRetries) {
          // Remove failed action after max retries
          this.offlineActions = this.offlineActions.filter(
            (a) => a.id !== action.id
          );
          ErrorHandler.handle(
            error,
            `Offline action sync failed: ${action.type}`
          );
        }
      }
    }

    await this.saveOfflineActions();

    // Invalidate queries to refresh data
    if (this.queryClient) {
      this.queryClient.invalidateQueries();
    }
  }

  /**
   * Execute offline action
   */
  private async executeOfflineAction(action: OfflineAction): Promise<void> {
    // This would be implemented based on your specific action types
    // For now, we'll just log the action
    console.log(`Executing offline action: ${action.type}`, action.data);

    // TODO: Implement specific action handlers
    // switch (action.type) {
    //   case 'CREATE_ORDER':
    //     await ordersClient.createOrder(action.data.buyerId, action.data.orderData);
    //     break;
    //   case 'UPDATE_ORDER_STATUS':
    //     await ordersClient.updateOrderStatus(action.data.orderId, action.data.status);
    //     break;
    //   // Add more action types as needed
    // }
  }

  /**
   * Cache data with TTL
   */
  async cacheData(
    key: string,
    data: any,
    ttlMinutes: number = 60
  ): Promise<void> {
    try {
      const cacheItem: CacheConfig = {
        key,
        data,
        timestamp: new Date().toISOString(),
        ttl: ttlMinutes * 60 * 1000, // Convert to milliseconds
      };

      await AsyncStorage.setItem(
        `${this.CACHE_PREFIX}${key}`,
        JSON.stringify(cacheItem)
      );

      // Clean up old cache items
      await this.cleanupCache();
    } catch (error) {
      ErrorHandler.handle(error, "Cache data");
    }
  }

  /**
   * Get cached data
   */
  async getCachedData<T>(key: string): Promise<T | null> {
    try {
      const cached = await AsyncStorage.getItem(`${this.CACHE_PREFIX}${key}`);

      if (!cached) {
        return null;
      }

      const cacheItem: CacheConfig = JSON.parse(cached);
      const now = Date.now();
      const cacheTime = new Date(cacheItem.timestamp).getTime();

      // Check if cache is still valid
      if (now - cacheTime > cacheItem.ttl) {
        // Cache expired, remove it
        await AsyncStorage.removeItem(`${this.CACHE_PREFIX}${key}`);
        return null;
      }

      return cacheItem.data as T;
    } catch (error) {
      ErrorHandler.handle(error, "Get cached data");
      return null;
    }
  }

  /**
   * Clear specific cache
   */
  async clearCache(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(`${this.CACHE_PREFIX}${key}`);
    } catch (error) {
      ErrorHandler.handle(error, "Clear cache");
    }
  }

  /**
   * Clear all cache
   */
  async clearAllCache(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter((key) => key.startsWith(this.CACHE_PREFIX));
      await AsyncStorage.multiRemove(cacheKeys);
    } catch (error) {
      ErrorHandler.handle(error, "Clear all cache");
    }
  }

  /**
   * Clean up expired cache items
   */
  private async cleanupCache(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter((key) => key.startsWith(this.CACHE_PREFIX));

      if (cacheKeys.length <= this.MAX_CACHE_SIZE) {
        return;
      }

      // Get all cache items with timestamps
      const cacheItems: { key: string; timestamp: number }[] = [];

      for (const key of cacheKeys) {
        const cached = await AsyncStorage.getItem(key);
        if (cached) {
          const cacheItem: CacheConfig = JSON.parse(cached);
          cacheItems.push({
            key,
            timestamp: new Date(cacheItem.timestamp).getTime(),
          });
        }
      }

      // Sort by timestamp (oldest first)
      cacheItems.sort((a, b) => a.timestamp - b.timestamp);

      // Remove oldest items if we exceed max size
      const itemsToRemove = cacheItems.slice(
        0,
        cacheItems.length - this.MAX_CACHE_SIZE
      );
      const keysToRemove = itemsToRemove.map((item) => item.key);

      if (keysToRemove.length > 0) {
        await AsyncStorage.multiRemove(keysToRemove);
      }
    } catch (error) {
      ErrorHandler.handle(error, "Cleanup cache");
    }
  }

  /**
   * Load offline actions from storage
   */
  private async loadOfflineActions(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem(this.OFFLINE_ACTIONS_KEY);
      if (stored) {
        this.offlineActions = JSON.parse(stored);
      }
    } catch (error) {
      ErrorHandler.handle(error, "Load offline actions");
    }
  }

  /**
   * Save offline actions to storage
   */
  private async saveOfflineActions(): Promise<void> {
    try {
      await AsyncStorage.setItem(
        this.OFFLINE_ACTIONS_KEY,
        JSON.stringify(this.offlineActions)
      );
    } catch (error) {
      ErrorHandler.handle(error, "Save offline actions");
    }
  }

  /**
   * Get pending offline actions count
   */
  getPendingActionsCount(): number {
    return this.offlineActions.length;
  }

  /**
   * Get cache size info
   */
  async getCacheInfo(): Promise<{ count: number; totalSize: number }> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter((key) => key.startsWith(this.CACHE_PREFIX));

      let totalSize = 0;
      for (const key of cacheKeys) {
        const item = await AsyncStorage.getItem(key);
        if (item) {
          totalSize += item.length;
        }
      }

      return {
        count: cacheKeys.length,
        totalSize,
      };
    } catch (error) {
      ErrorHandler.handle(error, "Get cache info");
      return { count: 0, totalSize: 0 };
    }
  }
}

// Export singleton instance
export const offlineManager = OfflineManager.getInstance();
