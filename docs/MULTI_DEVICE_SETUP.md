# Multi-Device Support - Setup Guide

## 🚨 Critical Issues Fixed

### Issue 1: Only ONE Device Received Notifications ❌

**Problem:**

```typescript
// OLD CODE - WRONG!
const { data: tokenData } = await supabase
  .from("push_notification_tokens")
  .select("*")
  .eq("user_id", userId)
  .single(); // ❌ Only gets ONE token!
```

**Solution:**

```typescript
// NEW CODE - CORRECT!
const { data: tokens } = await supabase
  .from("push_notification_tokens")
  .select("*")
  .eq("user_id", userId); // ✅ Gets ALL tokens!
```

### Issue 2: No Device Tracking ❌

**Problem:** Users couldn't see where they were logged in

**Solution:** Added device management screen with full device information

## Quick Setup (10 minutes)

### Step 1: Run Database Migration

Run this in Supabase SQL Editor:

```sql
-- Add device tracking columns
ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS device_name TEXT,
ADD COLUMN IF NOT EXISTS device_model TEXT,
ADD COLUMN IF NOT EXISTS device_brand TEXT,
ADD COLUMN IF NOT EXISTS device_os_version TEXT,
ADD COLUMN IF NOT EXISTS device_identifier TEXT,
ADD COLUMN IF NOT EXISTS last_active_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_push_tokens_user_id
ON push_notification_tokens(user_id);

CREATE INDEX IF NOT EXISTS idx_push_tokens_active
ON push_notification_tokens(user_id, is_active);

CREATE UNIQUE INDEX IF NOT EXISTS idx_push_tokens_token_unique
ON push_notification_tokens(token);
```

Or run the full migration:

```bash
# Copy the migration file to your Supabase project
supabase migration up fix_multi_device_support
```

### Step 2: Deploy Updated Edge Function

```bash
supabase functions deploy push
```

### Step 3: Install Required Package

```bash
npm install expo-application
# or
yarn add expo-application
```

### Step 4: Test

1. **Login on Device A** (e.g., iPhone)
2. **Login on Device B** (e.g., Android)
3. **Put both in background**
4. **Trigger notification**

**Expected Result:**

- ✅ Both devices receive push notification
- ✅ Edge function logs: "Sending push notifications to 2 device(s)"

## What Changed

### Files Modified

1. **supabase/functions/push/index.ts**
   - Changed from `.single()` to get ALL tokens
   - Sends push to ALL background devices
   - Better logging and response

2. **utils/notificationService.ts**
   - Added device information tracking
   - Added `getUserDevices()` method
   - Added `deactivateDevice()` method
   - Updates device info on registration

3. **hooks/useNotifications.ts**
   - Already updated (no changes needed)

### Files Created

1. **app/profile/devices.tsx**
   - Device management screen
   - View all logged-in devices
   - Remove devices
   - Security tips

2. **supabase/migrations/fix_multi_device_support.sql**
   - Complete database migration
   - Adds device tracking columns
   - Creates indexes
   - Sets up automatic cleanup

3. **docs/MULTI_DEVICE_SUPPORT.md**
   - Comprehensive documentation
   - Architecture diagrams
   - Testing guide

## Features Added

### ✅ Multi-Device Push Notifications

**Before:**

- User logs in on iPhone → Gets notifications ✅
- User logs in on iPad → iPhone stops getting notifications ❌
- Only ONE device receives notifications ❌

**After:**

- User logs in on iPhone → Gets notifications ✅
- User logs in on iPad → Both get notifications ✅
- ALL devices receive notifications ✅

### ✅ Device Management

Users can now:

- View all devices where they're logged in
- See device name, model, and platform
- Check last active time
- Remove devices they don't recognize
- Monitor for unauthorized access

### ✅ Device Information Tracking

Each device now stores:

- Device name (e.g., "iPhone 13 Pro")
- Device model
- Device brand
- Platform (iOS/Android)
- OS version
- Unique device identifier
- Last active timestamp

## Testing Checklist

### Test 1: Multiple Devices

- [ ] Login on Device A
- [ ] Login on Device B
- [ ] Put both in background
- [ ] Trigger notification
- [ ] Verify both devices receive push notification

### Test 2: Mixed States

- [ ] Login on Device A (keep in foreground)
- [ ] Login on Device B (put in background)
- [ ] Trigger notification
- [ ] Verify Device A shows in-app notification
- [ ] Verify Device B receives push notification

