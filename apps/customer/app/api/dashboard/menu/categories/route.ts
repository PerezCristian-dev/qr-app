import { NextResponse } from 'next/server';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import { getDb } from '@mesero/db';
import { MenuCategoryCreateSchema } from '@mesero/shared';

function canManageMenu(role: string) {
  return ['OWNER', 'MANAGER', 'MESERO_STAFF'].includes(role);
}

export async function POST(req: Request) {
  const tenant = await getActiveTenant();
  if (!tenant || !canManageMenu(tenant.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = MenuCategoryCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid', issues: parsed.error.issues }, { status: 400 });
  }

  const db = getDb(tenant.tenantId);
  const category = await db.menuCategory.create({ data: { ...parsed.data, tenantId: tenant.tenantId } });

  return NextResponse.json(category, { status: 201 });
}
