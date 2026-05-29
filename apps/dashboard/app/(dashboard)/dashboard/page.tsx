import { redirect } from 'next/navigation';
import { getActiveTenant } from '@/lib/tenant';
import { SalesOverview } from '@/components/analytics/SalesOverview';

export default async function DashboardHomePage() {
  const tenant = await getActiveTenant();
  if (!tenant) redirect('/login');

  return <SalesOverview />;
}
