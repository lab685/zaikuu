# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Supabase / Database (Local Dev)

### Quick Start

```bash
# 1. Start local Supabase stack (Postgres, Auth, Realtime, Storage, Edge Functions)
npx supabase start

# 2. Apply migrations + seed (seed disables push webhook locally)
npx supabase db reset

# 3. Start the Expo app
npm start
```

### Environment Selection

Flip `ACTIVE_DB_ENV` in `config/database.ts` between `"local"` and `"prod"`. EAS builds override via `EXPO_PUBLIC_ACTIVE_ENV` in `eas.json`.

### Push Notifications

The DB webhook trigger (`notifications` → push edge function) is **enabled locally by default**, pointing at the local edge runtime (`http://kong:8000/functions/v1/push`). No outbound HTTP to prod. Prod URL is seeded by migration; auth key is set once via Dashboard (never in repo).

- Test pushes locally: `node scripts/send-test-push.js` (bypasses DB webhook) or place an order with a dev build + app backgrounded
- Full incident + ops runbook: [`docs/PUSH_WEBHOOK_TRIGGER.md`](docs/PUSH_WEBHOOK_TRIGGER.md)

### Common Commands

| Task | Command |
|------|---------|
| View local Studio | `npx supabase studio` |
| Run SQL in local DB | `npx supabase db query "SELECT ..."` |
| Generate TS types from local schema | `npx supabase gen types typescript --local > types/supabase.ts` |
| Lint + typecheck | `npm run lint && npx tsc --noEmit` |

---

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
