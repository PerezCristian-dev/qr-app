import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import { getAdminDb, getDb } from '@mesero/db';

const VALID_PAYMENT_METHODS = new Set(['EFECTIVO', 'TARJETA', 'TRANSFERENCIA']);

// Map from Spanish UI labels to DB enum values
const PAYMENT_METHOD_MAP: Record<string, 'CASH' | 'CARD' | 'TRANSFER'> = {
  EFECTIVO: 'CASH',
  TARJETA: 'CARD',
  TRANSFERENCIA: 'TRANSFER',
};

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
  }

  const tenant = await getActiveTenant();
  if (!tenant) {
    return NextResponse.json({ error: 'Tenant no encontrado' }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'JSON invalido' }, { status: 400 });
  }

  if (!body || typeof body !== 'object' || !('paymentMethod' in body)) {
    return NextResponse.json({ error: 'paymentMethod requerido' }, { status: 400 });
  }

  const paymentMethod = (body as { paymentMethod: string }).paymentMethod;
  if (!VALID_PAYMENT_METHODS.has(paymentMethod)) {
    return NextResponse.json(
      { error: `paymentMethod invalido. Opciones: ${[...VALID_PAYMENT_METHODS].join(', ')}` },
      { status: 400 },
    );
  }

  const db = getDb(tenant.tenantId);

  // Verify order exists and belongs to tenant
  const order = await db.order.findUnique({
    where: { id: params.id },
    select: { id: true, status: true, tenantId: true },
  });

  if (!order) {
    return NextResponse.json({ error: 'Orden no encontrada' }, { status: 404 });
  }

  // Only allow paying READY orders
  if (order.status !== 'READY') {
    return NextResponse.json(
      { error: `Solo se pueden pagar ordenes en estado READY. Estado actual: ${order.status}` },
      { status: 400 },
    );
  }

  // Check if tenant has e-CF enabled to set ecfStatus
  const admin = getAdminDb();
  const tenantRecord = await admin.tenant.findUnique({
    where: { id: tenant.tenantId },
    select: { ecfEnabled: true },
  });

  const now = new Date();
  const dbPaymentMethod = PAYMENT_METHOD_MAP[paymentMethod];

  const updated = await db.order.update({
    where: { id: params.id },
    data: {
      status: 'SERVED',
      paymentMethod: dbPaymentMethod,
      paymentStatus: 'PAID',
      paidAt: now,
      servedAt: now,
      ...(tenantRecord?.ecfEnabled ? { ecfStatus: 'PENDING' } : {}),
    },
    select: {
      id: true,
      shortCode: true,
      status: true,
      paymentMethod: true,
      paymentStatus: true,
      paidAt: true,
      totalCents: true,
      ecfStatus: true,
    },
  });

  return NextResponse.json({ success: true, order: updated });
}
