import { NextResponse } from 'next/server';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import { getDb } from '@mesero/db';
import { getDailyOverview } from '@/lib/dashboard/analytics';

// DR timezone: UTC-4 (no DST)
const DR_OFFSET_MS = -4 * 60 * 60 * 1000;

function getRange(range: string): { start: Date; end: Date } {
  const nowUTC = Date.now();
  const nowDR = nowUTC + DR_OFFSET_MS;
  const msSinceMidnightDR = nowDR % (86_400 * 1000);
  const startOfTodayDR = nowDR - msSinceMidnightDR;

  switch (range) {
    case 'yesterday': {
      const start = new Date(startOfTodayDR - 86_400 * 1000 - DR_OFFSET_MS);
      const end = new Date(startOfTodayDR - 1 - DR_OFFSET_MS);
      return { start, end };
    }
    case 'week': {
      const start = new Date(startOfTodayDR - 6 * 86_400 * 1000 - DR_OFFSET_MS);
      const end = new Date(startOfTodayDR + 86_400 * 1000 - 1 - DR_OFFSET_MS);
      return { start, end };
    }
    case 'month': {
      // First day of current DR month
      const drDate = new Date(startOfTodayDR);
      const startOfMonthDR = Date.UTC(drDate.getUTCFullYear(), drDate.getUTCMonth(), 1);
      const start = new Date(startOfMonthDR - DR_OFFSET_MS);
      const end = new Date(startOfTodayDR + 86_400 * 1000 - 1 - DR_OFFSET_MS);
      return { start, end };
    }
    default: // today
      return {
        start: new Date(startOfTodayDR - DR_OFFSET_MS),
        end: new Date(startOfTodayDR + 86_400 * 1000 - 1 - DR_OFFSET_MS),
      };
  }
}

export async function GET(req: Request) {
  const tenant = await getActiveTenant();
  if (!tenant) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const range = searchParams.get('range') ?? 'today';

  const db = getDb(tenant.tenantId);
  const restaurant = await db.restaurant.findFirst({
    where: { tenantId: tenant.tenantId },
    select: { id: true },
  });
  if (!restaurant) return NextResponse.json({ error: 'No restaurant' }, { status: 404 });

  const { start, end } = getRange(range);
  const overview = await getDailyOverview(tenant.tenantId, restaurant.id, start, end);
  return NextResponse.json(overview);
}
