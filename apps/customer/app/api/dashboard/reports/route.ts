import { NextResponse } from 'next/server';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import { getDb } from '@mesero/db';
import { getReportData } from '@/lib/dashboard/analytics';

const DR_OFFSET_MS = -4 * 60 * 60 * 1000;

function getRange(range: string): { start: Date; end: Date } {
  const nowUTC = Date.now();
  const nowDR = nowUTC + DR_OFFSET_MS;
  const msSinceMidnightDR = nowDR % (86400 * 1000);
  const startOfTodayDR = nowDR - msSinceMidnightDR;

  switch (range) {
    case 'week': {
      const start = new Date(startOfTodayDR - 6 * 86400 * 1000 - DR_OFFSET_MS);
      const end = new Date(startOfTodayDR + 86400 * 1000 - 1 - DR_OFFSET_MS);
      return { start, end };
    }
    case 'month': {
      const drDate = new Date(startOfTodayDR);
      const startOfMonthDR = Date.UTC(drDate.getUTCFullYear(), drDate.getUTCMonth(), 1);
      const start = new Date(startOfMonthDR - DR_OFFSET_MS);
      const end = new Date(startOfTodayDR + 86400 * 1000 - 1 - DR_OFFSET_MS);
      return { start, end };
    }
    case '3months': {
      const start = new Date(startOfTodayDR - 89 * 86400 * 1000 - DR_OFFSET_MS);
      const end = new Date(startOfTodayDR + 86400 * 1000 - 1 - DR_OFFSET_MS);
      return { start, end };
    }
    default: // 30days
      return {
        start: new Date(startOfTodayDR - 29 * 86400 * 1000 - DR_OFFSET_MS),
        end: new Date(startOfTodayDR + 86400 * 1000 - 1 - DR_OFFSET_MS),
      };
  }
}

export async function GET(req: Request) {
  const tenant = await getActiveTenant();
  if (!tenant) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  // Role check: only OWNER and MESERO_STAFF
  if (!['OWNER', 'MESERO_STAFF'].includes(tenant.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // Plan check
  if (tenant.plan !== 'PRO' && tenant.role !== 'MESERO_STAFF') {
    return NextResponse.json({ error: 'PRO plan required' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const range = searchParams.get('range') ?? '30days';

  const db = getDb(tenant.tenantId);
  const restaurant = await db.restaurant.findFirst({
    where: { tenantId: tenant.tenantId },
    select: { id: true },
  });
  if (!restaurant) return NextResponse.json({ error: 'No restaurant' }, { status: 404 });

  const { start, end } = getRange(range);
  const data = await getReportData(tenant.tenantId, restaurant.id, start, end);
  return NextResponse.json(data);
}
