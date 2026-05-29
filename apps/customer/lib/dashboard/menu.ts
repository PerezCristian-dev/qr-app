import { getDb } from '@mesero/db';

export async function getMenuForDashboard(tenantId: string, restaurantId: string) {
  const db = getDb(tenantId);
  const [categories, items] = await Promise.all([
    db.menuCategory.findMany({
      where: { restaurantId },
      orderBy: { position: 'asc' },
    }),
    db.menuItem.findMany({
      where: { restaurantId },
      orderBy: [{ categoryId: 'asc' }, { position: 'asc' }],
    }),
  ]);
  return { categories, items };
}

export async function getRestaurantForTenant(tenantId: string) {
  const db = getDb(tenantId);
  return db.restaurant.findFirst({ where: {} });
}
