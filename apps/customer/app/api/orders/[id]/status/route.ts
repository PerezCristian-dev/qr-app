import { NextResponse } from 'next/server';
import { UpdateOrderStatusSchema } from '@mesero/shared';
import { getAdminDb, getDb, type OrderStatus } from '@mesero/db';
import { publishOrderEvent } from '@/lib/realtime';
import { sendEmail } from '@/lib/notifications/onesignal';
import { formatDOPDecimal } from '@mesero/shared';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = UpdateOrderStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid', issues: parsed.error.issues }, { status: 400 });
  }

  // Resolve tenant from order (admin needed since we don't know tenant yet)
  const admin = getAdminDb();
  const meta = await admin.order.findUnique({
    where: { id: params.id },
    select: { tenantId: true, status: true },
  });
  if (!meta) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  // TODO Task 05: enforce session auth — only KITCHEN/MANAGER/OWNER can call this
  const newStatus = parsed.data.status; // lowercase from schema: 'received'|'preparing'|'ready'|'served'|'cancelled'
  const newStatusDb = newStatus.toUpperCase() as OrderStatus;
  const now = new Date();

  const db = getDb(meta.tenantId);
  await db.order.update({
    where: { id: params.id },
    data: {
      status: newStatusDb,
      ...(newStatus === 'preparing' && { preparingAt: now }),
      ...(newStatus === 'ready' && { readyAt: now }),
      ...(newStatus === 'served' && { servedAt: now }),
      ...(newStatus === 'cancelled' && { cancelledAt: now }),
    },
  });

  publishOrderEvent({
    type: newStatus === 'cancelled' ? 'cancelled' : 'status',
    orderId: params.id,
    tenantId: meta.tenantId,
    status: newStatus,
    at: now.toISOString(),
  });

  // Send email receipt when order is served
  if (newStatus === 'served') {
    const order = await admin.order.findUnique({
      where: { id: params.id },
      include: {
        items: { select: { nameSnapshot: true, qty: true, lineTotalCents: true } },
        restaurant: { select: { name: true } },
      },
    });
    if (order?.customerEmail) {
      const locale = (order.customerLocale ?? 'es') as 'es' | 'en';
      const itemsHtml = order.items
        .map((i) => `<tr><td>${i.qty}× ${i.nameSnapshot}</td><td style="text-align:right">${formatDOPDecimal(i.lineTotalCents)}</td></tr>`)
        .join('');
      const subject = locale === 'es'
        ? `Recibo Mesero · ${order.restaurant.name} · #${order.shortCode}`
        : `Mesero receipt · ${order.restaurant.name} · #${order.shortCode}`;
      const htmlBody = locale === 'es'
        ? `<h2>Gracias por tu pedido en ${order.restaurant.name}</h2>
           <p>Pedido <strong>#${order.shortCode}</strong>${order.ncf ? ` · NCF ${order.ncf}` : ''}</p>
           <table cellpadding="6" style="border-collapse:collapse;width:100%;max-width:480px">${itemsHtml}
             <tr><td><strong>Total</strong></td><td style="text-align:right"><strong>${formatDOPDecimal(order.totalCents)}</strong></td></tr>
           </table>
           <p style="color:#888;font-size:12px">Servicio por Mesero</p>`
        : `<h2>Thanks for your order at ${order.restaurant.name}</h2>
           <p>Order <strong>#${order.shortCode}</strong>${order.ncf ? ` · NCF ${order.ncf}` : ''}</p>
           <table cellpadding="6" style="border-collapse:collapse;width:100%;max-width:480px">${itemsHtml}
             <tr><td><strong>Total</strong></td><td style="text-align:right"><strong>${formatDOPDecimal(order.totalCents)}</strong></td></tr>
           </table>
           <p style="color:#888;font-size:12px">Service by Mesero</p>`;
      sendEmail({ to: order.customerEmail, subject, htmlBody }).catch((err) =>
        console.error('[onesignal] email receipt failed', err),
      );
    }
  }

  return NextResponse.json({ ok: true });
}
