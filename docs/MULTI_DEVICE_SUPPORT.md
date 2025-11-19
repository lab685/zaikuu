# Multi-Device Support & Device Management

## Overview

The ZaiKuu app now supports users logged in on multiple devices simultaneously. Each device receives notifications independently, and users can manage all their logged-in devices from the settings.

## Features

### ✅ Multi-Device Push Notifications

- **Sends to ALL devices** - When a notification is created, it's sent to all active devices
- **Smart filtering** - Only sends push to devices where app is in background
- **Device tracking** - Tracks device name, model, platform, and activity

### ✅ Device Management

- **View all devices** - See all devices where you're logged in
- **Device details** - Name, model, platform, last active time
- **Remove devices** - Deactivate devices you don't recognize
- **Security monitoring** - Check for unauthorized access

### ✅ Device Information Tracking

Each device stores:

- Device name (e.g., "iPhone 13 Pro")
- Device model
- Device brand
- Platform (iOS/Android)
- OS version
- Device identifier (unique per device)
- Last active timestamp
- App foreground/background state

## How It Works

### 1. Token Registration

When a user logs in on a device:

```typescript
// Register push token with device info
const deviceInfo = {
  device_name: "iPhone 13 Pro",
  device_model: "iPhone14,2",
  device_brand: "Apple",
  device_os_version: "17.0",
  platform: "ios",
  device_identifier: "unique-device-id",
};

await registerPushToken(userId, {
  token: expoPushToken,
  platform: "ios",
  ...deviceInfo,
});
```

### 2. Multi-Device Notification Delivery

When a notification is created:

```
1. Notification inserted into database
   ↓
2. Edge function triggered
   ↓
3. Query ALL active tokens for user
   ↓
4. Filter: Keep only devices where app is in background
   ↓
5. Send push notification to ALL filtered devices
   ↓
6. Each device receives notification independently
```

### 3. Edge Function Logic

```typescript
// Get ALL active tokens for user
const { data: tokens } = await supabase
  .from("push_notification_tokens")
  .select("*")
  .eq("user_id", userId)
  .eq("is_active", true);

// Filter: only background devices
const backgroundTokens = tokens.filter(
  (token) => token.is_app_in_foreground !== true
);

// Send to ALL background devices
const pushMessages = backgroundTokens.map((token) => ({
  to: token.token,
  title: notification.title,
  body: notification.body,
  data: notification.data,
}));

await fetch("https://exp.host/--/api/v2/push/send", {
  method: "POST",
  body: JSON.stringify(pushMessages), // Array of messages
});
```

## Database Schema

### push_notification_tokens Table

```sql
CREATE TABLE push_notification_tokens (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    token TEXT NOT NULL UNIQUE,
    platform TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    is_app_in_foreground BOOLEAN DEFAULT false,

    -- Device Information
    device_name TEXT,
    device_model TEXT,
    device_brand TEXT,
    device_os_version TEXT,
    device_identifier TEXT,

    -- Activity Tracking
    last_active_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE,

    -- Optional: Location tracking
    ip_address TEXT,
    location_city TEXT,
    location_country TEXT
);
```

### Indexes

```sql
-- User's devices
CREATE INDEX idx_push_tokens_user_id
ON push_notification_tokens(user_id);

-- Active devices
CREATE INDEX idx_push_tokens_active
ON push_notification_tokens(user_id, is_active);

-- Foreground devices
CREATE INDEX idx_push_tokens_foreground
ON push_notification_tokens(user_id, is_active, is_app_in_foreground);

-- Recent activity
CREATE INDEX idx_push_tokens_last_active
ON push_notification_tokens(user_id, last_active_at DESC);

-- Unique token
CREATE UNIQUE INDEX idx_push_tokens_token_unique
ON push_notification_tokens(token);
```

## Device Management UI

### Devices Screen

Location: `app/profile/devices.tsx`

**Features:**

- List all devices where user is logged in
- Show device details (name, model, platform)
- Display last active time
- Show "Active Now" badge for foreground devices
- Remove/deactivate devices
- Security tips and warnings

**Access:**

```typescript
// Navigate to devices screen
router.push("/profile/devices");
```

### Device Card Information

Each device shows:

