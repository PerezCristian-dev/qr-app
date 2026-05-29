import { getDb } from '@mesero/db';
import type { MenuItem, CategoryDef, ModifierDef } from '@/lib/data/menu';

export interface RestaurantProps {
  slug: string;
  name: string;
  taglineEs: string;
  taglineEn: string;
  tableNumber: string;
  logoUrl: string | null;
  loyaltyTarget: number;
  loyaltyRewardEs: string;
  loyaltyRewardEn: string;
  itbisPct: number;
  servicePct: number;
  applyServiceCharge: boolean;
}

export async function loadRestaurantMenu(tenantId: string, restaurantId: string, tableNumber: string) {
  const db = getDb(tenantId);

  const [restaurant, categories, items] = await Promise.all([
    db.restaurant.findUniqueOrThrow({ where: { id: restaurantId } }),
    db.menuCategory.findMany({
      where: { restaurantId, isActive: true },
      orderBy: { position: 'asc' },
    }),
    db.menuItem.findMany({
      where: { restaurantId, isActive: true },
      orderBy: [{ categoryId: 'asc' }, { position: 'asc' }],
      include: {
        modifierGroupAssignments: {
          include: {
            group: {
              include: { modifiers: { where: { isActive: true }, orderBy: { position: 'asc' } } },
            },
          },
          orderBy: { position: 'asc' },
        },
      },
    }),
  ]);

  const restaurantProps: RestaurantProps = {
    slug: restaurant.slug,
    name: restaurant.name,
    taglineEs: (restaurant.tagline as { es?: string } | null)?.es ?? restaurant.name,
    taglineEn: (restaurant.tagline as { en?: string } | null)?.en ?? restaurant.name,
    tableNumber,
    logoUrl: restaurant.logoUrl,
    loyaltyTarget: restaurant.loyaltyTarget,
    loyaltyRewardEs: (restaurant.loyaltyReward as { es?: string } | null)?.es ?? 'Premio especial',
    loyaltyRewardEn: (restaurant.loyaltyReward as { en?: string } | null)?.en ?? 'Special reward',
    itbisPct: Number(restaurant.itbisPct),
    servicePct: Number(restaurant.servicePct),
    applyServiceCharge: restaurant.applyServiceCharge,
  };

  // Map categories — always include "all" as first entry
  const mappedCategories: CategoryDef[] = [
    { id: 'all', nameEs: 'Todo', nameEn: 'All' },
    ...categories.map((c) => ({
      id: c.slug,
      nameEs: c.nameEs,
      nameEn: c.nameEn ?? c.nameEs,
    })),
  ];

  // Build modifiers map from all items
  const modifiersMap: Record<string, ModifierDef> = {};
  for (const item of items) {
    for (const assignment of item.modifierGroupAssignments) {
      for (const mod of assignment.group.modifiers) {
        modifiersMap[mod.slug] = {
          key: mod.slug,
          nameEs: mod.nameEs,
          nameEn: mod.nameEn ?? mod.nameEs,
          priceCents: mod.priceCents,
        };
      }
    }
  }

  // Map items
  const mappedItems: MenuItem[] = items.map((item) => {
    const modifierKeys = item.modifierGroupAssignments.flatMap((a) =>
      a.group.modifiers.map((m) => m.slug),
    );
    return {
      id: item.id,
      cat: item.categoryId,
      nameEs: item.nameEs,
      nameEn: item.nameEn ?? item.nameEs,
      descEs: item.descriptionEs ?? '',
      descEn: item.descriptionEn ?? item.descriptionEs ?? '',
      priceCents: item.priceCents,
      emoji: item.emoji ?? '🍽️',
      popular: item.isPopular,
      vegetarian: item.isVegetarian,
      glutenFree: item.isGlutenFree,
      lactoseFree: item.isLactoseFree,
      spicy: item.isSpicy,
      outOfStock: item.isOutOfStock,
      modifierKeys,
    };
  });

  // Remap item.cat from categoryId (Prisma ID) to category slug for the PWA
  // The PWA uses category slug (e.g. "desayuno") as id, not the DB id
  const categoryIdToSlug = new Map(categories.map((c) => [c.id, c.slug]));
  const itemsWithSlugs: MenuItem[] = mappedItems.map((item) => ({
    ...item,
    cat: categoryIdToSlug.get(item.cat) ?? item.cat,
  }));

  return {
    restaurant: restaurantProps,
    categories: mappedCategories,
    menu: itemsWithSlugs,
    modifiers: modifiersMap,
  };
}
