import { NextResponse } from 'next/server';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import { getDb } from '@mesero/db';
import { MenuItemUpdateSchema } from '@mesero/shared';

function canManageMenu(role: string) {
  return ['OWNER', 'MANAGER', 'MESERO_STAFF'].includes(role);
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const tenant = await getActiveTenant();
  if (!tenant || !canManageMenu(tenant.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = MenuItemUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid', issues: parsed.error.issues }, { status: 400 });
  }

  const db = getDb(tenant.tenantId);
  const item = await db.menuItem.update({
    where: { id: params.id },
    data: parsed.data,
  });

  return NextResponse.json(item);
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const tenant = await getActiveTenant();
  if (!tenant || !canManageMenu(tenant.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const db = getDb(tenant.tenantId);
  // Soft-delete — keep history intact
  await db.menuItem.update({
    where: { id: params.id },
    data: { isActive: false },
  });

  return NextResponse.json({ ok: true });
}