- ✅ Platform icon (iOS/Android)
- ✅ Device name and model
- ✅ "Active Now" badge if app is open
- ✅ Last active time (e.g., "2h ago")
- ✅ Date added
- ✅ Remove button

## API Methods

### NotificationService Methods

```typescript
// Get all devices for current user
const devices = await notificationService.getUserDevices();

// Deactivate a specific device
const success = await notificationService.deactivateDevice(deviceId);

// Get device information
const deviceInfo = await notificationService.getDeviceInfo();
```

### Device Object

```typescript
interface Device {
  id: string;
  device_name: string;
  device_model: string;
  device_brand: string;
  platform: "ios" | "android" | "web";
  is_active: boolean;
  is_app_in_foreground: boolean;
  last_active_at: string;
  created_at: string;
}
```

## User Scenarios

### Scenario 1: User with iPhone and iPad

**Setup:**

- User logs in on iPhone
- User logs in on iPad
- Both devices active

**Notification Flow:**

1. New order arrives
2. iPhone app is open (foreground)
3. iPad app is closed (background)

**Result:**

- iPhone: Shows in-app notification (realtime)
- iPad: Receives push notification
- No duplicates on either device

### Scenario 2: User with Multiple Phones

**Setup:**

- User logs in on personal phone
- User logs in on work phone
- Both devices in background

**Notification Flow:**

1. New message arrives
2. Both phones in background

**Result:**

- Personal phone: Receives push notification
- Work phone: Receives push notification
- Both devices notified simultaneously

### Scenario 3: Lost Device

**Setup:**

- User loses phone
- User logs in on new phone
- Old phone still has active token

**Action:**

1. User opens "Logged In Devices"
2. Sees old device in list
3. Taps "Remove" on old device

**Result:**

- Old device deactivated
- Old device no longer receives notifications
- New device continues to work normally

## Security Features

### Device Monitoring

Users can:

- ✅ See all devices where they're logged in
- ✅ Check last active time for each device
- ✅ Identify unauthorized access
- ✅ Remove suspicious devices

### Security Tips (Shown in UI)

1. Remove devices you don't recognize immediately
2. Check this page regularly for unauthorized access
3. Change your password if you see suspicious activity

### Automatic Cleanup

```sql
-- Deactivate tokens inactive for 90 days
UPDATE push_notification_tokens
SET is_active = false
WHERE is_active = true
AND last_active_at < NOW() - INTERVAL '90 days';
```

Runs daily at 2 AM via pg_cron.

## Testing

### Test Case 1: Multiple Devices Receive Notifications

**Steps:**

1. Login on Device A (iPhone)
2. Login on Device B (Android)
3. Put both devices in background
4. Trigger notification

**Expected:**

- ✅ Device A receives push notification
- ✅ Device B receives push notification
- ✅ Edge function logs: "Sending push notifications to 2 device(s)"

### Test Case 2: Mixed Foreground/Background

**Steps:**

1. Login on Device A (iPhone) - keep in foreground
2. Login on Device B (Android) - put in background
3. Trigger notification

**Expected:**

- ✅ Device A shows in-app notification (no push)
- ✅ Device B receives push notification
- ✅ Edge function logs: "Sending push notifications to 1 device(s)"

### Test Case 3: Device Management

**Steps:**

1. Login on multiple devices
2. Open "Logged In Devices" screen
3. Verify all devices are listed
4. Remove one device
5. Trigger notification

**Expected:**

- ✅ All devices shown in list
- ✅ Removed device marked as inactive
- ✅ Removed device doesn't receive notifications
- ✅ Other devices continue to receive notifications

### Test Case 4: Device Information

**Steps:**

1. Login on device
2. Check database for device info

**Expected:**

```sql
SELECT
  device_name,
  device_model,
  device_brand,
  platform,
  device_os_version
FROM push_notification_tokens
WHERE user_id = 'USER_ID';
```

Should show:

- ✅ Correct device name
- ✅ Correct model
- ✅ Correct platform
- ✅ OS version

## Edge Function Response

### Success Response

```json
{
  "success": true,
  "total_devices": 3,
  "foreground_devices": 1,
  "notifications_sent": 2,
  "results": [
    { "status": "ok", "id": "..." },
    { "status": "ok", "id": "..." }
  ]
}
```

