# @mesero/dashboard

The restaurant staff app. Where owners, managers, waiters, and kitchen staff manage their day.

This app is **scaffolded but not yet built**. The structure is in place; the actual feature pages are Phase 1 work. See `ROADMAP.md` for the full plan.

## Run

```bash
pnpm dev:dashboard
# → http://localhost:3001
```

## Routes (planned)

| Path | Purpose | Status |
|---|---|---|
| `/login` | Email magic-link login | Skeleton |
| `/` | Today's overview | Stub |
| `/orders` | Live order queue (the main staff screen) | Phase 1 |
| `/orders/[id]` | Single order detail | Phase 1 |
| `/menu` | Menu management — categories, items, modifiers, photos | Phase 1 |
| `/menu/items/[id]` | Edit a single dish | Phase 1 |
| `/tables` | Table list with QR code generation | Phase 1 |
| `/tables/[id]/qr` | Printable QR code page (PDF download) | Phase 1 |
| `/analytics` | Today's sales, top items, peak hours, ITBIS totals | Phase 1 |
| `/analytics/reports` | Daily/weekly/monthly reports + DGII format export | Phase 2 |
| `/loyalty` | Loyalty program management | Phase 4 |
| `/staff` | Manage staff users + roles | Phase 1 |
| `/settings` | Restaurant settings — hours, branding, payment methods | Phase 1 |
| `/settings/billing` | Mesero platform fees, invoices | Phase 2 |
| `/settings/dgii` | NCF ranges, e-CF certificate upload | Phase 2 |
| `/kds` | Kitchen Display System (full-screen tablet view) | Phase 1 |

## Auth

- **NextAuth** with email magic link (no passwords)
- Users belong to one or more tenants via `UserOnTenant` (see Prisma schema)
- Session middleware resolves tenant from URL or session and injects it into every Prisma call via `getDb(tenantId)`

## Phase 1 implementation order

Build in this sequence to get a working dashboard fast:

1. **Auth** — NextAuth EmailProvider, login page, session middleware
2. **Layout** — sidebar nav, top bar with restaurant switcher (for multi-location)
3. **Live order queue** — `/orders` with SSE subscription, status update buttons
4. **Menu management** — list, create, edit, mark out-of-stock toggle (`/menu`)
5. **Tables + QR codes** — generate `qrToken`, downloadable PDF (`/tables`)
6. **Sales overview** — today's metrics on `/` home
7. **Settings** — basics: hours, payment methods, ITBIS rate

After these seven, you have a usable Phase 1 dashboard. The KDS comes from copying the order queue and adding audio alerts.

## Code organization (when built)

```
apps/dashboard/
├── app/
│   ├── (auth)/                    # public auth routes
│   │   ├── login/
│   │   └── verify-request/
│   ├── (dashboard)/               # authenticated routes
│   │   ├── layout.tsx             # sidebar + topbar
│   │   ├── page.tsx               # home overview
│   │   ├── orders/
│   │   ├── menu/
│   │   ├── tables/
│   │   ├── analytics/
│   │   ├── staff/
│   │   ├── settings/
│   │   └── kds/                   # full-screen, no sidebar
│   └── api/
│       ├── auth/[...nextauth]/    # NextAuth handler
│       ├── orders/[id]/status/    # PATCH status endpoints
│       └── ...
├── components/
│   ├── ui/                        # shared primitives
│   ├── orders/
│   ├── menu/
│   └── ...
├── lib/
│   ├── auth.ts                    # NextAuth config
│   ├── tenant.ts                  # tenant resolution from session
│   └── ...
```
