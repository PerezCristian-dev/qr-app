import { getDb } from '@mesero/db';

// ── Report types ──────────────────────────────────────────────────────
export interface ReportData {
  dailyRevenue: Array<{ date: string; totalCents: number; orderCount: number }>;
  byCategory: Array<{ categoryName: string; revenueCents: number; qty: number }>;
  byPaymentMethod: Array<{ method: string; count: number; totalCents: number }>;
  periodTotalCents: number;
  periodOrderCount: number;
  periodItbisCents: number;
}

export async function getReportData(
  tenantId: string,
  restaurantId: string,
  start: Date,
  end: Date,
): Promise<ReportData> {
  const db = getDb(tenantId);

  const [dailyRaw, byCategoryRaw, byPaymentRaw, totals] = await Promise.all([
    // Daily revenue grouped by day
    db.$queryRaw<Array<{ date: string; total_cents: bigint; order_count: bigint }>>`
      SELECT
        TO_CHAR(DATE_TRUNC('day', "receivedAt"), 'YYYY-MM-DD') AS date,
        SUM("totalCents")::bigint AS total_cents,
        COUNT(*)::bigint AS order_count
      FROM "Order"
      WHERE "restaurantId" = ${restaurantId}
        AND "receivedAt" BETWEEN ${start} AND ${end}
        AND status != 'CANCELLED'
      GROUP BY DATE_TRUNC('day', "receivedAt")
      ORDER BY DATE_TRUNC('day', "receivedAt")
    `,

    // Revenue by category
    db.$queryRaw<Array<{ category_name: string; revenue_cents: bigint; qty: bigint }>>`
      SELECT
        mc."nameEs" AS category_name,
        SUM(oi."lineTotalCents")::bigint AS revenue_cents,
        SUM(oi.qty)::bigint AS qty
      FROM "OrderItem" oi
      JOIN "Order" o ON o.id = oi."orderId"
      JOIN "MenuItem" mi ON mi.id = oi."menuItemId"
      JOIN "MenuCategory" mc ON mc.id = mi."categoryId"
      WHERE o."restaurantId" = ${restaurantId}
        AND o."receivedAt" BETWEEN ${start} AND ${end}
        AND o.status != 'CANCELLED'
      GROUP BY mc.id, mc."nameEs"
      ORDER BY revenue_cents DESC
    `,

    // By payment method
    db.order.groupBy({
      by: ['paymentMethod'],
      where: {
        restaurantId,
        receivedAt: { gte: start, lte: end },
        status: { not: 'CANCELLED' },
      },
      _count: true,
      _sum: { totalCents: true },
    }),

    // Period totals
    db.order.aggregate({
      where: {
        restaurantId,
        receivedAt: { gte: start, lte: end },
        status: { not: 'CANCELLED' },
      },
      _sum: { totalCents: true, itbisCents: true },
      _count: true,
    }),
  ]);

  return {
    dailyRevenue: dailyRaw.map((r) => ({
      date: r.date,
      totalCents: Number(r.total_cents),
      orderCount: Number(r.order_count),
    })),
    byCategory: byCategoryRaw.map((r) => ({
      categoryName: r.category_name,
      revenueCents: Number(r.revenue_cents),
      qty: Number(r.qty),
    })),
    byPaymentMethod: byPaymentRaw.map((r) => ({
      method: r.paymentMethod,
      count: r._count,
      totalCents: Number(r._sum.totalCents ?? 0),
    })),
    periodTotalCents: Number(totals._sum.totalCents ?? 0),
    periodOrderCount: totals._count,
    periodItbisCents: Number(totals._sum.itbisCents ?? 0),
  };
}

// ── Daily overview types ──────────────────────────────────────────────
export interface DailyOverview {
  totalCents: number;
  subtotalCents: number;
  itbisCents: number;
  serviceCents: number;
  tipCents: number;
  orderCount: number;
  avgTicketCents: number;
  byStatus: Array<{ status: string; count: number }>;
  topItems: Array<{ id: string; nameEs: string; qty: number; revenueCents: number }>;
  byHour: Array<{ hour: number; count: number }>;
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

    db.$queryRaw<Array<{ id: string; nameEs: string; qty: bigint; revenue_cents: bigint }>>`
      SELECT mi.id, mi."nameEs", SUM(oi.qty)::bigint AS qty, SUM(oi."lineTotalCents")::bigint AS revenue_cents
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

    db.$queryRaw<Array<{ hour: Date; count: bigint }>>`
      SELECT date_trunc('hour', "receivedAt") AS hour, COUNT(*)::bigint AS count
      FROM "Order"
      WHERE "restaurantId" = ${restaurantId}
        AND "receivedAt" BETWEEN ${start} AND ${end}
        AND status != 'CANCELLED'
      GROUP BY hour
      ORDER BY hour
    `,
  ]);

  const orderCount = totals._count;
  const totalCents = Number(totals._sum.totalCents ?? 0);
  const subtotalCents = Number(totals._sum.subtotalCents ?? 0);
  const itbisCents = Number(totals._sum.itbisCents ?? 0);
  const serviceCents = Number(totals._sum.serviceCents ?? 0);
  const tipCents = Number(totals._sum.tipCents ?? 0);

  return {
    totalCents,
    subtotalCents,
    itbisCents,
    serviceCents,
    tipCents,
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
