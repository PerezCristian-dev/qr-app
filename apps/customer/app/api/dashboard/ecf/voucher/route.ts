import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import { getAdminDb } from '@mesero/db';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const tenant = await getActiveTenant();
  if (!tenant) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });

  const admin = getAdminDb();
  const tenantRecord = await admin.tenant.findUnique({
    where: { id: tenant.tenantId },
    select: { ecfStatus: true },
  });

  if (tenantRecord?.ecfStatus !== 'PENDING_PAYMENT') {
    return NextResponse.json({ error: 'Solo se puede subir comprobante en estado PENDING_PAYMENT.' }, { status: 400 });
  }

  const formData = await req.formData();
  const file = formData.get('voucher');

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No se recibió archivo.' }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json({ error: 'Formato no válido. Usa PDF, JPG, PNG o WebP.' }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: 'El archivo supera 10 MB.' }, { status: 400 });
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const ext = file.type === 'application/pdf' ? 'pdf' : file.type.split('/')[1];
  const filename = `ecf-voucher-${tenant.tenantId}-${Date.now()}.${ext}`;
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'ecf');
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, filename), buffer);

  const voucherUrl = `/uploads/ecf/${filename}`;

  // Move status to PENDING_REVIEW and store voucher URL in ecfOnboardingData
  const existing = await admin.tenant.findUnique({
    where: { id: tenant.tenantId },
    select: { ecfOnboardingData: true },
  });
  const onboardingData = (existing?.ecfOnboardingData as Record<string, unknown> | null) ?? {};

  await admin.tenant.update({
    where: { id: tenant.tenantId },
    data: {
      ecfStatus: 'PENDING_REVIEW',
      ecfOnboardingData: { ...onboardingData, voucherUrl, voucherUploadedAt: new Date().toISOString() },
    },
  });

  return NextResponse.json({ ok: true, voucherUrl });
}
