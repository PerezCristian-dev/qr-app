# Mesero Roadmap

What's pending to turn this from a prototype into a real, paying product.

This is organized in phases. Each phase is a meaningful milestone — you could stop at any phase boundary and have a working product, just with a smaller feature set.

---

## Phase 0 — Foundation (✅ DONE)

What's already built:

- ✅ Monorepo with pnpm + Turborepo
- ✅ Customer PWA prototype (all 9 screens, all features wired with mock data)
- ✅ Multi-tenant Prisma schema
- ✅ Shared types and pricing math
- ✅ Documentation (README, architecture, pricing, compliance)
- ✅ `.env.example` covering every external service

You can run `pnpm dev` and click through the diner flow today — no real data, no payment, no persistence.

---

## Phase 1 — MVP that persists data (2–3 weeks)

Goal: a real diner can place a real order, and a restaurant manager can see it.

### Backend
- [ ] Wire the customer Next.js app to Prisma (replace `lib/data/menu.ts` with DB queries)
- [ ] Implement tenant resolution from the URL (`/m/[restaurantSlug]/[tableId]`) — load the right restaurant
- [ ] `POST /api/orders` — create an order, write to DB, return order ID
- [ ] `GET /api/orders/:id` — fetch order with items + status
- [ ] `PATCH /api/orders/:id/status` — mark order Recibida → Preparando → Lista → Servida
- [ ] Server-Sent Events endpoint `/api/orders/:id/stream` for live status push to the diner
- [ ] Tenant scoping middleware (every Prisma query auto-filters by `tenantId`)

### Restaurant dashboard (the missing half)
- [ ] NextAuth setup with email magic link
- [ ] Login page + role-based middleware (owner / manager / waiter / kitchen)
- [ ] Live order queue page — incoming orders, drag/click to update status
- [ ] Menu management — list, add, edit, mark out-of-stock
- [ ] Today's sales dashboard — total revenue, top items, orders/hour
- [ ] Table & QR management — generate unique QR per table (`qrcode` npm lib)

### Database / infra
- [ ] Real Postgres on Neon or Supabase (free tier is fine for pilot)
- [ ] Database backups (Neon does this automatically)
- [ ] Prisma migration history committed

### Quality
- [ ] Sentry for error tracking on both apps
- [ ] Basic Playwright E2E test for the happy path (scan → order → track)

**At the end of Phase 1:** you can hand a phone to a real Dominican diner, they scan a QR, place an order, the kitchen sees it on a tablet, marks it ready, and the diner sees the status update. **Cash payments only.**

---

## Phase 2 — Real payments + receipts (2–3 weeks)

Goal: diners can pay with card. Restaurants get the legal tax receipts they need.

