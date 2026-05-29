import { redirect } from 'next/navigation';
import { getActiveTenant } from '@/lib/tenant';
import { listActiveOrders } from '@/lib/repositories/orders';
import { OrderQueue } from './OrderQueue';

export default async function OrdersPage() {
  const tenant = await getActiveTenant();
  if (!tenant) redirect('/login');

  const initialOrders = await listActiveOrders(tenant.tenantId);

  return (
    <div className="flex flex-col h-screen">
      <OrderQueue tenantId={tenant.tenantId} initialOrders={initialOrders} />
    </div>
  );
}
