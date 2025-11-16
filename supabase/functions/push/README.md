# Push Notification Supabase Edge Function

This Supabase Edge Function handles sending push notifications via the Expo Push API.

## Features

- ✅ Send to specific users by user ID
- ✅ Send to specific push tokens
- ✅ Fetch active tokens from database
- ✅ CORS support for web clients
- ✅ Error handling and logging
- ✅ Batch sending support

## API

### Endpoint

```
POST /functions/v1/push
```

### Request Body

```typescript
{
  user_ids?: string[];        // Send to these user IDs
  tokens?: string[];          // Send to these specific tokens
  title: string;              // Notification title
  body: string;               // Notification body
  data?: Record<string, any>; // Custom data
  sound?: boolean | string;   // Sound (default: "default")
  badge?: number;             // Badge count
  priority?: "normal" | "high"; // Priority (default: "high")
  channelId?: string;         // Android channel ID
}
```

### Response

```typescript
{
  success: boolean;
  sent_count?: number;
  expo_response?: any;
  error?: string;
}
```

## Usage Examples

### 1. Send to Specific Users

```bash
curl -X POST 'https://your-project.supabase.co/functions/v1/push' \
  -H 'Authorization: Bearer YOUR_ANON_KEY' \
  -H 'Content-Type: application/json' \
  -d '{
    "user_ids": ["user-123", "user-456"],
    "title": "New Order",
    "body": "You have a new order!",
    "data": {
      "type": 1,
      "order_id": "order-789"
    }
  }'
```

### 2. Send to Specific Tokens

```bash
curl -X POST 'https://your-project.supabase.co/functions/v1/push' \
  -H 'Authorization: Bearer YOUR_ANON_KEY' \
  -H 'Content-Type: application/json' \
  -d '{
    "tokens": ["ExponentPushToken[xxx]"],
    "title": "Test Notification",
    "body": "This is a test message"
  }'
```

### 3. From Your App

```typescript
import { pushNotificationService } from "@/api/notifications/pushService";

// Send to users
await pushNotificationService.sendToUsers(
  ["user-123"],
  "Order Confirmed",
  "Your order has been confirmed!"
);

// Send system announcement
await pushNotificationService.sendSystemAnnouncement(
  "Maintenance Notice",
  "The app will be under maintenance tonight."
);
```

## Setup

### 1. Deploy Function

```bash
supabase functions deploy push
```

### 2. Set Environment Variables

The function uses these Supabase environment variables (automatically available):

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

### 3. Database Requirements

Requires `push_notification_tokens` table:

```sql
CREATE TABLE push_notification_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  token TEXT NOT NULL,
  platform TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

## Testing

### Local Testing

```bash
# Start Supabase locally
supabase start

# Deploy function locally
supabase functions deploy push --no-verify-jwt

# Test the function
curl -X POST 'http://127.0.0.1:54321/functions/v1/push' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -d '{
    "tokens": ["ExponentPushToken[YOUR_TOKEN]"],
    "title": "Test",
    "body": "Hello from local function!"
  }'
```

### From App Test Screen

1. Navigate to `/test-notifications`
2. Grant permissions and get push token
3. Use "Test Supabase Function" button
4. Check logs in Supabase dashboard

## Error Handling

The function handles these error cases:

- Missing or invalid request body
- Database connection errors
- Expo Push API errors
- Invalid push tokens

All errors are logged and returned in the response.

## Monitoring

### Logs

View function logs in Supabase Dashboard:

1. Go to Edge Functions
2. Select `push` function
3. View Logs tab

### Metrics

Monitor in Supabase Dashboard:

- Invocation count
- Error rate
- Response time
- Success rate

## Security

- Uses Supabase RLS for database access
- Requires valid JWT token
- Service role key for database operations
- CORS configured for web access

## Deployment

### Production

```bash
# Deploy to production
supabase functions deploy push

# Verify deployment
supabase functions list
```

### Environment Variables

No additional environment variables needed - uses Supabase built-ins.

## Troubleshooting

### Function Not Found

```bash
supabase functions list
supabase functions deploy push
```

### Database Errors

- Check if `push_notification_tokens` table exists
- Verify RLS policies are correct
- Check user permissions

### Expo Push Errors

- Verify push tokens are valid
- Check Expo Push API status
- Ensure tokens are not expired

### CORS Issues

- Function includes CORS headers
- Check request headers match allowed headers
- Verify origin is allowed

## Related Files

- `api/notifications/pushService.ts` - Client service
- `utils/testNotifications.ts` - Test utilities
- `app/test-notifications.tsx` - Test UI
