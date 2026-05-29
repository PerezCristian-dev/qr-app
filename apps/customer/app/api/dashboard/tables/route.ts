import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import { getDb } from '@mesero/db';

const CreateTableSchema = z.object({
  restaurantId: z.string().min(1),
  number: z.string().min(1).max(40),
  label: z.string().max(80).optional(),
  capacity: z.number().int().min(1).max(50).optional(),
});

export async function GET() {
  const tenant = await getActiveTenant();
  if (!tenant) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const db = getDb(tenant.tenantId);
  const tables = await db.restaurantTable.findMany({
    where: { tenantId: tenant.tenantId },
    include: { restaurant: { select: { id: true, slug: true, name: true } } },
    orderBy: [{ restaurantId: 'asc' }, { number: 'asc' }],
  });

  return NextResponse.json(tables);
}

export async function POST(req: Request) {
  const tenant = await getActiveTenant();
  if (!tenant) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = CreateTableSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid', issues: parsed.error.issues }, { status: 400 });
  }

  const db = getDb(tenant.tenantId);
  const table = await db.restaurantTable.create({
    data: {
      ...parsed.data,
      tenantId: tenant.tenantId,
      qrToken: randomBytes(16).toString('hex'),
      isActive: true,
    },
    include: { restaurant: { select: { id: true, slug: true, name: true } } },
  });

  return NextResponse.json(table, { status: 201 });
}
