import { NextResponse } from 'next/server';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import { getDb, getAdminDb } from '@mesero/db';

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const tenant = await getActiveTenant();
  if (!tenant) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  // Get current state
  const admin = getAdminDb();
  const current = await admin.menuItem.findUnique({ where: { id: params.id }, select: { isOutOfStock: true } });
  if (!current) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const db = getDb(tenant.tenantId);
  const item = await db.menuItem.update({
    where: { id: params.id },
    data: { isOutOfStock: !current.isOutOfStock },
  });

  return NextResponse.json({ isOutOfStock: item.isOutOfStock });
}
