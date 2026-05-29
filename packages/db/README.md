# @mesero/db

Prisma schema, migrations, seed, and the tenant-scoped client wrapper.

## Quickstart

```bash
# Generate the Prisma client
pnpm db:generate

# Run migrations against the local DB
pnpm db:migrate

# Seed sample restaurant data
pnpm db:seed

# Open Prisma Studio
pnpm db:studio
```

## Critical: never import @prisma/client directly

App code must always go through `getDb(tenantId)` from `@mesero/db`. This guarantees every query is tenant-scoped — there is no way to forget.

```ts
import { getDb } from '@mesero/db';

const db = getDb(tenantId);
const orders = await db.order.findMany({ where: { status: 'RECEIVED' } });
// ↑ tenantId is auto-injected into the where clause
```

For Mesero platform admins doing cross-tenant operations:

```ts
import { getAdminDb } from '@mesero/db';

const db = getAdminDb();
// Wrap every call in audit logging
```

There is an ESLint rule (added in Phase 1) that blocks direct `@prisma/client` imports anywhere except `packages/db/src/`.

## Money

All currency stored as INTEGER centavos (DOP × 100). Use `priceCents`/`amountCents` field names. Never use floats for money.

```ts
const price = 525.00; // pesos
const stored = 52500; // centavos — what goes in the DB
```

## Multi-tenancy in Postgres

The Prisma middleware enforces tenant scoping at the application layer. Postgres Row-Level Security (RLS) is the second line of defense. RLS policies are added in a manual migration after the initial schema migration.

See `docs/ARCHITECTURE.md` for the full multi-tenancy story.
