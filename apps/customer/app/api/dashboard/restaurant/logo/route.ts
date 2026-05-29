import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import { getDb } from '@mesero/db';
import { writeFile } from 'fs/promises';
import path from 'path';

const MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const tenant = await getActiveTenant();
  if (!tenant) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });

  const formData = await req.formData();
  const file = formData.get('logo');
  const restaurantId = formData.get('restaurantId');

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  }
  if (typeof restaurantId !== 'string') {
    return NextResponse.json({ error: 'restaurantId required' }, { status: 400 });
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: 'Invalid file type. Use JPG, PNG, WebP, or SVG.' }, { status: 400 });
  }
  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: 'File too large. Max 2 MB.' }, { status: 400 });
  }

  const db = getDb(tenant.tenantId);

  // Verify restaurant belongs to this tenant
  const restaurant = await db.restaurant.findFirst({
    where: { id: restaurantId, tenantId: tenant.tenantId },
    select: { id: true },
  });
  if (!restaurant) return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 });

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // TODO: Upload to DigitalOcean Spaces when DO_SPACES_KEY is configured.
  // For now, save to public/uploads and serve statically (dev only).
  const ext = file.type === 'image/svg+xml' ? 'svg' : file.type.split('/')[1];
  const filename = `logo-${restaurantId}.${ext}`;
  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  const filePath = path.join(uploadDir, filename);

  // Ensure directory exists
  await import('fs/promises').then((fs) => fs.mkdir(uploadDir, { recursive: true }));
  await writeFile(filePath, buffer);

  const logoUrl = `/uploads/${filename}`;

  await db.restaurant.update({
    where: { id: restaurantId },
    data: { logoUrl },
  });

  return NextResponse.json({ logoUrl });
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const tenant = await getActiveTenant();
  if (!tenant) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });

  const { restaurantId } = await req.json() as { restaurantId: string };
  if (!restaurantId) return NextResponse.json({ error: 'restaurantId required' }, { status: 400 });

  const db = getDb(tenant.tenantId);
  const restaurant = await db.restaurant.findFirst({
    where: { id: restaurantId, tenantId: tenant.tenantId },
    select: { id: true },
  });
  if (!restaurant) return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 });

  await db.restaurant.update({
    where: { id: restaurantId },
    data: { logoUrl: null },
  });

  return NextResponse.json({ ok: true });
}
