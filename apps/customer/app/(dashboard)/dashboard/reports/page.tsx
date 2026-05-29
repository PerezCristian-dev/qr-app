import { redirect, notFound } from 'next/navigation';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import { getDb } from '@mesero/db';
import { getReportData } from '@/lib/dashboard/analytics';
import ReportsView from './ReportsView';
import ReportsUpsell from './ReportsUpsell';

const DR_OFFSET_MS = -4 * 60 * 60 * 1000;

function getLast30DaysRange(): { start: Date; end: Date } {
  const nowUTC = Date.now();
  const nowDR = nowUTC + DR_OFFSET_MS;
  const msSinceMidnight = nowDR % (86400 * 1000);
  const startOfTodayDR = nowDR - msSinceMidnight;
  return {
    start: new Date(startOfTodayDR - 29 * 86400 * 1000 - DR_OFFSET_MS),
    end: new Date(startOfTodayDR + 86400 * 1000 - 1 - DR_OFFSET_MS),
  };
}

export default async function ReportsPage() {
  const tenant = await getActiveTenant();
  if (!tenant) redirect('/dashboard/login');

  // Only OWNER and MESERO_STAFF can access this route at all
  if (!['OWNER', 'MESERO_STAFF'].includes(tenant.role)) {
    notFound();
  }

  // FREE plan -> upsell
  if (tenant.plan === 'FREE' && tenant.role !== 'MESERO_STAFF') {
    return <ReportsUpsell />;
  }

  const db = getDb(tenant.tenantId);
  const restaurant = await db.restaurant.findFirst({
    where: { tenantId: tenant.tenantId },
    select: { id: true, name: true },
  });
  if (!restaurant) redirect('/dashboard');

  const { start, end } = getLast30DaysRange();
  const data = await getReportData(tenant.tenantId, restaurant.id, start, end);

  return <ReportsView initial={data} restaurantName={restaurant.name} />;
}
