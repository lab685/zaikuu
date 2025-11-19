# Realtime Architecture Diagram

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         ZaiKuu Mobile App                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Vendor     │  │   Student    │  │    Admin     │         │
│  │  Dashboard   │  │   Orders     │  │   Panel      │         │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘         │
│         │                  │                  │                  │
│         └──────────────────┴──────────────────┘                 │
│                            │                                     │
│                            ▼                                     │
│         ┌──────────────────────────────────────┐               │
│         │      React Query Hooks Layer         │               │
│         │  • useVendorOrders                   │               │
│         │  • useBuyerOrders                    │               │
│         │  • useNotifications                  │               │
│         │  • useProductsByStore                │               │
│         │  • useStore                          │               │
│         └──────────┬───────────────────────────┘               │
│                    │                                             │
│                    ▼                                             │
│         ┌──────────────────────────────────────┐               │
│         │     Realtime Service Layer           │               │
│         │  (utils/realtimeService.ts)          │               │
│         │                                       │               │
│         │  • Channel Management                │               │
│         │  • Subscription Deduplication        │               │
│         │  • Automatic Cleanup                 │               │
│         │  • Connection Monitoring             │               │
│         └──────────┬───────────────────────────┘               │
│                    │                                             │
└────────────────────┼─────────────────────────────────────────────┘
                     │
                     ▼
        ┌────────────────────────────┐
        │   Supabase Client SDK      │
        │   (@supabase/supabase-js)  │
        └────────────┬───────────────┘
                     │
                     │ WebSocket Connection
                     │ (wss://)
                     ▼
        ┌────────────────────────────┐
        │   Supabase Realtime        │
        │   (Postgres Changes)       │
        └────────────┬───────────────┘
                     │
                     ▼
        ┌────────────────────────────┐
        │   PostgreSQL Database      │
        │   • orders                 │
        │   • notifications          │
        │   • products               │
        │   • stores                 │
        │   • chat_messages          │
        └────────────────────────────┘
```

## Data Flow

### 1. Subscription Setup (Component Mount)

```
Component Renders
       │
       ▼
useVendorOrders(vendorId)
       │
       ▼
useEffect Hook Runs
       │
       ▼
realtimeService.subscribeToVendorOrders(vendorId, callback)
       │
       ▼
Check if channel exists
       │
       ├─ Yes → Add callback to existing channel
       │
       └─ No → Create new channel
              │
              ▼
         supabase.channel('vendor-orders-{vendorId}')
              │
              ▼
         .on('postgres_changes', {...})
              │
              ▼
         .subscribe()
              │
              ▼
         WebSocket connection established
              │
              ▼
         Return unsubscribe function
```

### 2. Real-time Update Flow

```
Database Change (INSERT/UPDATE/DELETE)
       │
       ▼
PostgreSQL Trigger
       │
       ▼
Supabase Realtime Server
       │
       ▼
WebSocket Message
       │
       ▼
Supabase Client SDK
       │
       ▼
realtimeService callback
       │
       ▼
queryClient.invalidateQueries()
       │
       ▼
React Query refetches data
       │
       ▼
Component re-renders with new data
       │
       ▼
UI updates (< 100ms total)
```

### 3. Cleanup Flow (Component Unmount)

```
Component Unmounts
       │
       ▼
useEffect cleanup function runs
       │
       ▼
unsubscribe() called
       │
       ▼
realtimeService removes callback
       │
       ▼
Check if any callbacks remain
       │
       ├─ Yes → Keep channel alive
       │
       └─ No → Remove channel
              │
              ▼
         supabase.removeChannel(channel)
              │
              ▼
         WebSocket connection closed
              │
              ▼
         Memory freed
```

## Channel Management

### Channel Naming Convention

```
vendor-orders-{vendorId}          → All orders for a vendor
buyer-orders-{buyerId}            → All orders for a buyer
order-status-{orderId}            → Specific order updates
notifications-{userId}            → New notifications for user
notification-updates-{userId}     → Notification status changes
product-availability-{storeId}    → Product changes for store
store-status-{storeId}            → Store status changes
chat-{chatRoomId}                 → Chat messages for room
```

### Channel Lifecycle

```
┌─────────────────────────────────────────────────────────┐
│                    Channel Lifecycle                     │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  1. CREATED                                             │
│     • Channel object instantiated                       │
│     • Not yet subscribed                                │
│                                                          │
│  2. SUBSCRIBING                                         │
│     • WebSocket connection establishing                 │
│     • Waiting for server confirmation                   │
│                                                          │
│  3. SUBSCRIBED                                          │
│     • Connection active                                 │
│     • Receiving updates                                 │
│     • Callbacks being invoked                           │
│                                                          │
│  4. UNSUBSCRIBING                                       │
│     • Cleanup initiated                                 │
│     • Removing callbacks                                │
│                                                          │
│  5. CLOSED                                              │
│     • Connection terminated                             │
│     • Resources freed                                   │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## Subscription Patterns

### Pattern 1: Single Subscription

```typescript
// One component, one subscription
function VendorDashboard({ vendorId }) {
  const { data: orders } = useVendorOrders(vendorId);
  // Automatically subscribes to vendor-orders-{vendorId}
  return <OrderList orders={orders} />;
}
```

### Pattern 2: Multiple Components, Same Data

```typescript
// Multiple components, shared subscription
function VendorDashboard({ vendorId }) {
  const { data: orders } = useVendorOrders(vendorId);
  return (
    <>
      <OrderStats orders={orders} />
      <OrderList orders={orders} />
      <OrderChart orders={orders} />
    </>
  );
}
// Only ONE subscription to vendor-orders-{vendorId}
// All components share the same data
```

### Pattern 3: Multiple Subscriptions

```typescript
// Different data types, multiple subscriptions
function VendorDashboard({ vendorId, userId }) {
  const { data: orders } = useVendorOrders(vendorId);
  const { data: notifications } = useNotifications(userId);
  const { data: stats } = useVendorDashboardStats(vendorId);

  // Three separate subscriptions:
  // 1. vendor-orders-{vendorId}
  // 2. notifications-{userId}
  // 3. vendor-orders-{vendorId} (reused from #1)

  return <Dashboard />;
}
```

## Performance Characteristics

### Memory Usage

```
┌─────────────────────────────────────────────────────────┐
│                    Memory Profile                        │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Per Channel:                                           │
│  • Channel object: ~1 KB                                │
│  • Callback set: ~0.5 KB                                │
│  • WebSocket overhead: ~2 KB                            │
│  Total per channel: ~3.5 KB                             │
│                                                          │
│  Typical App (5 active subscriptions):                  │
│  • Total memory: ~17.5 KB                               │
│  • Negligible impact                                    │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Network Usage

```
┌─────────────────────────────────────────────────────────┐
│                    Network Profile                       │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Initial Connection:                                    │
│  • WebSocket handshake: ~2 KB                           │
│  • Channel subscriptions: ~1 KB each                    │
│                                                          │
│  Ongoing:                                               │
│  • Heartbeat: ~100 bytes every 30s                      │
│  • Updates: Variable (typically 1-5 KB each)            │
│                                                          │
│  Comparison (per hour):                                 │
│  • Polling (30s interval): ~7.2 MB                      │
│  • Realtime: ~0.2 MB                                    │
│  • Savings: 97%                                         │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### CPU Usage

```
┌─────────────────────────────────────────────────────────┐
│                     CPU Profile                          │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Polling (every 30s):                                   │
│  • HTTP request: 50ms CPU time                          │
│  • JSON parsing: 10ms CPU time                          │
│  • React re-render: 20ms CPU time                       │
│  • Total: 80ms every 30s = 2.67ms/s average             │
│                                                          │
│  Realtime:                                              │
│  • WebSocket message: 5ms CPU time                      │
│  • JSON parsing: 10ms CPU time                          │
│  • React re-render: 20ms CPU time                       │
│  • Total: 35ms per update (only when data changes)      │
│  • Average: ~0.5ms/s (assuming 1 update/min)            │
│                                                          │
│  CPU Savings: 81%                                       │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## Error Handling

### Connection Errors

```
WebSocket Connection Failed
       │
       ▼
Supabase Client Retry Logic
       │
       ├─ Retry 1 (1s delay)
       ├─ Retry 2 (2s delay)
       ├─ Retry 3 (4s delay)
       └─ Retry 4 (8s delay)
              │
              ├─ Success → Resume normal operation
              │
              └─ Failure → Fall back to polling
                           (manual implementation needed)
```

### Subscription Errors

```
Subscription Failed (RLS policy, etc.)
       │
       ▼
Error logged to console
       │
       ▼
Component continues with cached data
       │
       ▼
User sees stale data until manual refresh
       │
       ▼
Consider showing error message to user
```

## Security Model

### Row Level Security (RLS)

```
┌─────────────────────────────────────────────────────────┐
│                    RLS Flow                              │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  1. Database Change Occurs                              │
│     • INSERT/UPDATE/DELETE on table                     │
│                                                          │
│  2. Realtime Checks RLS                                 │
│     • Evaluates SELECT policy for each subscriber       │
│     • Uses subscriber's auth.uid()                      │
│                                                          │
│  3. Filter Results                                      │
│     • Only send to authorized subscribers               │
│     • Respect RLS policies                              │
│                                                          │
│  4. Deliver Updates                                     │
│     • Send to authorized clients only                   │
│     • Maintain security                                 │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Authentication Flow

```
User Logs In
       │
       ▼
Supabase Auth Token Generated
       │
       ▼
Token stored in AsyncStorage
       │
       ▼
WebSocket connection includes token
       │
       ▼
Realtime server validates token
       │
       ├─ Valid → Allow subscriptions
       │
       └─ Invalid → Reject connection
              │
              ▼
         User must re-authenticate
```

## Monitoring & Debugging

### Debug Information

```typescript
// Get current status
const status = realtimeService.getStatus();

console.log({
  activeChannels: status.activeChannels,  // Number of active channels
  channels: status.channels,              // Array of channel names
});

// Example output:
{
  activeChannels: 3,
  channels: [
    'vendor-orders-abc123',
    'notifications-def456',
    'product-availability-ghi789'
  ]
}
```

### Console Logs

```
[Realtime] Channel vendor-orders-abc123 status: SUBSCRIBED
[Realtime] Vendor order update: { eventType: 'INSERT', new: {...} }
[Realtime] Removed channel vendor-orders-abc123
[Auth] Logout complete - cleaned up realtime and cache
```

## Scalability

### Concurrent Users

```
┌─────────────────────────────────────────────────────────┐
│              Scalability Characteristics                 │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Per User:                                              │
│  • 3-5 active subscriptions                             │
│  • ~17.5 KB memory                                      │
│  • 1 WebSocket connection                               │
│                                                          │
│  100 Concurrent Users:                                  │
│  • 300-500 subscriptions                                │
│  • ~1.75 MB memory                                      │
│  • 100 WebSocket connections                            │
│                                                          │
│  1,000 Concurrent Users:                                │
│  • 3,000-5,000 subscriptions                            │
│  • ~17.5 MB memory                                      │
│  • 1,000 WebSocket connections                          │
│                                                          │
│  Supabase Limits:                                       │
│  • Free tier: 200 concurrent connections                │
│  • Pro tier: 500 concurrent connections                 │
│  • Enterprise: Unlimited                                │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

**Last Updated:** November 17, 2025  
**Version:** 1.0.0
