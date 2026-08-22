# Supabase Edge Functions Guide for Zaikuu

## 1. Existing Edge Functions

- **`supabase/functions/push`**: Handles sending Expo push notifications (used for order status updates, chat alerts, and announcements).

---

## 2. Local Testing & Invocation

1. **Serve the edge function locally**:
   ```bash
   npx supabase functions serve push --no-verify-jwt
   ```

2. **Test invocation with curl or PowerShell**:
   ```bash
   curl -i --location --request POST 'http://localhost:54321/functions/v1/push' \
     --header 'Authorization: Bearer <ANON_KEY>' \
     --header 'Content-Type: application/json' \
     --data '{"tokens":["ExponentPushToken[...]"],"title":"Test Order","body":"Your order is ready!"}'
   ```

---

## 3. Deployment

```bash
# Deploy a single function
npx supabase functions deploy push

# Deploy all functions
npx supabase functions deploy
```

---

## 4. Environment Variables & Secrets

To configure API tokens (e.g., Expo push access token or external payment gateways):
```bash
npx supabase secrets set EXPO_ACCESS_TOKEN=your_token_value
npx supabase secrets list
```
