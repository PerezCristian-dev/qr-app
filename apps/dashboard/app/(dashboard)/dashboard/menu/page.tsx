import { redirect } from 'next/navigation';
import { getDb } from '@mesero/db';
import { getActiveTenant } from '@/lib/tenant';
import { getMenuForRestaurant } from '@/lib/repositories/menu';
import { MenuManager } from '@/components/menu/MenuManager';

export default async function MenuPage() {
  const tenant = await getActiveTenant();
  if (!tenant) redirect('/login');

  const db = getDb(tenant.tenantId);
  const restaurant = await db.restaurant.findFirst({
    where: { tenantId: tenant.tenantId },
    select: { id: true, name: true },
  });

  if (!restaurant) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-bold tracking-tight">Menu</h1>
        <p className="mt-2 text-sm text-muted">
          No se encontro un restaurante asociado a esta cuenta.
        </p>
      </div>
    );
  }

  const menu = await getMenuForRestaurant(tenant.tenantId, restaurant.id);

  return (
    <MenuManager
      initialMenu={menu}
      restaurantId={restaurant.id}
      tenantId={tenant.tenantId}
      canEdit={['OWNER', 'MANAGER'].includes(tenant.role)}
    />
  );
}
