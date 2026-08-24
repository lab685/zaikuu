// ==================================================================
// OFFLINE ACTION HANDLERS
// Registers the replay logic for actions queued while offline.
// Without a registered handler, queued actions are kept and retried
// (never silently dropped) by OfflineManager.
// ==================================================================

import { ordersClient } from "@/api/orders/OrdersClient";
import { offlineManager } from "./offlineManager";

let registered = false;

export function registerDefaultOfflineActions(): void {
  if (registered) {
    return;
  }
  registered = true;

  // Matches useCreateOrder variables: { buyerId, data }
  offlineManager.registerOfflineActionHandler("CREATE_ORDER", async (data) => {
    await ordersClient.createOrder(data.buyerId, data.data);
  });

  // Matches useUpdateOrderStatus variables: { orderId, data }
  offlineManager.registerOfflineActionHandler(
    "UPDATE_ORDER_STATUS",
    async (data) => {
      await ordersClient.updateOrderStatus(data.orderId, data.data);
    }
  );
}
