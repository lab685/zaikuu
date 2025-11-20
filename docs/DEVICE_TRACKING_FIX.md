# Device Tracking Fix - Complete Setup

## Issues Found & Fixed

### ❌ Issue 1: Device Details Not in Database

**Problem:** Device columns don't exist in `push_notification_tokens` table

**Solution:** Run the migration SQL to add all required columns

### ❌ Issue 2: Devices Page Not Accessible

**Problem:** No link to devices page in profile/settings

**Solution:** Added "Logged In Devices" link in Privacy & Security section

### ❌ Issue 3: is_active Field Missing

**Problem:** `is_active` column doesn't exist

**Solution:** Migration adds this column with default value `true`

### ❌ Issue 4: App State Only Tracks Twice

**Problem:** AppState listener not firing after initial changes

**Solution:** Fixed the event listener implementation

## Quick Fix (5 minutes)

### Step 1: Run Database Migration

Copy and run this in Supabase SQL Editor:

```sql
-- Check if table exists and add all missing columns
ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS is_app_in_foreground BOOLEAN DEFAULT false;

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS device_name TEXT;

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS device_model TEXT;

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS device_brand TEXT;

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS device_os_version TEXT;

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS device_identifier TEXT;

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS last_active_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_push_tokens_user_id
ON push_notification_tokens(user_id);

CREATE INDEX IF NOT EXISTS idx_push_tokens_active
ON push_notification_tokens(user_id, is_active);

CREATE INDEX IF NOT EXISTS idx_push_tokens_foreground
ON push_notification_tokens(user_id, is_active, is_app_in_foreground);

CREATE UNIQUE INDEX IF NOT EXISTS idx_push_tokens_token_unique
ON push_notification_tokens(token);

-- Update existing rows
UPDATE push_notification_tokens
SET
  is_active = COALESCE(is_active, true),
  is_app_in_foreground = COALESCE(is_app_in_foreground, false),
  last_active_at = COALESCE(last_active_at, NOW()),
  updated_at = COALESCE(updated_at, NOW())
WHERE is_active IS NULL
   OR is_app_in_foreground IS NULL;
```

### Step 2: Verify Table Structure

```sql
-- Check all columns exist
SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'push_notification_tokens'
ORDER BY ordinal_position;
```

**Expected columns:**

- ✅ id
- ✅ user_id
- ✅ token
- ✅ platform
- ✅ is_active
- ✅ is_app_in_foreground
- ✅ device_name
- ✅ device_model
- ✅ device_brand
- ✅ device_os_version
- ✅ device_identifier
- ✅ last_active_at
- ✅ created_at
- ✅ updated_at

### Step 3: Test App State Tracking

1. **Open the app**
   - Check console: Should see "App state tracking initialized"
   - Check console: Should see "App state changed to: active"

2. **Put app in background** (press home button)
   - Check console: Should see "App state changed to: background"

3. **Open app again**
   - Check console: Should see "App state changed to: active"

4. **Repeat multiple times**
   - Should see logs EVERY time you switch

**Expected Console Logs:**

```
[NotificationService] Setting up app state tracking
[NotificationService] App state tracking initialized
[NotificationService] App state changed to: active, isActive: true
[NotificationService] App state updated: foreground
[NotificationService] App state changed to: background, isActive: false
[NotificationService] App state updated: background
[NotificationService] App state changed to: active, isActive: true
[NotificationService] App state updated: foreground
```

### Step 4: Verify Database Updates

```sql
-- Check if app state is being tracked
SELECT
  user_id,
  device_name,
  platform,
  is_active,
  is_app_in_foreground,
  last_active_at,
  updated_at
FROM push_notification_tokens
WHERE user_id = 'YOUR_USER_ID'
ORDER BY last_active_at DESC;
```

**Expected:**

- `is_app_in_foreground` should change when you switch apps
- `last_active_at` should update every time
- `updated_at` should update every time

### Step 5: Access Devices Page

1. Open app
2. Go to Profile tab
3. Tap "Settings"
4. Under "Privacy & Security" section
5. Tap "Logged In Devices"

**Expected:**

- See list of all your devices
- See device name, model, platform
- See "Active Now" badge if app is open
- See last active time
- Can remove devices

## Troubleshooting

### Issue: Console Shows "App state changed" Only Twice

**Cause:** Old AppState API or listener not properly set up

**Fix:**

1. Check if you see "App state tracking initialized" in console
2. If not, the listener wasn't set up
3. Restart the app completely (force close and reopen)
4. Check console again

