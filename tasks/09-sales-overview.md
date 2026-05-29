---
status: done
phase: 1
estimated: 1 day
depends_on: [06]
---

# Task 09: Sales overview dashboard home

## Goal
Build the dashboard home page (`/dashboard`) — the screen the owner opens every morning. Today's revenue, order count, top items, peak hours, ITBIS owed, and the order pipeline at a glance.

## Why this matters
Owners need to glance at the dashboard and immediately know if the day went well. If it takes more than 5 seconds to find today's revenue, they'll stop using it. This is the screen that decides whether the dashboard becomes a daily habit.

## Acceptance criteria
- [ ] `/dashboard` shows today's metrics in a single viewport (no scrolling on a 1024px screen).
- [ ] Metrics shown:
  - Today's revenue (total + ITBIS + service charge + tips, broken down)
  - Order count + average ticket
  - Orders by status (pipeline view: x in cocina, y listas)
  - Top 5 items by revenue today
  - Peak-hour bar chart
  - ITBIS owed today (the restaurant remits this monthly)
- [ ] Date selector defaults to "today" but can switch to "yesterday," "last 7 days," "this month."
- [ ] Numbers are correct to the cent — verified against raw DB query.
- [ ] Page loads in under 500ms with realistic data (1,500 orders in the last 30 days).

## Files
- `apps/dashboard/app/(dashboard)/page.tsx` — replace stub
- `apps/dashboard/lib/repositories/analytics.ts` — Prisma aggregate queries
- `apps/dashboard/components/analytics/MetricCard.tsx`
- `apps/dashboard/components/analytics/PeakHourChart.tsx` — use Chart.js or recharts
- `apps/dashboard/components/analytics/TopItemsList.tsx`
- `apps/dashboard/components/analytics/DateRangePicker.tsx`

## Approach

### 1. Analytics queries
Push as much aggregation into Postgres as possible. A single raw SQL query can return everything the page needs:

```ts
// apps/dashboard/lib/repositories/analytics.ts
import { getDb } from '@mesero/db';

export async function getDailyOverview(tenantId: string, restaurantId: string, start: Date, end: Date) {
  const db = getDb(tenantId);

  const [totals, byStatus, topItems, byHour] = await Promise.all([
    db.order.aggregate({
      where: { restaurantId, receivedAt: { gte: start, lte: end }, status: { not: 'CANCELLED' } },
      _sum: {
        subtotalCents: true,
        itbisCents: true,
        serviceCents: true,
        tipCents: true,
        totalCents: true,
      },
      _count: true,
    }),

    db.order.groupBy({
      by: ['status'],
      where: { restaurantId, receivedAt: { gte: start, lte: end } },
      _count: true,
    }),

    // Top items — needs a join. Use raw query for performance.
    db.$queryRaw`
      SELECT mi.id, mi."nameEs", SUM(oi.qty) AS qty, SUM(oi."lineTotalCents") AS revenue_cents
      FROM "OrderItem" oi
      JOIN "Order" o ON o.id = oi."orderId"
      JOIN "MenuItem" mi ON mi.id = oi."menuItemId"
      WHERE o."restaurantId" = ${restaurantId}
        AND o."receivedAt" BETWEEN ${start} AND ${end}
        AND o.status != 'CANCELLED'
      GROUP BY mi.id, mi."nameEs"
      ORDER BY revenue_cents DESC
      LIMIT 5
    `,

    // Orders per hour
    db.$queryRaw`
      SELECT date_trunc('hour', "receivedAt") AS hour, COUNT(*)::int AS count
      FROM "Order"
      WHERE "restaurantId" = ${restaurantId}
        AND "receivedAt" BETWEEN ${start} AND ${end}
        AND status != 'CANCELLED'
      GROUP BY hour
      ORDER BY hour
    `,
  ]);

  return { totals, byStatus, topItems, byHour };
}
```

### 2. Page layout
A 12-column grid:
```
┌─────────┬─────────┬─────────┐
│ Revenue │ Orders  │ Avg     │  Three big metric cards
├─────────┴─────────┴─────────┤
│ Peak hours bar chart        │  Wide chart
├──────────────┬──────────────┤
│ Top items    │ Pipeline     │  Two lists
└──────────────┴──────────────┘
```

### 3. Charts
Chart.js or Recharts — both work. Recharts has better React DX for simple bar charts. Don't load both; pick one for the dashboard.

### 4. Date range picker
Defaults to today (DR timezone — `America/Santo_Domingo`). Use `date-fns-tz` for correct timezone handling. The DB stores UTC; do all conversion in JS at the boundary.

## Gotchas
- **Timezones.** "Today in Santo Domingo" is not "today in UTC." Convert the date range to UTC before querying, and back to local for display.
- ITBIS calculation: it's 18% of subtotal, **not** of total. The schema has it stored separately, so just sum `_sum.itbisCents`.
- Service charge belongs to the restaurant for staff distribution — show it in metrics but as info, not as "your money."
- Tip belongs to staff entirely — same treatment.
- Cancelled orders are excluded from revenue but counted separately for completeness.
- Decimal vs Int: `_sum.subtotalCents` returns `bigint | null` in Prisma — convert to `Number()` for math, but be aware of overflow at very large values (not realistic for one restaurant).

## Manual verification
1. Seed extra orders: write a script that inserts 100 orders across the last 7 days at varying hours.
2. Visit `/dashboard`. Today's revenue should match `SELECT SUM("totalCents") FROM "Order" WHERE DATE("receivedAt") = CURRENT_DATE AND status != 'CANCELLED'` to the cent.
3. Switch to "Last 7 days." Numbers grow.
4. Switch to "This month." Numbers grow further.
5. Top items list matches reality (manually check by sorting DB).
6. Peak hours chart looks plausible (lunch + dinner peaks for a Dominican restaurant).

## What's next
[Task 10: Deploy to Vercel + Neon](./10-deploy-vercel-neon.md)

---

## Completion notes

Implemented the sales overview dashboard home page. Key decisions:

- **Dependencies:** Added `recharts` and `date-fns` to the customer app.
- **Analytics layer:** Created `apps/customer/lib/dashboard/analytics.ts` with a `getDailyOverview()` function that runs four parallel Prisma queries (aggregate totals, group-by status, raw SQL for top items, raw SQL for hourly distribution). All `bigint` results from `$queryRaw` are converted to `Number()`.
- **Server component:** `app/(dashboard)/dashboard/page.tsx` loads today's data server-side (no loading spinner on first render). DR timezone (UTC-4, no DST) is handled explicitly for date range calculation.
- **Client component:** `SalesOverview.tsx` renders metric cards, a recharts bar chart for peak hours, top 5 items table, and order pipeline. Date range selector (Hoy/Ayer/Ultimos 7 dias/Este mes) fetches from the API endpoint.
- **API endpoint:** `app/api/dashboard/analytics/route.ts` handles range-based queries with proper DR timezone conversion.
- **No redirect:** `/dashboard` now renders the sales overview directly instead of redirecting to `/dashboard/orders`.
- **formatDOP:** Inlined `Intl.NumberFormat` in the client component to avoid import complexity with the shared package in a `'use client'` context.
- Typecheck and build both pass cleanly.
