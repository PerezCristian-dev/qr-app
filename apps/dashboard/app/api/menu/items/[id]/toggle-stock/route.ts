import { NextResponse } from 'next/server';
import { getDb } from '@mesero/db';
import { getActiveTenant } from '@/lib/tenant';

export async function POST(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const tenant = await getActiveTenant();
  if (!tenant) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getDb(tenant.tenantId);

  // Verify item belongs to tenant
  const existing = await db.menuItem.findFirst({
    where: { id: params.id, tenantId: tenant.tenantId },
    select: { id: true, isOutOfStock: true },
  });
  if (!existing) {
    return NextResponse.json({ error: 'Item not found' }, { status: 404 });
  }

  const updated = await db.menuItem.update({
    where: { id: params.id },
    data: { isOutOfStock: !existing.isOutOfStock },
  });

  return NextResponse.json(updated);
}
