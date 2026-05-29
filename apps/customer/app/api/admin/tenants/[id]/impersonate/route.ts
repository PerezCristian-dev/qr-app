import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getAdminDb } from '@mesero/db';
import { cookies } from 'next/headers';

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.isMeseroStaff) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const admin = getAdminDb();
  const tenant = await admin.tenant.findUnique({ where: { id: params.id }, select: { id: true } });
  if (!tenant) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  cookies().set('mesero_impersonate', params.id, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60, // 1 hour
  });

  await admin.auditLog.create({
    data: {
      tenantId: params.id,
      userId: session.user.id,
      action: 'admin.impersonate.start',
      resourceType: 'tenant',
      resourceId: params.id,
      metadata: {},
    },
  });

  return NextResponse.json({ ok: true });
}
