import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getActiveTenant } from '@/lib/tenant';
import { getDb } from '@mesero/db';

const UpdateTableSchema = z.object({
  label: z.string().max(80).optional(),
  capacity: z.number().int().min(1).max(50).optional(),
  isActive: z.boolean().optional(),
  notes: z.string().max(500).optional(),
});

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const tenant = await getActiveTenant();
  if (!tenant) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = UpdateTableSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid', issues: parsed.error.issues }, { status: 400 });
  }

  const db = getDb(tenant.tenantId);

  if (parsed.data.isActive === false) {
    await db.tableSession.updateMany({
      where: { tableId: params.id, status: 'ACTIVE' },
      data: { status: 'CLOSED' },
    });
  }

  const table = await db.restaurantTable.update({
    where: { id: params.id },
    data: parsed.data,
    include: { restaurant: { select: { id: true, slug: true, name: true } } },
  });

  return NextResponse.json(table);
}
