# Push Notifications Testing Guide

## Current Setup Status

### ✅ What's Configured

1. **Expo Notifications Package**: Installed (`expo-notifications@0.32.11`)
2. **Notification Service**: Complete implementation in `utils/notificationService.ts`
3. **API Client**: Backend integration in `api/notifications/client.ts`
4. **Context & Hooks**:
   - `NotificationProvider` in `contexts/NotificationContext.tsx`
   - `useNotificationSetup` hook in `hooks/useNotificationSetup.ts`
5. **Environment Variables**:
   - ✅ `EXPO_PUBLIC_PROJECT_ID` added to `.env`
   - ✅ EAS Project ID configured in `app.json`
6. **App Integration**:
   - ✅ NotificationProvider wrapped in `app/_layout.tsx`
   - ✅ useNotificationSetup hook initialized

### 🔍 What to Verify

1. **Database Table**: Ensure `push_notification_tokens` table exists in Supabase
2. **Token Registration**: Verify tokens are being saved to the database
3. **Permissions**: Test on a real device (push notifications don't work on simulators)

---

## Database Setup

### Required Table Structure

Run this SQL in your Supabase SQL Editor if the table doesn't exist:

```sql
-- Create push_notification_tokens table
CREATE TABLE IF NOT EXISTS push_notification_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    token TEXT NOT NULL,
    platform TEXT NOT NULL CHECK (platform IN ('ios', 'android', 'web')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_push_tokens_user_id ON push_notification_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_push_tokens_active ON push_notification_tokens(is_active);
CREATE UNIQUE INDEX IF NOT EXISTS idx_push_tokens_unique ON push_notification_tokens(user_id, token, platform);

-- Enable RLS
ALTER TABLE push_notification_tokens ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own tokens"
    ON push_notification_tokens FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tokens"
    ON push_notification_tokens FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tokens"
    ON push_notification_tokens FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tokens"
    ON push_notification_tokens FOR DELETE
    USING (auth.uid() = user_id);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_push_notification_tokens_updated_at
    BEFORE UPDATE ON push_notification_tokens
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
```

### Verify Table Exists

Run the SQL in `scripts/check-push-tokens.sql` to verify the table structure and view existing tokens.

---

## Testing Steps

### 1. Test on a Real Device

**Important**: Push notifications only work on physical devices, not simulators/emulators.

#### For iOS:

```bash
# Build development client
npx expo run:ios --device

# Or use Expo Go (limited push notification support)
npx expo start
# Scan QR code with Expo Go app
```

#### For Android:

```bash
# Build development client
npx expo run:android --device

# Or use Expo Go
npx expo start
# Scan QR code with Expo Go app
```

### 2. Access Test Screen

Once your app is running on a device:

1. Navigate to the test screen: `/test-notifications`
2. You should see:
   - Your user ID
   - Permission status
   - Push token (if permissions granted)

### 3. Request Permissions

1. Tap "Request Permissions" button
2. Accept the notification permission prompt
3. Your push token should appear on screen

### 4. Test In-App Notifications

These work without push permissions:

1. Tap "Test System Notification"
2. Tap "Test Order Notification"
3. Tap "Test Chat Notification"

You should see notifications appear at the top of the screen.

### 5. Test Local Push Notifications

These require push permissions:

1. Ensure permissions are granted
2. Tap "Test Local Push"
3. Put app in background
4. You should receive a push notification

### 6. Verify Token in Database

Run this query in Supabase SQL Editor:

```sql
SELECT
    id,
    user_id,
    token,
    platform,
    is_active,
    created_at
FROM
    push_notification_tokens
WHERE
    user_id = 'YOUR_USER_ID'
ORDER BY
    created_at DESC;
```

Replace `YOUR_USER_ID` with your actual user ID from the test screen.

### 7. Test Remote Push Notifications

#### Option A: Using the Test Script

1. Copy your push token from the test screen
2. Run the test script:

```bash
node scripts/send-test-push.js "ExponentPushToken[YOUR_TOKEN_HERE]"
```

#### Option B: Using Expo's Push Notification Tool

1. Go to https://expo.dev/notifications
2. Paste your push token
3. Enter a title and message
4. Click "Send a Notification"

#### Option C: Using curl

```bash
curl -H "Content-Type: application/json" \
     -X POST https://exp.host/--/api/v2/push/send \
     -d '{
  "to": "ExponentPushToken[YOUR_TOKEN_HERE]",
  "title": "Test from curl",
  "body": "This is a test notification",
  "data": {"type": 3}
}'
```

### 8. Test from Your Backend

If you have a backend service, you can send notifications using the Expo Push API:

```javascript
// Example backend code
const sendPushNotification = async (expoPushToken, title, body, data) => {
  const message = {
    to: expoPushToken,
    sound: "default",
    title: title,
    body: body,
    data: data,
    badge: 1,
    priority: "high",
  };

  const response = await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify([message]),
  });

  return await response.json();
};

// Usage
await sendPushNotification(
  "ExponentPushToken[xxxxxx]",
  "New Order",
  "You have a new order!",
  { type: 1, order_id: "12345" }
);
```

---

## Notification Flow

### When User Logs In:

1. `useNotificationSetup` hook is called
2. `notificationService.initialize(userId)` is executed
3. Service loads user preferences from database
4. If push notifications enabled, registers for push notifications
5. Gets Expo push token
6. Saves token to `push_notification_tokens` table
7. Sets up notification listeners

### When Notification is Received:

1. **Foreground**:
   - `handleForegroundNotification` is called
   - Checks if notifications should be shown (preferences, quiet hours)
   - Creates in-app notification
   - Triggers haptic feedback
   - Displays notification banner

2. **Background/Killed**:
   - System shows notification
   - User taps notification
   - `handleNotificationTap` is called
   - App navigates to relevant screen

---

## Troubleshooting

### Token Not Appearing

1. Check if you're on a real device (not simulator)
2. Verify permissions are granted
3. Check console for errors
4. Ensure `EXPO_PUBLIC_PROJECT_ID` is set in `.env`

### Token Not Saving to Database

1. Check Supabase logs for errors
2. Verify `push_notification_tokens` table exists
3. Check RLS policies are correct
4. Verify user is authenticated

### Notifications Not Received

1. Verify token is active in database
2. Check notification preferences in database
3. Test with Expo's push notification tool first
4. Check device notification settings
5. Ensure app has notification permissions

### Notifications Not Showing in Foreground

1. Check `Notifications.setNotificationHandler` configuration
2. Verify `shouldShowAlert` is true
3. Check if quiet hours are enabled
4. Verify notification preferences

---

## Testing Checklist

- [ ] Database table `push_notification_tokens` exists
- [ ] App runs on physical device
- [ ] User is logged in
- [ ] Notification permissions granted
- [ ] Push token appears in test screen
- [ ] Push token saved to database
- [ ] In-app notifications work
- [ ] Local push notifications work
- [ ] Remote push notifications work (Expo tool)
- [ ] Remote push notifications work (backend)
- [ ] Notifications work in foreground
- [ ] Notifications work in background
- [ ] Notification tap navigation works
- [ ] Quiet hours feature works
- [ ] Notification preferences work

---

## Next Steps

1. **Test on Device**: Run the app on a physical device
2. **Verify Database**: Check if tokens are being saved
3. **Test Remote Push**: Use the test script or Expo's tool
4. **Integrate Backend**: Add push notification sending to your backend
5. **Test All Scenarios**: Foreground, background, killed app states

---

## Useful Commands

```bash
# Start development server
npx expo start

# Run on iOS device
npx expo run:ios --device

# Run on Android device
npx expo run:android --device

# Check Expo project info
npx expo whoami
npx expo config

# Send test push notification
node scripts/send-test-push.js "ExponentPushToken[xxx]"
```

---

## Resources

- [Expo Push Notifications Guide](https://docs.expo.dev/push-notifications/overview/)
- [Expo Push Notification Tool](https://expo.dev/notifications)
- [Expo Push API](https://docs.expo.dev/push-notifications/sending-notifications/)
- [Testing Push Notifications](https://docs.expo.dev/push-notifications/testing/)
