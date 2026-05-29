import { NextResponse } from 'next/server';
import { getDb } from '@mesero/db';
import { MenuItemUpdateSchema } from '@mesero/shared/schemas';
import { getActiveTenant } from '@/lib/tenant';

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } },
) {
  const tenant = await getActiveTenant();
  if (!tenant) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!['OWNER', 'MANAGER'].includes(tenant.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const db = getDb(tenant.tenantId);

  // Verify item belongs to tenant
  const existing = await db.menuItem.findFirst({
    where: { id: params.id, tenantId: tenant.tenantId },
  });
  if (!existing) {
    return NextResponse.json({ error: 'Item not found' }, { status: 404 });
  }

  const body: unknown = await req.json();
  const parsed = MenuItemUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const updated = await db.menuItem.update({
    where: { id: params.id },
    data: parsed.data,
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const tenant = await getActiveTenant();
  if (!tenant) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!['OWNER', 'MANAGER'].includes(tenant.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const db = getDb(tenant.tenantId);

  // Verify item belongs to tenant
  const existing = await db.menuItem.findFirst({
    where: { id: params.id, tenantId: tenant.tenantId },
  });
  if (!existing) {
    return NextResponse.json({ error: 'Item not found' }, { status: 404 });
  }

  // Soft delete — never hard delete
  await db.menuItem.update({
    where: { id: params.id },
    data: { isActive: false },
  });

  return NextResponse.json({ success: true });
}
