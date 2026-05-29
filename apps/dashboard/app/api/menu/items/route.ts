import { NextResponse } from 'next/server';
import { getDb } from '@mesero/db';
import { MenuItemCreateSchema } from '@mesero/shared/schemas';
import { getActiveTenant } from '@/lib/tenant';

export async function POST(req: Request) {
  const tenant = await getActiveTenant();
  if (!tenant) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!['OWNER', 'MANAGER'].includes(tenant.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body: unknown = await req.json();
  const parsed = MenuItemCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const db = getDb(tenant.tenantId);

  // Verify restaurant belongs to tenant
  const restaurant = await db.restaurant.findFirst({
    where: { id: parsed.data.restaurantId, tenantId: tenant.tenantId },
    select: { id: true },
  });
  if (!restaurant) {
    return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 });
  }

  const item = await db.menuItem.create({
    data: {
      tenantId: tenant.tenantId,
      restaurantId: parsed.data.restaurantId,
      categoryId: parsed.data.categoryId,
      slug: parsed.data.slug,
      nameEs: parsed.data.nameEs,
      nameEn: parsed.data.nameEn,
      descriptionEs: parsed.data.descriptionEs,
      descriptionEn: parsed.data.descriptionEn,
      priceCents: parsed.data.priceCents,
      emoji: parsed.data.emoji,
      isVegetarian: parsed.data.isVegetarian,
      isGlutenFree: parsed.data.isGlutenFree,
      isLactoseFree: parsed.data.isLactoseFree,
      isSpicy: parsed.data.isSpicy,
      isPopular: parsed.data.isPopular,
      position: parsed.data.position,
    },
  });

  return NextResponse.json(item, { status: 201 });
}