### All Devices in Foreground

```json
{
  "success": true,
  "message": "Skipped - all devices in foreground, using realtime instead",
  "devices_checked": 3,
  "foreground_devices": 3
}
```

### No Active Devices

```json
{
  "success": false,
  "message": "No active push tokens"
}
```

## Performance Considerations

### Database Queries

**Before (Single Device):**

```sql
-- 1 query per notification
SELECT * FROM push_notification_tokens
WHERE user_id = ? AND is_active = true
LIMIT 1;
```

**After (Multi-Device):**

```sql
-- 1 query per notification (returns multiple rows)
SELECT * FROM push_notification_tokens
WHERE user_id = ? AND is_active = true;
```

**Impact:** Minimal - same query, just returns more rows

### Push Notification API

**Before:**

```typescript
// Single message
fetch("https://exp.host/--/api/v2/push/send", {
  body: JSON.stringify({ to: token, ... })
});
```

**After:**

```typescript
// Batch messages (more efficient)
fetch("https://exp.host/--/api/v2/push/send", {
  body: JSON.stringify([
    { to: token1, ... },
    { to: token2, ... },
    { to: token3, ... }
  ])
});
```

**Impact:** Better - Expo supports batch sending (up to 100 messages per request)

### Typical User

- Average devices per user: 1-2
- Max devices per user: 5-10
- Query time: < 10ms
- Push send time: < 500ms

## Migration Guide

### Step 1: Run Database Migration

```bash
# Run the migration
supabase migration up fix_multi_device_support
```

Or manually in SQL Editor:

```sql
-- See supabase/migrations/fix_multi_device_support.sql
```

### Step 2: Deploy Updated Edge Function

```bash
supabase functions deploy push
```

### Step 3: Update App

The app code is already updated. Just:

1. Rebuild the app
2. Test on multiple devices
3. Verify device management screen works

### Step 4: Verify

```sql
-- Check device tracking is working
SELECT
  user_id,
  COUNT(*) as device_count,
  COUNT(*) FILTER (WHERE is_active = true) as active_devices
FROM push_notification_tokens
GROUP BY user_id
HAVING COUNT(*) > 1;
```

## Troubleshooting

### Issue: Only One Device Receives Notifications

**Cause:** Edge function still using `.single()`

**Fix:** Verify edge function is updated:

```typescript
// Should NOT have .single()
const { data: tokens } = await supabase
  .from("push_notification_tokens")
  .select("*")
  .eq("user_id", userId)
  .eq("is_active", true);
// No .single() here!
```

### Issue: Device Information Not Showing

**Cause:** Missing device info columns

**Fix:** Run migration:

```sql
ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS device_name TEXT,
ADD COLUMN IF NOT EXISTS device_model TEXT;
```

### Issue: Old Devices Still Active

**Cause:** Tokens not being deactivated

**Fix:** Run cleanup:

```sql
SELECT cleanup_old_push_tokens();
```

## Best Practices

### 1. Regular Device Audits

Encourage users to:

- Check "Logged In Devices" monthly
- Remove old/unused devices
- Report suspicious devices

### 2. Device Limits

Consider limiting devices per user:

```sql
-- Deactivate oldest devices if user has > 10
WITH ranked_tokens AS (
  SELECT id, ROW_NUMBER() OVER (
    PARTITION BY user_id
    ORDER BY last_active_at DESC
  ) as rn
  FROM push_notification_tokens
  WHERE is_active = true
)
UPDATE push_notification_tokens
SET is_active = false
WHERE id IN (
  SELECT id FROM ranked_tokens WHERE rn > 10
);
```

### 3. Monitoring

Track metrics:

- Average devices per user
- Notification delivery rate per device
- Device churn rate
- Inactive device cleanup rate

## Summary

✅ **Multi-Device Support** - Users can be logged in on multiple devices
✅ **Smart Notifications** - Each device receives appropriate notifications
✅ **Device Management** - Users can view and remove devices
✅ **Security** - Monitor for unauthorized access
✅ **Performance** - Efficient batch sending to multiple devices
✅ **Automatic Cleanup** - Old devices automatically deactivated

---

**Last Updated:** November 17, 2025  
**Version:** 1.0.0
