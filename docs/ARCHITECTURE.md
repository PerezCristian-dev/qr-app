# Architecture

How Mesero is put together, why, and the design constraints that drove the decisions.

---

## High-level diagram

```
            ┌──────────────────────────────────────────────────────┐
            │                    Diner's phone                     │
            │  (PWA, no app install — just scan QR and go)         │
            └─────────────────────┬────────────────────────────────┘
                                  │ HTTPS
                                  ▼
            ┌──────────────────────────────────────────────────────┐
            │           customer Next.js app (apps/customer)       │
            │  · /m/[slug]/[table]  diner ordering experience      │
            │  · /api/orders        REST endpoints                 │
            │  · /api/orders/.../stream   Server-Sent Events        │
            └─────────────────────┬────────────────────────────────┘
                                  │
                                  │ Prisma (tenant-scoped)
                                  ▼
            ┌──────────────────────────────────────────────────────┐
            │                  PostgreSQL                          │
            │  Single DB, tenant_id on every row, row-level         │
            │  security policies as second-line defense             │
            └─────────────────────▲────────────────────────────────┘
                                  │
                                  │ Prisma (tenant-scoped)
                                  │
            ┌─────────────────────┴────────────────────────────────┐
            │       dashboard Next.js app (apps/dashboard)         │
            │  · NextAuth (email magic link)                        │
            │  · /orders        live queue                          │
            │  · /menu          dish management                     │
            │  · /tables        QR codes                            │
            │  · /analytics     today's sales                       │
            └──────────────────────────────────────────────────────┘
                                  │
                                  ▼
                    ┌───────────────────────────┐
                    │ Restaurant tablet (KDS)    │
                    │ Just a browser pointed at  │
                    │ /kds — auto-refreshes       │
                    └───────────────────────────┘
```

External services:
- **Azul / CardNet** — DR card payment gateways
- **Twilio WhatsApp Business API** — receipts, status notifications
- **SendGrid** — email receipts
- **DigitalOcean Spaces (S3)** — menu item images
- **DGII** — electronic invoicing (e-CF / NCF) when activated per tenant
- **Sentry** — error tracking
- **Pusher** — optional, only if SSE proves insufficient at scale

---

## Why a monorepo

Three reasons:

1. **Shared types.** The customer app, the dashboard, and the database all need to agree on the shape of an Order. With a monorepo + a `@mesero/shared` package, the type is defined once.
2. **Shared pricing math.** ITBIS, service charge, and tip math have to match between the diner's checkout screen and the dashboard's sales report. One module, two consumers.
3. **Atomic changes across apps.** When you add a new field to an order, you update the schema, the customer app, and the dashboard in one PR.

Cost: more setup complexity. We accept it.

---

## Why Next.js for both apps

- One framework to learn, one to deploy.
- Server-side rendering keeps the diner's first-paint fast on spotty Dominican mobile data.
- API routes mean the backend lives next to the frontend that uses it — no separate API service for MVP.
- Easy to split into separate services later if needed: `apps/api` becomes its own thing without rewriting either app.

---

## Multi-tenancy

This is the most important architectural decision in the system. A bug here means restaurant A sees restaurant B's orders. That is unacceptable.

### Strategy: shared database, `tenantId` on every row, enforced at the ORM layer + Postgres RLS as backup

```prisma
model Order {
  id        String   @id @default(cuid())
  tenantId  String   // ← REQUIRED on every tenant-scoped table
  tableId   String
  status    OrderStatus
  // ...
  tenant    Tenant   @relation(fields: [tenantId], references: [id])
  @@index([tenantId, status])
  @@index([tenantId, createdAt])
}
```

### Three layers of enforcement

**Layer 1 — Application code (primary).** Every Prisma client instance is created with a tenant context. The `packages/db` package exports a `getDb(tenantId)` function that returns a Prisma client with a middleware that auto-injects `where: { tenantId }` into every read and `data: { tenantId }` into every write. There is no way to query without a tenant context — calling Prisma directly is forbidden by ESLint rule.

**Layer 2 — Postgres Row-Level Security (backup).** Every tenant-scoped table has an RLS policy: `USING (tenant_id = current_setting('app.current_tenant')::text)`. The application sets `SET LOCAL app.current_tenant = '...'` at the start of every transaction. If application code somehow forgets to scope a query, RLS rejects it.

**Layer 3 — Per-tenant API keys (future).** When we expose a public API to integrations, every API key is scoped to one tenant; the auth layer never sees raw tenant IDs.

### What is NOT tenant-scoped

A few things are intentionally global:
- The Mesero platform users (the people working at Mesero, who can see across tenants for support)
- Postal code / city reference data
- Audit logs (these have a tenantId field, but the audit table itself is queryable globally by Mesero admins)

---

## Data flow: a complete order