### Test 3: Device Management

- [ ] Login on multiple devices
- [ ] Navigate to Profile → Devices
- [ ] Verify all devices are listed
- [ ] Check device information is correct
- [ ] Remove one device
- [ ] Verify removed device doesn't receive notifications

### Test 4: Edge Function Logs

Check Supabase Dashboard → Edge Functions → push → Logs:

**Expected logs:**

```
Found 2 active device(s) for user abc123
Sending push notifications to 2 device(s) in background
Push notification results: [...]
```

## Database Verification

### Check Device Tracking

```sql
SELECT
  user_id,
  device_name,
  device_model,
  platform,
  is_active,
  is_app_in_foreground,
  last_active_at
FROM push_notification_tokens
WHERE user_id = 'YOUR_USER_ID'
ORDER BY last_active_at DESC;
```

**Expected:**

- Multiple rows per user (if logged in on multiple devices)
- Device information populated
- Last active timestamps updating

### Check Multi-Device Users

```sql
SELECT
  user_id,
  COUNT(*) as total_devices,
  COUNT(*) FILTER (WHERE is_active = true) as active_devices
FROM push_notification_tokens
GROUP BY user_id
HAVING COUNT(*) > 1;
```

**Expected:**

- Users with multiple devices shown
- Active device count accurate

## Edge Function Response

### Multiple Devices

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

## Navigation to Devices Screen

Add this to your profile/settings screen:

```typescript
import { router } from "expo-router";

// In your settings/profile screen
<Pressable onPress={() => router.push("/profile/devices")}>
  <View className="flex-row items-center justify-between p-4">
    <View className="flex-row items-center">
      <Ionicons name="phone-portrait-outline" size={24} />
      <Text className="ml-3">Logged In Devices</Text>
    </View>
    <Ionicons name="chevron-forward" size={20} />
  </View>
</Pressable>
```

## Security Recommendations

### For Users

1. **Check devices regularly** - Review "Logged In Devices" monthly
2. **Remove old devices** - Deactivate devices you no longer use
3. **Report suspicious activity** - Remove devices you don't recognize
4. **Change password if needed** - If you see unauthorized devices

### For Developers

1. **Monitor device counts** - Alert if user has > 10 devices
2. **Automatic cleanup** - Deactivate devices inactive for 90 days
3. **Rate limiting** - Limit device registrations per user
4. **Audit logs** - Track device additions/removals

## Troubleshooting

### Issue: Still Only One Device Gets Notifications

**Check:**

1. Edge function deployed? `supabase functions deploy push`
2. Edge function logs show multiple devices?
3. Database has multiple tokens for user?

**Fix:**

```bash
# Redeploy edge function
supabase functions deploy push

# Check database
SELECT COUNT(*) FROM push_notification_tokens
WHERE user_id = 'YOUR_USER_ID' AND is_active = true;
```

### Issue: Device Information Not Showing

**Check:**

1. Migration ran successfully?
2. Columns exist in database?

**Fix:**

```sql
-- Check if columns exist
SELECT column_name
FROM information_schema.columns
WHERE table_name = 'push_notification_tokens';

-- Add missing columns
ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS device_name TEXT;
```

### Issue: Devices Screen Not Found

**Check:**

1. File created at `app/profile/devices.tsx`?
2. Navigation route correct?

**Fix:**

```bash
# Verify file exists
ls -la app/profile/devices.tsx

# Restart dev server
npx expo start -c
```

## Performance Impact

### Before

- 1 query per notification
- 1 push notification sent
- 1 device receives notification

### After

- 1 query per notification (returns multiple rows)
- Multiple push notifications sent (batched)
- ALL devices receive notifications

**Impact:** Minimal - Expo supports batch sending (up to 100 messages per request)

## Summary

✅ **Fixed:** Multi-device support - all devices now receive notifications
✅ **Added:** Device management screen
✅ **Added:** Device information tracking
✅ **Added:** Security monitoring
✅ **Improved:** Edge function logging and responses

**Next Steps:**

1. Run database migration
2. Deploy edge function
3. Test on multiple devices
4. Add navigation to devices screen

---

**Status:** ✅ Ready to Deploy  
**Setup Time:** ~10 minutes  
**Last Updated:** November 17, 2025
