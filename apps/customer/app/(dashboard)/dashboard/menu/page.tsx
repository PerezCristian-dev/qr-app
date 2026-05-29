import { redirect } from 'next/navigation';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import { getMenuForDashboard, getRestaurantForTenant } from '@/lib/dashboard/menu';
import { MenuManager } from './MenuManager';

export const dynamic = 'force-dynamic';

export default async function MenuPage() {
  const tenant = await getActiveTenant();
  if (!tenant) redirect('/dashboard/login');

  const restaurant = await getRestaurantForTenant(tenant.tenantId);
  if (!restaurant) {
    return <div className="p-8 text-muted">No se encontró restaurante para este tenant.</div>;
  }

  const { categories, items } = await getMenuForDashboard(tenant.tenantId, restaurant.id);

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-4 border-b border-line bg-white flex items-center justify-between shrink-0">
        <h1 className="font-bold text-lg">Menú</h1>
        <div className="text-xs text-muted">{items.length} items · {categories.length} categorías</div>
      </div>
      <MenuManager restaurantId={restaurant.id} initialCategories={categories} initialItems={items} />
    </div>
  );
}
