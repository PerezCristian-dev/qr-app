# Mesero — Claude Code Context

This file is read automatically by Claude Code at the start of every session.
Keep it short and prescriptive. For deeper context, link to the longer docs.

> **Rebrand in progress.** The product is being renamed from "Mesero" to "Mesero". The user-visible UI says Mesero. The package names (`@mesero/*`), code symbols (`MeseroApp`, `useMeseroStore`, etc.) and most docs still say Mesero — see [`tasks/00-rebrand-mesero-to-mesero.md`](./tasks/00-rebrand-mesero-to-mesero.md) for the deep refactor. When writing new code, use Mesero. When editing existing code, only rename if you're explicitly working on task 00 (otherwise you'll cause merge churn).

---

## What this project is

Mesero (currently being rebranded from Mesero) is a QR-based restaurant ordering platform built for the Dominican Republic. Diners scan a QR at their table, order in Spanish (or English for tourist zones), and pay by cash, card (via Azul), or bank transfer. Restaurant staff manage everything from a web dashboard.

It is a **multi-tenant SaaS** — each restaurant's data is fully isolated. Mixing data between tenants is a P0 bug.

---

## Stack

- **Monorepo:** pnpm workspaces + Turborepo
- **TypeScript** everywhere, strict mode on
- **Frontends:** Next.js 14 (App Router), Tailwind CSS, Zustand for client state
- **Backend:** Next.js API routes (consolidated into the customer + dashboard apps for MVP)
- **Database:** PostgreSQL via Prisma; row-level security as a defense-in-depth layer
- **Auth:** NextAuth (email magic link)
- **Real-time:** Server-Sent Events (will swap to Pusher later)
- **Payments:** Azul / CardNet
- **Messaging:** Twilio WhatsApp Business API, SendGrid email
- **Hosting:** Vercel (apps), Neon (Postgres), DigitalOcean Spaces (images)

---

## Where things live

| Path | Contents |
|---|---|
| `apps/customer/` | Diner-facing PWA. Routes at `/m/[restaurantSlug]/[tableNumber]` |
| `apps/dashboard/` | Restaurant staff app. NextAuth-protected. |
| `packages/db/` | Prisma schema, migrations, seed, and the **tenant-scoped client wrapper**. |
| `packages/shared/` | Pricing math, types, Zod schemas, i18n strings. Used by both apps. |
| `docs/ARCHITECTURE.md` | Multi-tenancy strategy, data flow, perf targets. |
| `docs/COMPLIANCE.md` | DGII (NCF / e-CF), ITBIS, Ley 172-13. Read before touching tax or PII. |
| `docs/PRICING.md` | The "free + transaction fee" business model. |
| `BUILD_PLAN.md` | Active task list. Pick up the next pending task here. |
| `tasks/` | Detailed per-task instructions. Each task is self-contained. |

---

## Critical rules — break these and things explode

### Multi-tenancy
- **NEVER** `import { PrismaClient } from '@prisma/client'` outside `packages/db/src/`.
- Always: `import { getDb } from '@mesero/db'; const db = getDb(tenantId);`
- The wrapper auto-injects `tenantId` into every query. Postgres RLS is the second-line defense (see `packages/db/prisma/migrations/.../rls.sql`).
- For Mesero-staff support tooling that needs cross-tenant access: `getAdminDb()` — wrap every call in `auditLog.create()`.

### Money
- Stored as INTEGER centavos. `525.00 pesos` → `52500` in DB.
- Field naming convention: `priceCents`, `amountCents`, `lineTotalCents`, `totalCents`. Never float fields.
- Display via `formatDOP()` or `formatDOPDecimal()` from `@mesero/shared`. Never roll your own formatter.
- Server **always recomputes totals** from the cart. Never trust the client's totals.

### Validation
- Every API route validates the request body with a Zod schema from `@mesero/shared/schemas`.
- New endpoint → add the schema next to the existing ones, then `z.infer<typeof FooSchema>` for the type.
- Bad input → `NextResponse.json({ error, issues }, { status: 400 })`.

### i18n
- Spanish primary, English secondary (Punta Cana / Cabarete tourists).
- All user-visible strings go through `@mesero/shared/i18n`.
- Adding a new string: add to **both** `es` and `en` in one PR. The `t()` helper falls back to the key if a translation is missing — don't ship that.

