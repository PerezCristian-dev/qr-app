import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import { getDb } from '@mesero/db';
import { getDailyOverview } from '@/lib/dashboard/analytics';
import SalesOverview from './SalesOverview';

// DR timezone offset: UTC-4 (no DST)
function getTodayRangeDR(): { start: Date; end: Date } {
  const now = new Date();
  // Convert to DR local time: UTC-4
  const drOffsetMin = -4 * 60; // minutes
  const drNow = new Date(now.getTime() + (drOffsetMin - now.getTimezoneOffset()) * 60_000);
  const startDR = new Date(drNow);
  startDR.setHours(0, 0, 0, 0);
  const endDR = new Date(drNow);
  endDR.setHours(23, 59, 59, 999);
  // Convert back to UTC for DB queries
  const offsetMs = drOffsetMin * 60_000;
  return {
    start: new Date(startDR.getTime() - offsetMs + now.getTimezoneOffset() * 60_000),
    end: new Date(endDR.getTime() - offsetMs + now.getTimezoneOffset() * 60_000),
  };
}

export default async function DashboardHomePage() {
  const session = await auth();
  const tenant = await getActiveTenant();
  if (!tenant) {
    redirect(session?.isMeseroStaff ? '/admin/tenants' : '/dashboard/login');
  }

  const db = getDb(tenant.tenantId);
  const [restaurant, menuCount, tableCount] = await Promise.all([
    db.restaurant.findFirst({ where: { tenantId: tenant.tenantId }, select: { id: true, name: true } }),
    db.menuItem.count({ where: { tenantId: tenant.tenantId } }),
    db.restaurantTable.count({ where: { tenantId: tenant.tenantId } }),
  ]);

  if (!restaurant) {
    return <div className="p-8 text-ink/60">No hay restaurante configurado.</div>;
  }

  // New account: no menu and no tables → send to onboarding
  if (menuCount === 0 && tableCount === 0) {
    redirect('/dashboard/onboarding/welcome');
  }

  const { start, end } = getTodayRangeDR();
  const overview = await getDailyOverview(tenant.tenantId, restaurant.id, start, end);

  return <SalesOverview initial={overview} restaurantName={restaurant.name} />;
}