1. Diner scans QR — URL is `/m/sabor-criollo/7?qr=tk_abc123`
2. Customer app resolves the slug → `restaurantId` and validates the table token
3. App loads the menu (cached at the edge for 60 seconds, keyed by `restaurantId`)
4. Diner adds items, fills checkout form, taps "Confirmar pedido"
5. `POST /api/orders` with body `{ tableId, items, customer, tipPct, payment }`
6. API:
   - Resolves tenant from the table
   - Begins a transaction with `SET LOCAL app.current_tenant`
   - Creates the order in `recibida` state
   - If payment is `card`: calls Azul, stores the pending payment, returns redirect URL
   - If payment is `cash`: order is locked in immediately
   - Publishes a real-time event to the dashboard (SSE channel `tenant:abc123:orders`)
   - Returns the order ID
7. Customer app navigates to `/m/sabor-criollo/7/o/order_xyz` (the tracking screen)
8. Tracking screen opens an SSE connection to `/api/orders/order_xyz/stream`
9. Dashboard staff sees the order pop in. They tap "Preparando."
10. The PATCH triggers an SSE event. Diner's screen updates instantly.
11. Repeat for "Lista" and "Servida."
12. On "Servida," card payment is captured (or cash is recorded as collected). Loyalty stamp is awarded if the customer phone matches.
13. Receipt is sent via WhatsApp.

---

## Real-time strategy

**MVP — Server-Sent Events (SSE).** Built into Next.js with no extra infrastructure. One-way (server → client) is exactly what we need; the client triggers updates via regular POST/PATCH. Works on every modern browser. Auto-reconnects.

**When to upgrade — Pusher or Socket.io.** When we have either: (a) more than 500 concurrent connections per server, (b) bidirectional needs (e.g. typing indicators in a future chat feature), or (c) need for complex channel subscriptions. Migration is straightforward because the client interface is already abstracted in `lib/realtime.ts`.

---

## Authentication

### Diners — anonymous
Diners don't sign up. The QR URL contains a `tableId`. The app stores a session cookie scoped to that table; clearing it just resets the cart. We never collect more than the diner volunteers (name + phone for receipts).

### Staff — NextAuth with email magic link
Restaurant staff get a magic link in their email. No passwords. Sessions last 30 days, refresh on activity. Roles are stored on the user-tenant relationship: `OWNER`, `MANAGER`, `WAITER`, `KITCHEN`.

### Mesero team — same NextAuth, but with the `staff` flag
Mesero employees can impersonate any tenant for support purposes. Every impersonation is logged. They cannot modify financial data without a second layer of approval.

---

## Security checklist (Phase 1)

- [ ] All tenant-scoped tables have a `tenantId` column and a composite index
- [ ] All Prisma queries go through the tenant-scoped wrapper
- [ ] Postgres RLS policies enabled and tested
- [ ] Magic link tokens are single-use, expire in 15 minutes
- [ ] Session cookies are `httpOnly`, `Secure`, `SameSite=Lax`
- [ ] CSRF protection on all state-changing routes (NextAuth handles this)
- [ ] Rate limiting on `/api/orders` (10/minute per IP)
- [ ] Input validation with Zod on every API route
- [ ] No PII in URLs or logs (sanitize phone numbers, names)
- [ ] HTTPS-only via Cloudflare
- [ ] Dependabot enabled

---

## Performance targets

| Metric | Target | Why |
|---|---|---|
| First contentful paint (3G) | < 2s | Diners on cellular, lots of edge cases in DR |
| Menu load | < 500ms (cached) | Edge cache, 60s TTL per restaurant |
| Order placement → kitchen sees it | < 800ms p95 | UX feels instant; staff trust the system |
| Status update push to diner | < 1s | Server-side change to client visible |
| Dashboard query (today's sales) | < 300ms | Aggregate query with proper indexes |

---

## Hosting (Phase 1 plan)

| Component | Where | Cost (estimate) |
|---|---|---|
| Customer + dashboard apps | Vercel | $0 free tier → $20/mo Pro when we outgrow it |
| PostgreSQL | Neon (free tier → $19/mo Launch) | $0–19/mo |
| Image storage | DigitalOcean Spaces | $5/mo flat |
| WhatsApp messaging | Twilio | ~$0.005 / message |
| Email | SendGrid | $0 (100/day free) |
| Errors | Sentry | $0 (Developer plan) |

Total Phase 1 infra: **under $50/month** even at 100 active restaurants.

When we move to Phase 4 (300+ restaurants, real volume), we'll likely move to:
- Vercel Pro or Railway (~$200/mo)
- Neon Scale or self-hosted RDS ($100/mo)
- Pusher or self-hosted Socket.io ($50/mo)

Total Phase 4 infra: **~$400/month**, supporting 10k+ orders/day.

---

## Things explicitly designed to be replaceable later

- **API routes inside Next.js → standalone API service.** When the API surface grows beyond what's comfortable in Next.js, we extract `apps/api` and the frontends call it via fetch. The shared package contains the types, so this migration is mechanical.
- **SSE → Pusher.** `lib/realtime.ts` exports `subscribe(channel, handler)` — implementation can swap.
- **Twilio → Meta WhatsApp Cloud API.** Twilio is faster to set up; Meta's direct API is cheaper at scale.
- **NextAuth → Clerk or Auth0.** If we need SSO for restaurant chains, swap the auth provider; the user model stays the same.

The architecture trades some upfront flexibility for shipping speed. Each replaceable component has a thin abstraction so the swap is days of work, not weeks.
