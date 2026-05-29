---
status: pending
phase: 1
estimated: 1 day
depends_on: [01, 02, 03, 04, 05, 06, 07, 08, 09]
---

# Task 10: Deploy to Vercel + Neon

## Goal
Production deployment of both apps with a real Postgres database, real environment variables, and a smoke-tested URL the pilot restaurant can use.

## Why this matters
Deployment is where assumptions get tested. Code that runs perfectly in dev breaks in production for boring reasons (timezone configs, env var typos, missing DB indexes, cold start latency). Doing this once before the pilot eliminates the 90% of issues that show up the first time.

## Acceptance criteria
- [ ] Customer app live at `https://mesero-customer.vercel.app` (or chosen domain).
- [ ] Dashboard app live at `https://mesero-dashboard.vercel.app`.
- [ ] Postgres on Neon, with backups enabled.
- [ ] All migrations applied to production.
- [ ] One real seeded restaurant + admin user invited via real email.
- [ ] Diner flow works end-to-end on a real phone over real cellular: scan a printed QR → menu loads in <3s → order → kitchen sees it → status updates in real time.
- [ ] Sentry catches at least one synthetic error (verify alerting works).
- [ ] Production Postgres can NOT be reached from anywhere except Vercel + your own IP.
- [ ] Health check at `/api/health` returns 200 with DB ping.
- [ ] Custom domain pointed at the deployment (optional but recommended — `mesero.do` if registered).

## Files
- `apps/customer/app/api/health/route.ts` — new: health check
- `apps/dashboard/app/api/health/route.ts` — new: health check
- `vercel.json` (per app) — production config
- `apps/*/sentry.*.config.ts` — Sentry init
- `apps/*/instrumentation.ts` — optional: structured logging init

## Approach