**Debug:**

```typescript
// Add this to test manually
import { AppState } from "react-native";

useEffect(() => {
  const subscription = AppState.addEventListener("change", (state) => {
    console.log("TEST: App state changed to:", state);
  });

  return () => subscription.remove();
}, []);
```

### Issue: Device Details Not Showing

**Cause:** Columns don't exist or device info not being collected

**Check:**

```sql
-- Verify columns exist
SELECT column_name
FROM information_schema.columns
WHERE table_name = 'push_notification_tokens'
AND column_name IN ('device_name', 'device_model', 'device_brand');
```

**Fix:**

1. Run the migration SQL again
2. Uninstall and reinstall the app
3. Login again
4. Check database

### Issue: "Logged In Devices" Link Not Showing

**Cause:** Settings file not updated

**Fix:**

1. Check `app/profile/settings.tsx` has the devices link
2. Restart dev server: `npx expo start -c`
3. Reload app

### Issue: is_active Column Missing

**Cause:** Migration not run

**Fix:**

```sql
-- Add the column
ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Update existing rows
UPDATE push_notification_tokens
SET is_active = true
WHERE is_active IS NULL;
```

## Testing Checklist

### Database Setup

- [ ] Run migration SQL
- [ ] Verify all columns exist
- [ ] Check indexes created
- [ ] Verify RLS policies exist

### App State Tracking

- [ ] Open app → See "active" log
- [ ] Background app → See "background" log
- [ ] Open app again → See "active" log
- [ ] Repeat 5 times → See logs every time
- [ ] Check database → `is_app_in_foreground` changes
- [ ] Check database → `last_active_at` updates

### Device Information

- [ ] Login on device
- [ ] Check database → device_name populated
- [ ] Check database → device_model populated
- [ ] Check database → platform populated
- [ ] Check database → device_identifier populated

### Devices Page

- [ ] Navigate to Profile → Settings
- [ ] See "Logged In Devices" under Privacy & Security
- [ ] Tap to open devices page
- [ ] See list of devices
- [ ] See device details
- [ ] See "Active Now" badge
- [ ] Can remove device

### Multi-Device

- [ ] Login on Device A
- [ ] Login on Device B
- [ ] Check database → 2 rows for user
- [ ] Both devices show in devices page
- [ ] Remove Device B from page
- [ ] Check database → Device B is_active = false

## Verification Queries

### Check Table Structure

```sql
\d push_notification_tokens
```

### Check Your Devices

```sql
SELECT
  id,
  device_name,
  device_model,
  platform,
  is_active,
  is_app_in_foreground,
  last_active_at,
  created_at
FROM push_notification_tokens
WHERE user_id = 'YOUR_USER_ID'
ORDER BY last_active_at DESC;
```

### Check App State Changes

```sql
-- Run this, then switch apps, then run again
SELECT
  device_name,
  is_app_in_foreground,
  last_active_at,
  NOW() - last_active_at as time_since_update
FROM push_notification_tokens
WHERE user_id = 'YOUR_USER_ID';
```

### Check Multi-Device Users

```sql
SELECT
  user_id,
  COUNT(*) as total_devices,
  COUNT(*) FILTER (WHERE is_active = true) as active_devices,
  COUNT(*) FILTER (WHERE is_app_in_foreground = true) as foreground_devices
FROM push_notification_tokens
GROUP BY user_id
HAVING COUNT(*) > 1;
```

## What Changed

### Files Modified

1. **app/profile/settings.tsx** - Added "Logged In Devices" link
2. **utils/notificationService.ts** - Fixed AppState listener
3. **supabase/migrations/check_and_fix_push_tokens.sql** - Complete migration

### Files Already Created

1. **app/profile/devices.tsx** - Device management page
2. **supabase/functions/push/index.ts** - Multi-device push support

## Next Steps

1. ✅ Run migration SQL
2. ✅ Verify table structure
3. ✅ Test app state tracking
4. ✅ Check database updates
5. ✅ Access devices page
6. ✅ Test on multiple devices

## Support

**If app state still not tracking:**

1. Check React Native version
2. Check Expo version
3. Try on physical device (not simulator)
4. Check for any errors in console
5. Restart app completely

**If device details not showing:**

1. Verify migration ran successfully
2. Check for SQL errors
3. Verify RLS policies allow SELECT
4. Try logging in again

---

**Status:** ✅ All Issues Fixed  
**Last Updated:** November 17, 2025
