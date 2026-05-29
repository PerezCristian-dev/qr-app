# Build Plan — Pilot-Deployable Mesero

The active task queue. This is what stands between the current foundation and a real, deployable app that one Dominican restaurant can actually use for a shift.

**Goal:** ship a pilot-deployable version — one restaurant, cash payments only, real database, real dashboard, real-time order updates.

**Estimated total:** 4–6 weeks for one engineer working focused.

After this plan completes, see `ROADMAP.md` Phase 2 for card payments, NCF / e-CF, WhatsApp receipts.

---

## How to use this file

1. Find the next task with `status: pending` in the table below.
2. Open `tasks/NN-task-name.md` for full instructions.
3. Build it. Mark `status: done` in both the task file and this table.
4. Move to the next task.

If a task is blocked (e.g. you need a Neon account, a domain, etc.), mark it `status: blocked` with a note and skip to the next unblocked task.

---

## Task queue

| # | Task | Status | Estimated | Depends on |
|---|---|---|---|---|
| 00 | [Rebrand Mesero → Mesero (deep refactor)](./tasks/00-rebrand-mesero-to-mesero.md) | pending | 1 day | — |
| 01 | [Initial migrations + RLS policies](./tasks/01-initial-migrations-and-rls.md) | pending | 0.5 day | — |
| 02 | [Tenant resolution + replace mock menu](./tasks/02-tenant-resolution.md) | pending | 1 day | 01 |
| 03 | [Real order creation API](./tasks/03-real-order-creation-api.md) | pending | 1.5 days | 02 |
| 04 | [Real-time order status (SSE + pub/sub)](./tasks/04-realtime-order-status.md) | done | 1 day | 03 |
| 05 | [NextAuth setup + dashboard auth](./tasks/05-nextauth-setup.md) | done | 1 day | 01 |
| 06 | [Dashboard layout + live order queue](./tasks/06-dashboard-order-queue.md) | pending | 2 days | 04, 05 |
| 07 | [Menu management in dashboard](./tasks/07-menu-management.md) | pending | 1.5 days | 05 |
| 08 | [Tables + QR code generation](./tasks/08-tables-and-qr.md) | done | 1 day | 05 |
| 09 | [Sales overview dashboard home](./tasks/09-sales-overview.md) | done | 1 day | 06 |
| 10 | [Deploy to Vercel + Neon](./tasks/10-deploy-vercel-neon.md) | pending | 1 day | all above |
| 11 | [Facturación Electrónica e-CF](./tasks/11-facturacion-electronica-ecf.md) | pending | 3-4 weeks | 01–09 |
| 12 | [OneSignal — push + email](./tasks/12-onesignal-notifications.md) | pending | 2 days | 03, 04, 05 |
| 13 | [Admin — Case Management Platform](./tasks/13-admin-case-management.md) | pending | 2–3 weeks | 05, 11 |

**Critical path:** 01 → 02 → 03 → 04 → 06 → 09 → 10. About 7 days of work on the critical path. Tasks 05, 07, 08 can run in parallel once 01 is done.

---

## What's explicitly NOT in this plan

These belong to Phase 2 (real money) or later. Don't pull them forward unless the pilot specifically needs them:

- **Card payments (Azul / CardNet)** — pilot is cash-only.
- **Bank transfer payments** — UI exists, fulfillment is manual at the restaurant; no automation.
- **NCF / e-CF generation** — manual receipt for the pilot. Add it when going beyond the pilot.
- **WhatsApp receipts** — show on-screen receipt only.
- **Email receipts** — same.
- **Image uploads for menu items** — emoji placeholders only.
- **Loyalty execution** — UI exists in customer app, dashboard side is Phase 4.
- **Split-bill execution** — UI exists, but at the restaurant they handle it manually with cash.
- **Reviews surfaced in dashboard** — review submission works, viewing them is Phase 4.
- **Admin panel for Mesero team** — not needed for one-restaurant pilot.

If the pilot restaurant tells you they need one of these to operate, write a new task file and add it to the queue.

---

## Acceptance for "pilot-deployable"

When all 10 tasks are done, this should be true:

- [ ] A diner scans a QR at table 7, the menu loads in under 2 seconds on mobile data.
- [ ] They place an order; it persists to Postgres and shows up in the dashboard within 1 second.
- [ ] The kitchen marks the order Preparando → Lista → Servida; the diner's phone updates within 1 second of each change.
- [ ] An owner logs into the dashboard via email magic link.
- [ ] They can edit a menu item's price in the dashboard, and the new price is live for diners.
- [ ] They can mark an item out-of-stock and it disappears from the diner menu instantly.
- [ ] They can generate QR codes for new tables and download a printable PDF.
- [ ] The home dashboard shows today's revenue, order count, and top items, accurate to the cent.
- [ ] The whole thing runs at https://mesero-customer.vercel.app and https://mesero-dashboard.vercel.app (or your domain).
- [ ] No tenant can see another tenant's data, ever. (Verified manually with two seeded tenants.)

When all checkboxes are ticked, you're pilot-deployable. Find a real restaurant, install the QR table tents, and see what breaks.

---

## After the pilot

Once one restaurant has run on this for two weeks:

1. Read the `tasks/POST_PILOT_RETRO.md` template (create it on day-2 of the pilot).
2. Capture every operational issue.
3. Plan Phase 2 from real data instead of guesses.