### 1. Provision Postgres
Sign up at [neon.tech](https://neon.tech). Create a project. Get the connection string. It comes in two forms — pooled and direct. You want both: pooled for queries, direct for migrations.

In Neon, enable point-in-time backups (free tier includes them).

### 2. Run migrations against production
```bash
DATABASE_URL="postgresql://...neon.tech/...?pgbouncer=true&connect_timeout=15" \
DIRECT_URL="postgresql://...neon.tech/..." \
pnpm --filter @mesero/db prisma migrate deploy
```

Update `schema.prisma`:
```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

### 3. Seed minimal data
For production, you don't seed sample dishes. You seed:
- Mesero platform admin user (you, with `isMeseroStaff: true`)
- One real restaurant tenant for the pilot
- The owner's user account, linked via `UserOnTenant`
- An NCF range purchased from DGII (or a placeholder for cash-only pilot)

Write `prisma/seed.production.ts` for this. Run manually, not as part of `migrate deploy`.

### 4. Vercel projects
Two separate projects for now (or one, if you merged the apps in Task 06):

```bash
# In apps/customer/
vercel --prod
# Set:
#   DATABASE_URL (pooled)
#   DIRECT_URL
#   NEXT_PUBLIC_APP_URL=https://mesero-customer.vercel.app
#   NEXT_PUBLIC_DEFAULT_LANG=es
#   SENTRY_DSN
```

```bash
# In apps/dashboard/
vercel --prod
# Set:
#   DATABASE_URL (pooled)
#   DIRECT_URL
#   NEXTAUTH_URL=https://mesero-dashboard.vercel.app
#   NEXTAUTH_SECRET=<openssl rand -base64 32>
#   RESEND_API_KEY
#   EMAIL_FROM=hola@mesero.do
#   SENTRY_DSN
```

### 5. Health check endpoint
```ts
// apps/customer/app/api/health/route.ts
import { getAdminDb } from '@mesero/db';
export async function GET() {
  try {
    await getAdminDb().$queryRaw`SELECT 1`;
    return Response.json({ ok: true, db: 'up', t: new Date().toISOString() });
  } catch (err) {
    return Response.json({ ok: false, db: 'down' }, { status: 503 });
  }
}
```

Configure UptimeRobot or Vercel's built-in monitoring to ping `/api/health` every minute.

### 6. Sentry
```bash
pnpm --filter @mesero/customer add @sentry/nextjs
pnpm --filter @mesero/dashboard add @sentry/nextjs
```

Run `npx @sentry/wizard@latest -i nextjs` in each app — it generates `sentry.client.config.ts`, `sentry.server.config.ts`, `sentry.edge.config.ts`, and updates `next.config.mjs`.

### 7. Domain (optional but recommended)
Register `mesero.do` (or `mesero.com.do` if `.do` not available). In Vercel:
- `mesero.do` → customer app
- `app.mesero.do` → dashboard app

DNS: point `A`/`CNAME` records at Vercel per their docs. SSL is automatic.

### 8. Smoke test
Before declaring done, run through every user-visible action:

- [ ] Open `https://mesero.do/m/<your-pilot-restaurant>/1` on cellular (not WiFi). Menu loads.
- [ ] Place an order. Persists.
- [ ] Login to dashboard. See the order.
- [ ] Update status. Customer phone reflects within 2s.
- [ ] Edit a menu item. Customer reload reflects new price.
- [ ] Generate a QR. Scan with phone. Lands at right place.
- [ ] `curl https://mesero.do/api/health` returns 200.
- [ ] Throw `throw new Error('test')` in a route, deploy, hit the route, see the error in Sentry.
- [ ] Check Postgres connection limits — Neon free tier allows 100; Vercel may open more under load. Monitor.

### 9. Lock down DB access
In Neon, restrict the database to:
- Vercel's IP ranges (Neon supports this in Pro tier)
- Your own IP (for migrations / debugging)

For free tier, accept that the DB is public-on-internet but auth-protected — rotate the password if you ever paste it anywhere.

## Gotchas
- **Connection pooling.** Neon's pooled URL is required for serverless functions. Without `?pgbouncer=true`, you'll exhaust connections under load.
- **Cold starts on Vercel free tier.** First request after idle takes ~2s. For pilot use, upgrade to Pro ($20/mo) to keep the customer app warm.
- **Build size.** Vercel free tier has bundle limits. The `qrcode` library and other deps add up. If you hit limits, dynamic-import heavy components.
- **Edge runtime gotchas.** Some Prisma operations don't work on edge runtime. Force `runtime: 'nodejs'` on routes that touch DB.
- **Prisma client generation.** Vercel needs `prisma generate` in the build script. Add to `package.json`: `"build": "prisma generate && next build"`.
- **NEXTAUTH_URL must match exactly** — including https vs http, trailing slash. NextAuth is picky.
- **CORS** between customer + dashboard apps if SSE is cross-origin. If both apps live on same domain (subdomains), set up correct cookie domain (`.mesero.do`).
- **DGII/NCF** — for the cash-only pilot, NCF is still required by law. You can pre-load a small range manually for the pilot. Make sure the production seed script does this.
- **Backup test.** Before going live, do a Neon point-in-time restore to a separate branch and verify it works. Don't find out about a broken backup the day after a data loss.

## Manual verification

Pilot smoke test (do this WITH the restaurant owner present):

1. Print 5 QR table tents. Place them on tables.
2. Owner logs into dashboard from their phone or tablet.
3. You sit at table 1. Scan QR. Order one dish.
4. Owner sees order pop in. Marks it preparing → ready → served.
5. You see status updates in real time.
6. Repeat at tables 2, 3, 4 simultaneously (with friends/staff).
7. Owner navigates to today's sales — sees correct totals.
8. Owner adds a new menu item. You scan again, see it.

If all 8 steps pass without intervention, you're pilot-deployable.

## What's next

This is the last task in the pilot-deployable plan. Once it's done:

1. Update `BUILD_PLAN.md` to mark Phase 1 complete.
2. Run a real pilot with a real restaurant for 2 weeks.
3. Capture feedback in `tasks/POST_PILOT_RETRO.md`.
4. Plan Phase 2 (real card payments + DGII e-CF + WhatsApp receipts) based on what the pilot taught you.

See `ROADMAP.md` Phase 2 for the next set of work.

---

## Completion notes
*(fill in when status: done)*
