import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getAdminDb } from '@mesero/db';

export async function POST(req: NextRequest, { params }: { params: { tenantId: string } }) {
  const session = await auth();
  if (!session?.isMeseroStaff) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { body: noteBody } = await req.json() as { body: string };
  if (!noteBody?.trim()) return NextResponse.json({ error: 'Nota vacía' }, { status: 400 });

  const admin = getAdminDb();
  const tenant = await admin.tenant.findUnique({
    where: { id: params.tenantId },
    select: { ecfOnboardingData: true },
  });
  if (!tenant) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const existing = (tenant.ecfOnboardingData as Record<string, unknown> | null) ?? {};
  const notes = (existing.notes as Array<Record<string, string>>) ?? [];

  notes.push({
    at: new Date().toISOString(),
    by: session.user.email,
    body: noteBody.trim(),
  });

  await admin.tenant.update({
    where: { id: params.tenantId },
    data: { ecfOnboardingData: { ...existing, notes } },
  });

  return NextResponse.json({ ok: true });
}
