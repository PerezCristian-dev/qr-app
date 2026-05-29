import { NextResponse } from 'next/server';
import { getActiveTenant } from '@/lib/tenant';
import { getDb } from '@mesero/db';
import { getDailyOverview, getDRDateRange } from '@/lib/repositories/analytics';

export async function GET(req: Request) {
  const tenant = await getActiveTenant();
  if (!tenant) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const range = (searchParams.get('range') ?? 'today') as 'today' | 'yesterday' | '7days' | 'month';

  const db = getDb(tenant.tenantId);
  const restaurant = await db.restaurant.findFirst({
    where: { tenantId: tenant.tenantId },
    select: { id: true },
  });
  if (!restaurant) return NextResponse.json({ error: 'No restaurant found' }, { status: 404 });

  const { start, end } = getDRDateRange(range);
  const data = await getDailyOverview(tenant.tenantId, restaurant.id, start, end);

  return NextResponse.json(data);
}
