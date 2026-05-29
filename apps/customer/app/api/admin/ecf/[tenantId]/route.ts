import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getAdminDb } from '@mesero/db';

const VALID_TRANSITIONS: Record<string, string[]> = {
  PENDING_PAYMENT: ['IN_PROGRESS', 'REJECTED'],
  PENDING_REVIEW:  ['IN_PROGRESS', 'REJECTED'],
  IN_PROGRESS:     ['ACTIVE', 'REJECTED'],
  ACTIVE:          ['SUSPENDED'],
  REJECTED:        ['IN_PROGRESS'],
  SUSPENDED:       ['ACTIVE'],
};

export async function PATCH(req: NextRequest, { params }: { params: { tenantId: string } }) {
  const session = await auth();
  if (!session?.isMeseroStaff) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json() as { ecfStatus: string; rejectReason?: string };
  const admin = getAdminDb();

  const tenant = await admin.tenant.findUnique({
    where: { id: params.tenantId },
    select: { ecfStatus: true, ecfOnboardingData: true },
  });
  if (!tenant) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const allowed = VALID_TRANSITIONS[tenant.ecfStatus] ?? [];
  if (!allowed.includes(body.ecfStatus)) {
    return NextResponse.json(
      { error: `Transición inválida: ${tenant.ecfStatus} → ${body.ecfStatus}` },
      { status: 400 }
    );
  }

  const existingData = (tenant.ecfOnboardingData as Record<string, unknown> | null) ?? {};
  const dataUpdate: Record<string, unknown> = {
    ecfStatus: body.ecfStatus,
    ecfOnboardingData: {
      ...existingData,
      ...(body.ecfStatus === 'ACTIVE' ? { activatedAt: new Date().toISOString() } : {}),
      ...(body.ecfStatus === 'REJECTED' && body.rejectReason
        ? { rejectReason: body.rejectReason, rejectedAt: new Date().toISOString() }
        : {}),
    },
  };

  if (body.ecfStatus === 'ACTIVE') {
    dataUpdate.ecfEnabled = true;
    dataUpdate.activatedAt = new Date();
  }

  const updated = await admin.tenant.update({
    where: { id: params.tenantId },
    data: dataUpdate,
  });

  await admin.auditLog.create({
    data: {
      tenantId: params.tenantId,
      userId: session.user.id,
      action: `admin.ecf.status.${body.ecfStatus.toLowerCase()}`,
      resourceType: 'tenant',
      resourceId: params.tenantId,
      metadata: { from: tenant.ecfStatus, to: body.ecfStatus, rejectReason: body.rejectReason },
    },
  });

  return NextResponse.json({ ecfStatus: updated.ecfStatus });
}