### Card payments
- [ ] Azul integration — payment page redirect flow, webhook for confirmation
- [ ] CardNet as fallback gateway
- [ ] Pre-auth on order placement, capture on Servida (so we don't charge for orders that get cancelled in the kitchen)
- [ ] Refund flow for cancelled orders

### Bank transfer
- [ ] QR code or account-number display for top 4 banks (BHD, Popular, Banreservas, Scotia)
- [ ] Manual confirmation flow for the staff (they verify, mark paid)

### Tax compliance (DGII)
- [ ] NCF generation — assign a sequential NCF per order from each restaurant's pre-loaded range
- [ ] e-CF integration for restaurants that have DGII certification (tracked behind a feature flag per tenant)
- [ ] Daily report generation for the restaurant's accountant

### Receipts
- [ ] WhatsApp receipt via Twilio Business API
- [ ] Email receipt via SendGrid
- [ ] Customer-side downloadable PDF receipt

### Platform fees
- [ ] Track which orders are "digital paid" vs cash
- [ ] Calculate Mesero's transaction fee (1.5–2% of digital order value)
- [ ] Monthly settlement statement per restaurant

**At the end of Phase 2:** Mesero can process a real card transaction, take its fee, and the restaurant has a legal NCF/e-CF receipt for the diner. **You're now a real product, not a demo.**

---

## Phase 3 — Pilot with 1 restaurant (4–6 weeks of operations)

Goal: prove the model with real volume. Iterate on what breaks.

- [ ] Identify pilot restaurant (recommend Piantini, Naco, or Zona Colonial)
- [ ] On-site setup: print + place QR table tents, train staff
- [ ] Monitor every order for the first 2 weeks; fix bugs daily
- [ ] Daily check-in with owner; weekly metric review
- [ ] Capture quotes / case study material
- [ ] Track: order time saved, average ticket size, tip percentage, order accuracy
- [ ] Iterate on the kitchen workflow (this is where reality differs from the prototype)

### Operations features that the pilot will surface
- [ ] Kitchen Display System (KDS) — dedicated tablet view with audio alerts
- [ ] Print-to-kitchen integration for restaurants that still want paper tickets
- [ ] Order modifications after sending (within a 60-second window)
- [ ] Out-of-stock toggling from the floor
- [ ] Split-the-bill execution flow (currently only the UI exists)
- [ ] Table session resumption — if 4 people sit and one re-scans, recognize the active session

**At the end of Phase 3:** you have one happy paying restaurant, real revenue data, real testimonials, and a list of the next 20 things to fix.

---

## Phase 4 — Multi-restaurant rollout (2–3 months)

Goal: scale to 30–50 restaurants without breaking.

### Self-serve onboarding
- [ ] Restaurant signup flow (no sales call required for small places)
- [ ] Self-serve menu import — CSV upload, photos, pricing
- [ ] Self-serve QR code generation + printable PDFs
- [ ] Onboarding email sequence in Spanish

### Operations at scale
- [ ] Admin panel for the Mesero team — see all tenants, troubleshoot orders
- [ ] Per-tenant feature flags
- [ ] Per-tenant pricing tier (some restaurants get free, others pay add-ons)
- [ ] Automated payment processor reconciliation
- [ ] Customer support inbox with WhatsApp integration

### Loyalty execution
- [ ] Wire the loyalty UI to actual data (currently UI-only)
- [ ] Phone-number lookup across visits within the same tenant
- [ ] Reward redemption flow (order arrives, system applies free dessert)

### Analytics
- [ ] Per-restaurant dashboard — daily / weekly / monthly trends
- [ ] Top items, slowest items, cancelled items
- [ ] Peak-hour analysis
- [ ] Export to Excel for accountants

**At the end of Phase 4:** Mesero is profitable per tenant, you have 30+ restaurants, and the system runs with minimal manual intervention.

---

## Phase 5 — Growth features (ongoing)

Things you do once the platform is humming.

### For diners
- [ ] Allergen filters become genuinely searchable across multiple restaurants
- [ ] "Recently visited" list when a diner scans a Mesero QR for the second time
- [ ] Public review aggregation per restaurant (opt-in)
- [ ] Reservations layered on top of QR menus

### For restaurants
- [ ] Email + WhatsApp marketing tools to message past customers (per restaurant — never cross-tenant)
- [ ] Inventory tracking with low-stock alerts
- [ ] Recipe / cost-of-goods tracking → profitability per dish
- [ ] Integration with accounting software popular in DR (Contabilizate, ContaPlus)
- [ ] Delivery integration with local couriers (independent of UberEats/PedidosYa marketplaces)

### Platform expansion
- [ ] Puerto Rico (similar tax/payment landscape, English-Spanish bilingual)
- [ ] Panama, Costa Rica
- [ ] White-label option for restaurant chains who want their own brand on the diner-facing app

---

## Phase 6 — Hardening (ongoing)

What you do as you scale, not all at once.

### Security
- [ ] SOC 2 Type II audit
- [ ] PCI compliance (currently sidestepped by using hosted Azul payment page)
- [ ] Penetration test annually
- [ ] Bug bounty program

### Reliability
- [ ] Multi-region failover (LATAM + US East)
- [ ] DB read replicas for heavy analytics queries
- [ ] Redis cache layer for menus
- [ ] Status page (status.mesero.do)

### Observability
- [ ] Datadog or Grafana Cloud for metrics
- [ ] Per-tenant SLA dashboards
- [ ] Alerting on order error rate, payment failure rate, KDS latency

---

## What you're NOT building

These were considered and explicitly cut for focus:

- ❌ A delivery marketplace (PedidosYa / UberEats territory — bad economics, brutal competition)
- ❌ A restaurant discovery app (different business; could be a Phase 5+ side product)
- ❌ A POS replacement (integrate with existing POSs instead — too much surface area to build)
- ❌ Native iOS / Android apps for diners (PWA is the whole point; no install friction)
- ❌ A native app for staff (browser-based KDS / dashboard is sufficient and easier to update)

---

## How to use this roadmap

1. Don't try to do all of Phase 1 in week one. Pick the smallest set of features that lets you do **end-to-end**: scan → order → kitchen sees it → status updates → diner sees it. Cash only. Skip auth (use a hardcoded restaurant). Get this working in 5 days.
2. Once that loop works, rebuild it properly with the database, auth, real menu management, and the dashboard. That's the rest of Phase 1.
3. Don't start Phase 2 until Phase 1 is rock-solid. Real money in the system raises the stakes a lot.
4. Don't start Phase 4 until you've finished Phase 3. The pilot will teach you things that change the rollout plan.

Discipline beats velocity here. The hard part of this product is operations, not technology.
