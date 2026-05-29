import { getAdminDb } from '@mesero/db';

export interface ResolvedTenant {
  tenantId: string;
  restaurantId: string;
  restaurantSlug: string;
  tableId: string;
  tableNumber: string;
}

/**
 * Resolve tenant + restaurant + table from URL params.
 * Uses getAdminDb() because we don't have a tenantId yet.
 */
export async function resolveTenantFromQR(
  restaurantSlug: string,
  tableNumber: string,
  qrToken?: string,
): Promise<ResolvedTenant | null> {
  const db = getAdminDb();

  // Look up by restaurant slug (not tenant slug) — the URL encodes the restaurant slug
  const restaurant = await db.restaurant.findFirst({
    where: { slug: restaurantSlug, isOpen: true },
    include: {
      tenant: true,
      tables: {
        where: { number: tableNumber, isActive: true },
        take: 1,
      },
    },
  });

  if (!restaurant || restaurant.tenant.status !== 'ACTIVE') {
    console.error('[tenant] restaurant not found or tenant not ACTIVE', { restaurantSlug, found: !!restaurant });
    return null;
  }
  const table = restaurant.tables[0];
  if (!table) {
    console.error('[tenant] no active table', { tableNumber, restaurantId: restaurant.id });
    return null;
  }

  // Validate qrToken if provided
  if (qrToken && qrToken !== table.qrToken) {
    console.error('[tenant] qrToken mismatch');
    return null;
  }

  return {
    tenantId: restaurant.tenantId,
    restaurantId: restaurant.id,
    restaurantSlug: restaurant.slug,
    tableId: table.id,
    tableNumber: table.number,
  };
}
