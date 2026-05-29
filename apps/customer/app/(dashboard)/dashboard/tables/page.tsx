import { redirect } from 'next/navigation';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import { getDb } from '@mesero/db';
import TablesManager from './TablesManager';

export const dynamic = 'force-dynamic';

export interface TableRow {
  id: string;
  number: string;
  label: string | null;
  capacity: number | null;
  isActive: boolean;
  notes: string | null;
  restaurantId: string;
  restaurantSlug: string;
  qrUrl: string;
}

export default async function TablesPage() {
  const tenant = await getActiveTenant();
  if (!tenant) redirect('/dashboard/login');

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
    return <div className="p-8 text-muted">No hay restaurante configurado.</div>;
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
