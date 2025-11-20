# Realtime Setup Checklist

Use this checklist to ensure your Supabase Realtime integration is properly configured and working.

## 🔧 Database Configuration

### Enable Realtime for Tables

Go to Supabase Dashboard → Database → Replication

- [ ] Enable realtime for `orders` table
- [ ] Enable realtime for `notifications` table
- [ ] Enable realtime for `products` table
- [ ] Enable realtime for `stores` table
- [ ] Enable realtime for `chat_messages` table (if using chat)

### Verify RLS Policies

Run this query in Supabase SQL Editor:

```sql
-- Check if policies exist for realtime tables
SELECT
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd
FROM pg_policies
WHERE tablename IN ('orders', 'notifications', 'products', 'stores')
ORDER BY tablename, policyname;
```

Expected policies:

- [ ] Orders: Users can SELECT their own orders (buyer_id or seller_id)
- [ ] Notifications: Users can SELECT their own notifications (user_id)
- [ ] Products: Public can SELECT active products
- [ ] Stores: Public can SELECT active stores

## 📱 Testing on Devices

### Vendor Order Flow

- [ ] **Setup:** 2 devices (1 vendor, 1 student)
- [ ] **Test:** Student places order
- [ ] **Verify:** Order appears on vendor device instantly (< 1 second)
- [ ] **Check:** Console shows `[Realtime] Vendor order update`
- [ ] **Verify:** Dashboard stats update automatically

### Student Order Tracking

- [ ] **Setup:** 2 devices (1 vendor, 1 student)
- [ ] **Test:** Vendor updates order status
- [ ] **Verify:** Status updates on student device instantly
- [ ] **Check:** Console shows `[Realtime] Order status update`
- [ ] **Verify:** Order timeline updates automatically

### Notifications

- [ ] **Setup:** 1 device with notifications screen open
- [ ] **Test:** Trigger notification (place order, etc.)
- [ ] **Verify:** Notification appears instantly
- [ ] **Check:** Console shows `[Realtime] New notification`
- [ ] **Verify:** Unread count updates automatically
- [ ] **Verify:** Badge updates on tab bar

### Product Availability

- [ ] **Setup:** 2 devices (1 vendor, 1 student)
- [ ] **Test:** Vendor toggles product availability
- [ ] **Verify:** Availability updates on student device instantly
- [ ] **Check:** Console shows `[Realtime] Product availability update`
- [ ] **Verify:** "Out of Stock" badge appears/disappears

### Store Status

- [ ] **Setup:** 2 devices (1 vendor, 1 student)
- [ ] **Test:** Vendor changes store hours or status
- [ ] **Verify:** Store status updates on student device instantly
- [ ] **Check:** Console shows `[Realtime] Store status update`

## 🐛 Debugging

### Check Active Subscriptions

Add this code to any component to debug:

```typescript
import { realtimeService } from "@/utils/realtimeService";

useEffect(() => {
  const status = realtimeService.getStatus();
  console.log("Active channels:", status.activeChannels);
  console.log("Channels:", status.channels);
}, []);
```

- [ ] Verify channels are created
- [ ] Check channel names match expected format
- [ ] Confirm subscriptions are cleaned up on unmount

### Console Logs

Look for these log patterns:

- [ ] `[Realtime] Channel {name} status: SUBSCRIBED` - Subscription successful
- [ ] `[Realtime] {Type} update: {...}` - Updates being received
- [ ] `[Realtime] Removed channel {name}` - Cleanup working
- [ ] `[Auth] Logout complete - cleaned up realtime and cache` - Logout cleanup

### Common Issues

If updates aren't working:

- [ ] Check if user is authenticated (`auth.uid()` exists)
- [ ] Verify RLS policies allow SELECT for the user
- [ ] Confirm realtime is enabled for the table
- [ ] Check WebSocket connection in Network tab
- [ ] Verify filter syntax (e.g., `seller_id=eq.${sellerId}`)

## 📊 Performance Verification

### API Call Reduction

Monitor network tab for 1 minute:

**Before Realtime:**

- [ ] ~120 API calls per minute (polling)

**After Realtime:**

- [ ] ~5 API calls per minute (initial load only)
- [ ] WebSocket connection established
- [ ] No polling requests

### Update Latency

Measure time from action to UI update:

**Before Realtime:**

- [ ] 15-60 seconds (polling interval)

**After Realtime:**

- [ ] < 1 second (instant)

### Battery Impact

Monitor battery usage over 30 minutes:

**Before Realtime:**

- [ ] High battery drain (constant polling)

**After Realtime:**

- [ ] Low battery drain (WebSocket only)

## 🔒 Security Verification

### RLS Policy Testing

Test with different user roles:

- [ ] Vendor can only see their own orders
- [ ] Student can only see their own orders
- [ ] Users can only see their own notifications
- [ ] Public can see active products
- [ ] Public can see active stores

### Subscription Filtering

Verify filters work correctly:

- [ ] Vendor only receives their orders (not other vendors)
- [ ] Student only receives their orders (not other students)
- [ ] Users only receive their notifications (not others)

## 🧹 Cleanup Verification

### Logout Cleanup

- [ ] Login to app
- [ ] Navigate to screens with realtime (orders, notifications)
- [ ] Check active channels: `realtimeService.getStatus()`
- [ ] Logout
- [ ] Verify console shows: `[Auth] Logout complete - cleaned up realtime and cache`
- [ ] Check active channels again: should be 0

### Component Unmount

- [ ] Navigate to screen with realtime
- [ ] Check active channels: should increase
- [ ] Navigate away from screen
- [ ] Check active channels: should decrease
- [ ] Verify console shows: `[Realtime] Removed channel {name}`

## 📚 Documentation Review

- [ ] Read `docs/REALTIME_INTEGRATION.md` - Full technical documentation
- [ ] Read `docs/REALTIME_QUICKSTART.md` - Quick start guide
- [ ] Read `REALTIME_IMPLEMENTATION_SUMMARY.md` - Implementation overview
- [ ] Review `utils/realtimeService.ts` - Source code with comments

## 🚀 Production Readiness

### Pre-Launch Checklist

- [ ] All database tables have realtime enabled
- [ ] All RLS policies are correct and tested
- [ ] All manual tests pass on physical devices
- [ ] Performance improvements verified
- [ ] No console errors or warnings
- [ ] Cleanup working correctly (logout, unmount)
- [ ] Documentation reviewed and understood

### Monitoring Setup

- [ ] Set up error tracking for realtime failures
- [ ] Monitor WebSocket connection stability
- [ ] Track API call reduction metrics
- [ ] Monitor user feedback on performance

### Rollback Plan

- [ ] Document current polling configuration
- [ ] Test rollback procedure in staging
- [ ] Have rollback script ready if needed

## ✅ Sign-Off

Once all items are checked:

- [ ] Database configuration complete
- [ ] All tests passing on physical devices
- [ ] Performance improvements verified
- [ ] Security verified
- [ ] Cleanup working correctly
- [ ] Documentation reviewed
- [ ] Production ready

**Completed By:** ******\_\_\_******  
**Date:** ******\_\_\_******  
**Environment:** [ ] Staging [ ] Production

---

## Quick Reference

**Enable Realtime:**

```
Supabase Dashboard → Database → Replication → Enable for tables
```

**Check Active Channels:**

```typescript
realtimeService.getStatus();
```

**Debug Logs:**

```
Look for [Realtime] prefix in console
```

**Rollback:**

```typescript
// Add back to hooks:
refetchInterval: 30000,
staleTime: 30 * 1000,
```

---

**Last Updated:** November 17, 2025  
**Version:** 1.0.0
