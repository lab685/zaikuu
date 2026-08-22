# TypeScript Types Workflow for Supabase in Zaikuu

## 1. Type Generation Commands

To generate TypeScript types directly from Supabase schema:

### From Local Development Database
```bash
npx supabase gen types typescript --local > models/database.types.ts
```

### From Remote Supabase Project
```bash
npx supabase gen types typescript --project-id <your-project-ref> > models/database.types.ts
```

---

## 2. Integrating with Zaikuu Models

In Zaikuu, domain models are organized under `models/`:
- `models/database.ts`: Core entities mapping 1:1 with DB tables.
- `models/*Models.ts`: Feature-specific models (`ordersModels.ts`, `productsModels.ts`, etc.).
- `models/enums.ts`: TypeScript enums matching Postgres enum types.

When schema changes occur:
1. Generate `models/database.types.ts`.
2. Update the corresponding interfaces in `models/database.ts` or domain model files.
3. Verify type-safety across `api/` hooks and services.