### Compliance
- ITBIS (18%) and the legal 10% service charge are **separate line items** on every order, displayed separately.
- NCF must be assigned sequentially from the tenant's NcfRange. Race conditions here are bugs.
- Never log PII (phone, name) at INFO. Use DEBUG with an explicit redaction step.

---

## Code conventions

- 2-space indent. Single quotes. Trailing commas. Semis. (See `.prettierrc`.)
- Files: kebab-case for routes (`order-status/route.ts`), PascalCase for components (`OrderQueue.tsx`), camelCase for utilities (`pricing.ts`).
- Functional components and hooks only. No class components.
- Tailwind for styling. Custom classes go in `globals.css` only when truly shared.
- Comments are for **why**, not **what**. If the code needs comments to be understood, refactor it. (One exception: TODO/PHASE comments that mark known-incomplete work.)
- TypeScript strict. `any` is forbidden — use `unknown` or define a real type.
- Imports order: external packages → internal packages → relative imports.

---

## Common tasks

| Task | Where to start |
|---|---|
| Add a new diner screen | Pattern in `apps/customer/app/m/[restaurantSlug]/[tableNumber]/MeseroApp.tsx` |
| Add a new API route | Pattern in `apps/customer/app/api/orders/route.ts` |
| Add a new DB model | Edit `packages/db/prisma/schema.prisma`, run `pnpm db:migrate dev`, the tenant wrapper handles scoping if you add the model name to `TENANT_SCOPED_MODELS` in `packages/db/src/client.ts` |
| Add a translation key | `packages/shared/src/i18n.ts` (es and en). Type is auto-inferred. |
| Add a Zod schema | `packages/shared/src/schemas.ts` |
| Add a dashboard page | `apps/dashboard/app/(dashboard)/...` (auth-protected route group) |

---

## How to work on a task from `tasks/`

1. Read `BUILD_PLAN.md` to see the queue.
2. Open `tasks/NN-name.md` for the next pending task.
3. Update its frontmatter `status:` from `pending` to `in_progress` and add your name to `owner:` (if working in a team).
4. Read it fully, including "Gotchas" and "Manual verification."
5. Build the task. Stay in scope. If you discover follow-up work, write a new task file rather than expanding this one.
6. Run the manual verification steps yourself before claiming done.
7. Mark `status: done`, add a `## Completion notes` section with anything the next person should know.
8. Update `BUILD_PLAN.md` task table.
9. Open the next task.

---

## Don't do these

- Don't fix things that aren't broken. Stay scoped to the task.
- Don't add a new dependency without checking for an existing alternative in `package.json`. Bundle size matters on mobile.
- Don't write a test that just exercises the code without testing behavior. Test the behavior the user cares about.
- Don't ship cross-tenant queries. The app should not even try.
- Don't add unrequested features. The ROADMAP is long enough.
- Don't introduce a new state-management library. Zustand is the answer for client state.
- Don't bypass `getDb()` for "performance." If `getDb()` is too slow, the architecture is wrong, not the wrapper.
- Don't skip Zod on a "trusted" route. There is no trusted route on the public internet.

---

## Quick commands

```bash
# First-time setup
pnpm install
cp .env.example .env.local
docker run -d --name mesero-pg -p 5432:5432 -e POSTGRES_PASSWORD=mesero -e POSTGRES_DB=mesero postgres:16
pnpm db:migrate
pnpm db:seed

# Dev
pnpm dev                  # both apps in parallel
pnpm dev:customer         # just diner PWA on :3000
pnpm dev:dashboard        # just dashboard on :3001

# Database
pnpm db:migrate           # create/apply a new migration
pnpm db:studio            # visual DB browser
pnpm db:seed              # reload sample data

# Quality
pnpm typecheck
pnpm lint
pnpm build                # production build (validates everything compiles)
```

---

## Want more context?

- **Overall plan / phases:** [`ROADMAP.md`](./ROADMAP.md)
- **Active task queue:** [`BUILD_PLAN.md`](./BUILD_PLAN.md)
- **Architecture:** [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
- **Pricing model:** [`docs/PRICING.md`](./docs/PRICING.md)
- **Compliance / DR rules:** [`docs/COMPLIANCE.md`](./docs/COMPLIANCE.md)
