import { getDb } from '@mesero/db';

// Dominican Republic is UTC-4, no DST
export function getDRDateRange(range: 'today' | 'yesterday' | '7days' | 'month'): { start: Date; end: Date } {
  const DR_OFFSET_MS = 4 * 60 * 60 * 1000;
  const nowUTC = Date.now();
  const nowDR = new Date(nowUTC - DR_OFFSET_MS);

  const drMidnight = (d: Date) => {
    const y = d.getUTCFullYear(), m = d.getUTCMonth(), day = d.getUTCDate();
    // midnight DR = 04:00 UTC
    return new Date(Date.UTC(y, m, day, 4, 0, 0, 0));
  };

  const todayStart = drMidnight(nowDR);
  const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000 - 1);

  if (range === 'today') return { start: todayStart, end: todayEnd };

  if (range === 'yesterday') {
    const start = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000);
    return { start, end: new Date(todayStart.getTime() - 1) };
  }

  if (range === '7days') {
    return { start: new Date(todayStart.getTime() - 6 * 24 * 60 * 60 * 1000), end: todayEnd };
  }

  // month: 1st of current DR month
  const firstOfMonth = new Date(Date.UTC(nowDR.getUTCFullYear(), nowDR.getUTCMonth(), 1, 4, 0, 0, 0));
  return { start: firstOfMonth, end: todayEnd };
}

export interface DailyOverview {
  totalCents: number;
  subtotalCents: number;
  itbisCents: number;
  serviceCents: number;
  tipCents: number;
  orderCount: number;
  avgTicketCents: number;
  byStatus: { status: string; count: number }[];
  topItems: { id: string; nameEs: string; qty: number; revenueCents: number }[];
  byHour: { hour: number; count: number }[];
}

export async function getDailyOverview(
  tenantId: string,
  restaurantId: string,
  start: Date,
  end: Date,
): Promise<DailyOverview> {
  const db = getDb(tenantId);

  const [totals, byStatus, topItemsRaw, byHourRaw] = await Promise.all([
    db.order.aggregate({
      where: {
        restaurantId,
        receivedAt: { gte: start, lte: end },
        status: { not: 'CANCELLED' },
      },
      _sum: { subtotalCents: true, itbisCents: true, serviceCents: true, tipCents: true, totalCents: true },
      _count: true,
    }),

    db.order.groupBy({
      by: ['status'],
      where: { restaurantId, receivedAt: { gte: start, lte: end } },
      _count: true,
    }),

    db.$queryRaw<Array<{ id: string; nameEs: string; qty: bigint; revenue_cents: bigint }>>`
      SELECT mi.id, mi."nameEs", SUM(oi.qty)::bigint AS qty, SUM(oi."lineTotalCents")::bigint AS revenue_cents
      FROM "OrderItem" oi
      JOIN "Order" o ON o.id = oi."orderId"
      JOIN "MenuItem" mi ON mi.id = oi."menuItemId"
      WHERE o."restaurantId" = ${restaurantId}
        AND o."tenantId" = ${tenantId}
        AND o."receivedAt" BETWEEN ${start} AND ${end}
        AND o.status != 'CANCELLED'
      GROUP BY mi.id, mi."nameEs"
      ORDER BY revenue_cents DESC
      LIMIT 5
    `,

    db.$queryRaw<Array<{ hour: Date; count: bigint }>>`
      SELECT date_trunc('hour', "receivedAt") AS hour, COUNT(*)::bigint AS count
      FROM "Order"
      WHERE "restaurantId" = ${restaurantId}
        AND "tenantId" = ${tenantId}
        AND "receivedAt" BETWEEN ${start} AND ${end}
        AND status != 'CANCELLED'
      GROUP BY hour
      ORDER BY hour
    `,
  ]);

  const totalCents = Number(totals._sum.totalCents ?? 0);
  const orderCount = totals._count;

  return {
    totalCents,
    subtotalCents: Number(totals._sum.subtotalCents ?? 0),
    itbisCents: Number(totals._sum.itbisCents ?? 0),
    serviceCents: Number(totals._sum.serviceCents ?? 0),
    tipCents: Number(totals._sum.tipCents ?? 0),
    orderCount,
    avgTicketCents: orderCount > 0 ? Math.round(totalCents / orderCount) : 0,
    byStatus: byStatus.map((s) => ({ status: s.status, count: s._count })),
    topItems: topItemsRaw.map((r) => ({
      id: r.id,
      nameEs: r.nameEs,
      qty: Number(r.qty),
      revenueCents: Number(r.revenue_cents),
    })),
    byHour: byHourRaw.map((r) => ({
      hour: new Date(r.hour).getUTCHours(),
      count: Number(r.count),
    })),
  };
}
