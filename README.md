# Mesero

QR-based restaurant ordering platform built for the Dominican Republic.

Diners scan a QR at their table, browse the menu in Spanish or English, customize and pay (cash, card via Azul, or bank transfer), then track their order live until it arrives. Multi-tenant — each restaurant's data is fully isolated.

This monorepo contains the customer PWA, the restaurant dashboard, and the shared backend.

---

## Stack

- **TypeScript** end to end
- **Next.js 14** (App Router) for both the customer PWA and the restaurant dashboard
- **PostgreSQL + Prisma** with row-level multi-tenancy
- **Tailwind CSS** for styling
- **Zustand** for client state
- **NextAuth** for staff dashboard auth (email + magic link, role-based)
- **Server-Sent Events** for live order updates (can swap to Pusher / Socket.io when you outgrow it)
- **pnpm + Turborepo** for the monorepo
- **Azul / CardNet** for card processing (DR-native gateways)
- **Twilio WhatsApp Business API** for receipts and notifications
- **DigitalOcean Spaces** (S3-compatible) for menu images

---

## Project layout

```
QR-app/
├── apps/
│   ├── customer/           Next.js — what diners see when they scan a QR
│   └── dashboard/          Next.js — what restaurant staff use
├── packages/
│   ├── db/                 Prisma schema, migrations, seed
│   └── shared/             Types, pricing math, i18n strings shared across apps
├── docs/
│   ├── ARCHITECTURE.md     Multi-tenancy, security, real-time strategy
│   ├── PRICING.md          Why the free + transaction-fee model wins in DR
│   └── COMPLIANCE.md       DGII (NCF / e-CF), ITBIS, Ley 172-13 data protection
├── ROADMAP.md              Phased plan — what's pending to ship a real product
├── .env.example
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

---

## Prerequisites

- **Node.js 20+**
- **pnpm 9+** — `npm install -g pnpm`
- **PostgreSQL 16** — locally via Docker or a managed service (Neon, Supabase, RDS)
- **Docker** (optional, for the local Postgres)

---

## Setup

```bash
# 1. Install dependencies
pnpm install

# 2. Copy env template and fill in values
cp .env.example .env.local

# 3. Start a local Postgres (or point DATABASE_URL at a managed one)
docker run -d --name mesero-pg \
  -p 5432:5432 \
  -e POSTGRES_PASSWORD=mesero \
  -e POSTGRES_DB=mesero \
  postgres:16

# 4. Run migrations and seed sample restaurant
pnpm db:migrate
pnpm db:seed

# 5. Start everything in dev mode
pnpm dev
```

The customer PWA runs on **http://localhost:3000** and the dashboard on **http://localhost:3001**.

To open the seeded sample restaurant directly:
**http://localhost:3000/m/sabor-criollo/7** (table 7)

---

## Common commands

| Command | What it does |
|---|---|
| `pnpm dev` | Run customer + dashboard in parallel |
| `pnpm dev:customer` | Just the customer PWA |
| `pnpm dev:dashboard` | Just the dashboard |
| `pnpm build` | Production build of all apps |
| `pnpm typecheck` | TypeScript across the monorepo |
| `pnpm db:migrate` | Apply Prisma migrations |
| `pnpm db:seed` | Seed sample restaurant + menu |
| `pnpm db:studio` | Open Prisma Studio (visual DB browser) |

---

## Working with multi-tenancy

Every database query MUST be scoped to a `tenantId`. The Prisma client wrapper in `packages/db` enforces this at the middleware layer — there is no way to forget. See `docs/ARCHITECTURE.md` for full details.

---

## What's next

See **[ROADMAP.md](./ROADMAP.md)** for the full phased plan from "MVP that runs locally" to "Series-A-ready platform."

Short version:
- ✅ Customer PWA prototype with all 9 screens
- 🚧 Real database wiring (replace mock data with Prisma queries)
- 🚧 Restaurant dashboard (live order queue, menu management, sales, QR codes)
- 🚧 Azul payment integration
- 🚧 NCF / e-CF (DGII electronic invoicing)
- 🚧 WhatsApp receipts
- 🚧 Pilot with one Santo Domingo restaurant
