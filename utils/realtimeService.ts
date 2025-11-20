// ==================================================================
// REALTIME SERVICE - Centralized Supabase Realtime Management
// ==================================================================

import { supabase } from "@/utils/supabase";
import type {
  RealtimeChannel,
  RealtimePostgresChangesPayload,
} from "@supabase/supabase-js";

type ChannelCallback = (payload: RealtimePostgresChangesPayload<any>) => void;

/**
 * Centralized service for managing Supabase Realtime subscriptions
 * Handles connection lifecycle, reconnection, and cleanup
 */
class RealtimeService {
  private channels: Map<string, RealtimeChannel> = new Map();
  private callbacks: Map<string, Set<ChannelCallback>> = new Map();

  /**
   * Subscribe to order updates for a vendor
   */
  subscribeToVendorOrders(
    vendorId: string,
    callback: ChannelCallback
  ): () => void {
    const channelKey = `vendor-orders-${vendorId}`;
    return this.subscribe(
      channelKey,
      {
        event: "*",
        schema: "public",
        table: "orders",
        filter: `seller_id=eq.${vendorId}`,
      },
      callback
    );
  }

  /**
   * Subscribe to order updates for a buyer
   */
  subscribeToBuyerOrders(
    buyerId: string,
    callback: ChannelCallback
  ): () => void {
    const channelKey = `buyer-orders-${buyerId}`;
    return this.subscribe(
      channelKey,
      {
        event: "*",
        schema: "public",
        table: "orders",
        filter: `buyer_id=eq.${buyerId}`,
      },
      callback
    );
  }

  /**
   * Subscribe to specific order status changes
   */
  subscribeToOrderStatus(
    orderId: string,
    callback: ChannelCallback
  ): () => void {
    const channelKey = `order-status-${orderId}`;
    return this.subscribe(
      channelKey,
      {
        event: "*",
        schema: "public",
        table: "orders",
        filter: `id=eq.${orderId}`,
      },
      callback
    );
  }

  /**
   * Subscribe to notifications for a user
   */
  subscribeToNotifications(
    userId: string,
    callback: ChannelCallback
  ): () => void {
    const channelKey = `notifications-${userId}`;
    return this.subscribe(
      channelKey,
      {
        event: "INSERT",
        schema: "public",
        table: "notifications",
        filter: `user_id=eq.${userId}`,
      },
      callback
    );
  }

  /**
   * Subscribe to notification updates (read status, etc.)
   */
  subscribeToNotificationUpdates(
    userId: string,
    callback: ChannelCallback
  ): () => void {
    const channelKey = `notification-updates-${userId}`;
    return this.subscribe(
      channelKey,
      {
        event: "UPDATE",
        schema: "public",
        table: "notifications",
        filter: `user_id=eq.${userId}`,
      },
      callback
    );
  }

  /**
   * Subscribe to product availability changes
   */
  subscribeToProductAvailability(
    storeId: string,
    callback: ChannelCallback
  ): () => void {
    const channelKey = `product-availability-${storeId}`;
    return this.subscribe(
      channelKey,
      {
        event: "UPDATE",
        schema: "public",
        table: "products",
        filter: `store_id=eq.${storeId}`,
      },
      callback
    );
  }

  /**
   * Subscribe to store status changes (open/closed)
   */
  subscribeToStoreStatus(
    storeId: string,
    callback: ChannelCallback
  ): () => void {
    const channelKey = `store-status-${storeId}`;
    return this.subscribe(
      channelKey,
      {
        event: "UPDATE",
        schema: "public",
        table: "stores",
        filter: `id=eq.${storeId}`,
      },
      callback
    );
  }

  /**
   * Subscribe to chat messages
   */
  subscribeToChatMessages(
    chatRoomId: string,
    callback: ChannelCallback
  ): () => void {
    const channelKey = `chat-${chatRoomId}`;
    return this.subscribe(
      channelKey,
      {
        event: "INSERT",
        schema: "public",
        table: "chat_messages",
        filter: `chat_room_id=eq.${chatRoomId}`,
      },
      callback
    );
  }

  /**
   * Generic subscribe method - handles channel creation and callback management
   */
  private subscribe(
    channelKey: string,
    config: {
      event: string;
      schema: string;
      table: string;
      filter: string;
    },
    callback: ChannelCallback
  ): () => void {
    // Get or create channel
    let channel = this.channels.get(channelKey);

    if (!channel) {
      channel = supabase.channel(channelKey);
      this.channels.set(channelKey, channel);
      this.callbacks.set(channelKey, new Set());

      // Set up the postgres changes listener
      (channel as any)
        .on(
          "postgres_changes",
          config,
          (payload: RealtimePostgresChangesPayload<any>) => {
            console.log(
              `[RealtimeService] 🔔 Received event on channel ${channelKey}:`,
              {
                eventType: payload.eventType,
                table: payload.table,
                schema: payload.schema,
                new: payload.new,
                old: payload.old,
              }
            );

            // Call all registered callbacks for this channel
            const callbacks = this.callbacks.get(channelKey);
            if (callbacks) {
              callbacks.forEach((cb) => {
                try {
                  cb(payload);
                } catch (error) {
                  console.error(
                    `[RealtimeService] Error in callback for ${channelKey}:`,
                    error
                  );
                }
              });
            } else {
              console.warn(
                `[RealtimeService] No callbacks registered for ${channelKey}`
              );
            }
          }
        )
        .subscribe();
    } else {
      console.log(`[RealtimeService] Reusing existing channel: ${channelKey}`);
    }

    // Add callback to the set
    const callbacks = this.callbacks.get(channelKey);
    if (callbacks) {
      callbacks.add(callback);
    }

    // Return unsubscribe function
    return () => {
      console.log(`[RealtimeService] Unsubscribe called for ${channelKey}`);
      const callbacks = this.callbacks.get(channelKey);
      if (callbacks) {
        callbacks.delete(callback);

        // If no more callbacks, remove the channel
        if (callbacks.size === 0) {
          const channel = this.channels.get(channelKey);
          if (channel) {
            supabase.removeChannel(channel);
            this.channels.delete(channelKey);
            this.callbacks.delete(channelKey);
            console.log(`[RealtimeService] 🗑️ Removed channel ${channelKey}`);
          }
        }
      }
    };
  }

  /**
   * Unsubscribe from all channels (useful for cleanup on logout)
   */
  unsubscribeAll(): void {
    this.channels.forEach((channel, key) => {
      supabase.removeChannel(channel);
      console.log(`[Realtime] Removed channel ${key}`);
    });
    this.channels.clear();
    this.callbacks.clear();
  }

  /**
   * Get connection status for debugging
   */
  getStatus(): {
    activeChannels: number;
    channels: string[];
  } {
    return {
      activeChannels: this.channels.size,
      channels: Array.from(this.channels.keys()),
    };
  }
}

export const realtimeService = new RealtimeService();
