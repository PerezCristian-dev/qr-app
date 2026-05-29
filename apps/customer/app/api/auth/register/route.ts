import { NextRequest, NextResponse } from 'next/server';
import { getAdminDb } from '@mesero/db';

function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
}

async function uniqueTenantSlug(base: string, db: ReturnType<typeof getAdminDb>): Promise<string> {
  let slug = base;
  let i = 2;
  while (await db.tenant.findUnique({ where: { slug } })) {
    slug = `${base}-${i++}`;
  }
  return slug;
}

export async function POST(req: NextRequest) {
  try {
  const body = await req.json() as {
    ownerName: string;
    restaurantName: string;
    email: string;
    province?: string;
  };

  const { ownerName, restaurantName, email, province } = body;

  if (!ownerName?.trim() || !restaurantName?.trim() || !email?.trim()) {
    return NextResponse.json({ error: 'Todos los campos son requeridos.' }, { status: 400 });
  }

  const emailLower = email.toLowerCase().trim();
  const admin = getAdminDb();

  // If user already exists with a tenant, just send them the magic link
  const existing = await admin.user.findUnique({
    where: { email: emailLower },
    include: { tenants: { where: { isActive: true } } },
  });
  if (existing && existing.tenants.length > 0) {
    return NextResponse.json({ error: 'Este correo ya tiene una cuenta. Usa "Iniciar sesión".' }, { status: 409 });
  }

  const tenantSlug = await uniqueTenantSlug(slugify(restaurantName), admin);
  const restaurantSlug = tenantSlug; // same for first location

  // Create tenant + restaurant + user + membership in one transaction
  await admin.$transaction(async (tx) => {
    const tenant = await tx.tenant.create({
      data: {
        slug: tenantSlug,
        name: restaurantName.trim(),
        status: 'ACTIVE',
      },
    });

    await tx.restaurant.create({
      data: {
        tenantId: tenant.id,
        slug: restaurantSlug,
        name: restaurantName.trim(),
        province: province?.trim() || null,
        tagline: { es: `Bienvenido a ${restaurantName.trim()}`, en: `Welcome to ${restaurantName.trim()}` },
        loyaltyReward: { es: 'Premio especial', en: 'Special reward' },
      },
    });

    // Upsert user — may already exist without a tenant
    const user = await tx.user.upsert({
      where: { email: emailLower },
      create: { email: emailLower, name: ownerName.trim() },
      update: { name: ownerName.trim() },
    });

    await tx.userOnTenant.create({
      data: {
        userId: user.id,
        tenantId: tenant.id,
        role: 'OWNER',
      },
    });

    // Seed a default NCF B02 range so the first order works out of the box
    await tx.ncfRange.create({
      data: {
        tenantId: tenant.id,
        ncfType: 'B02',
        prefix: 'B02',
        rangeFrom: 1,
        rangeTo: 10000,
        nextSequence: 1,
        isActive: true,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
      },
    });
  });

  return NextResponse.json({ ok: true, email: emailLower });
  } catch (err) {
    console.error('[register] error:', err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
