import { redirect } from 'next/navigation';
import { getActiveTenant } from '@/lib/tenant';
import { getDb } from '@mesero/db';
import TablesManager from '@/components/tables/TablesManager';
import type { TableRow } from '@/components/tables/TablesManager';

export const dynamic = 'force-dynamic';

export default async function TablesPage() {
  const tenant = await getActiveTenant();
  if (!tenant) redirect('/login');

  const db = getDb(tenant.tenantId);
  const [tables, restaurant] = await Promise.all([
    db.restaurantTable.findMany({
      where: { tenantId: tenant.tenantId },
      include: { restaurant: { select: { id: true, slug: true, name: true } } },
      orderBy: [{ number: 'asc' }],
    }),
    db.restaurant.findFirst({
      where: { tenantId: tenant.tenantId },
      select: { id: true, slug: true, name: true },
    }),
  ]);

  if (!restaurant) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-bold tracking-tight">Mesas</h1>
        <p className="mt-2 text-sm text-muted">No hay restaurante configurado.</p>
      </div>
    );
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  const tableRows: TableRow[] = tables.map((t) => ({
    id: t.id,
    number: t.number,
    label: t.label,
    capacity: t.capacity,
    isActive: t.isActive,
    notes: t.notes,
    restaurantId: t.restaurantId,
    restaurantSlug: t.restaurant.slug,
    qrUrl: `${appUrl}/m/${t.restaurant.slug}/${t.number}?qr=${t.qrToken}`,
  }));

  return (
    <TablesManager
      initialTables={tableRows}
      restaurant={{ id: restaurant.id, slug: restaurant.slug, name: restaurant.name }}
      appUrl={appUrl}
    />
  );
}
