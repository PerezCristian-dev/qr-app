import { getDb } from '@mesero/db';

export async function getMenuForRestaurant(tenantId: string, restaurantId: string) {
  const db = getDb(tenantId);
  return db.menuCategory.findMany({
    where: { restaurantId, isActive: true },
    include: {
      items: {
        where: { isActive: true },
        orderBy: { position: 'asc' },
      },
    },
    orderBy: { position: 'asc' },
  });
}

export type MenuWithCategories = Awaited<ReturnType<typeof getMenuForRestaurant>>;
