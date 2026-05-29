import { redirect } from 'next/navigation';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import { listActiveOrders } from '@/lib/dashboard/orders';
import { OrderQueue } from './OrderQueue';

export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  const tenant = await getActiveTenant();
  if (!tenant) redirect('/dashboard/login');

  const initialOrders = await listActiveOrders(tenant.tenantId);

  return (
    <div className="h-screen flex flex-col">
      <div className="px-6 py-4 border-b border-line bg-white flex items-center justify-between">
        <h1 className="font-bold text-lg">Pedidos en curso</h1>
        <div className="text-xs text-muted">{new Date().toLocaleDateString('es-DO', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
      </div>
      <OrderQueue tenantId={tenant.tenantId} initialOrders={initialOrders} />
    </div>
  );
}
