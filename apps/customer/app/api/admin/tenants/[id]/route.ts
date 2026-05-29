import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getAdminDb } from '@mesero/db';

async function guardStaff() {
  const session = await auth();
  if (!session?.isMeseroStaff) return null;
  return session;
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await guardStaff();
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const admin = getAdminDb();
  const tenant = await admin.tenant.findUnique({ where: { id: params.id } });
  if (!tenant) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  return NextResponse.json(tenant);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await guardStaff();
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json() as { status?: string; plan?: string };
  const admin = getAdminDb();

  const data: Record<string, unknown> = {};
  if (body.status) data.status = body.status;
  if (body.plan) data.plan = body.plan;

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'Nothing to update' }, { status: 400 });
  }

  const tenant = await admin.tenant.update({ where: { id: params.id }, data });

  await admin.auditLog.create({
    data: {
      tenantId: params.id,
      userId: session.user.id,
      action: 'admin.tenant.update',
      resourceType: 'tenant',
      resourceId: params.id,
      metadata: data as Record<string, string>,
    },
  });

  return NextResponse.json(tenant);
}
