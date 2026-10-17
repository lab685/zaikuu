# AGENTS.md

ZaiKuu — multi-vendor marketplace app (student + vendor roles) built with Expo SDK 57 / React Native (New Architecture on), expo-router v6 with typed routes, TypeScript strict (`@/*` maps to repo root), NativeWind/Tailwind, TanStack Query v5, Supabase (auth, Postgres, realtime, push edge function).

## Commands

- Dev server: `npm start` · native dev builds: `npm run android` / `npm run ios` · web: `npm run web`
- Lint: `npm run lint` · Typecheck: `npx tsc --noEmit`
- No test framework is configured. Verify changes with lint + `tsc --noEmit` filtered to files you touched, plus a manual run.
- Never run `npm run reset-project` — it moves `app/` into `app-example/` and creates a blank project.

## Dirty baselines — do not mass-fix

- Lint baseline is not clean (~6 pre-existing errors, ~280 warnings, mostly `prettier/prettier`). Don't add new issues; don't reformat untouched files.
- `tsc --noEmit` already fails with errors across ~20 files. Only fix or check errors in code you changed.

## Environment

- Supabase environment selection lives in `config/database.ts` — flip `ACTIVE_DB_ENV` between `"local"` / `"prod"` (one line, Metro hot-reloads the running app). EAS builds override it via `EXPO_PUBLIC_ACTIVE_ENV` set per-profile in `eas.json` (development=local, preview/production=prod).
- `EXPO_PUBLIC_SESSION_EXPIRY_DAYS` is defined in `.env`. Client-visible env vars must use the `EXPO_PUBLIC_` prefix; changes require restarting the dev server.
- Local dev DB: `npx supabase start` → API `127.0.0.1:54321`, Studio `127.0.0.1:54323`, Mailpit `127.0.0.1:54324`.
- A device/EAS build cannot reach `127.0.0.1` — to test against your local DB from a phone, replace the local URL in `config/database.ts` with your PC's LAN IP and stay on the same Wi-Fi.
- `google-services.json` (gitignored) is resolved by `app.config.js`: `GOOGLE_SERVICES_JSON` env var → repo root → `android/app/`.
- `android/` and `ios/` are gitignored local prebuild output; don't commit them.

## Architecture

- Two role-based UIs behind route groups: `app/(tabs)/` = student/customer, `app/(vendor-tabs)/` = vendor. `components/RoleBasedRouter.tsx` sends students → `/(tabs)`, vendors → `/(vendor-tabs)/dashboard`, unauthenticated → `/auth/login`. See `docs/role-based-navigation.md`.
- Data flow: screens → hooks (`hooks/use*.ts`, TanStack Query) → API clients (`api/<domain>/<X>Client.ts` implementing sibling `I<X>Client.ts`, call Supabase directly) → types in `models/*Models.ts`. Single Supabase client: `utils/supabase.ts`.
- `models/database.ts` hand-maintains table entity types that must mirror the SQL in `supabase/migrations/`. Schema changes = new migration file here + update `database.ts`.
- Global providers (Cart, Notification, Theme) live in `contexts/` and are wired in `app/_layout.tsx`.
- Prefer `hooks/useEnhancedQuery.ts` / standard react-query mutations over ad-hoc fetch-in-useEffect; it supports offline caching via an `offlineKey`.

## Conventions

- **NEVER update, alter, or delete the remote (prod) Supabase database on your own.** All DB changes must be made as local migration files in `supabase/migrations/` and tested locally. Clearly tell the user exactly what SQL/commands they need to run against the remote project. Only touch the remote DB if the user explicitly asks for it.
- Commits use conventional prefixes, lowercase: `feat: ...`, `fix: ...`; PRs merge into `main`.
- `api/` and `models/` intentionally have **no** barrel/index files (removed on purpose) — import from concrete paths. Exception: `hooks/index.ts` exists.
- Toasts via helpers in `utils/toastUtils.ts`; error handling centralized in `utils/errorHandler.ts`.
- Push notifications don't work in Expo Go — use a development build; test pushes with `node scripts/send-test-push.js`.

## PLANNING MODE

- Always ask clarifying questions
- Never assume design, tech stack or features
- Use deep-dive sub-agents to assist with research
- Use deep-dive sub-agents to review the different aspects of your plan before presenting to the user

## CHANGE / EDIT MODE

- Never implement features yourself when possible - use sub-agents!
- Identify changes from the plan that can be implemented in parallel, and use sub-agents to implement the features efficiently
- When using sub-agents to implement features, act as a coordinator only
- After completing features (large or small), always run commands like lint, type check and next build to check code quality

## Reference material

- `.kiro/specs/zaikuu-app-improvements/` — requirements/design/tasks specs.
- `docs/` — per-feature implementation notes (realtime, notifications, multi-device, cart). Consult before touching those subsystems; some may be stale vs. code.
