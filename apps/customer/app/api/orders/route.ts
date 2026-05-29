import { NextResponse } from 'next/server';
import { CreateOrderRequestSchema } from '@mesero/shared';
import { resolveTenantFromQR } from '@/lib/tenant';
import { createOrder } from '@/lib/repositories/orders';

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = CreateOrderRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const data = parsed.data;

  const resolved = await resolveTenantFromQR(data.restaurantSlug, data.tableNumber, data.qrToken);
  if (!resolved) {
    return NextResponse.json({ error: 'Restaurant or table not found' }, { status: 404 });
  }

  try {
    const order = await createOrder({
      tenantId: resolved.tenantId,
      restaurantId: resolved.restaurantId,
      tableId: resolved.tableId,
      cart: data.cart,
      customer: data.customer,
      tipPct: data.tipPct,
      paymentMethod: data.paymentMethod,
      splitMode: data.splitMode,
      splitPeople: data.splitPeople,
      locale: data.locale,
    });

    return NextResponse.json({
      id: order.id,
      shortCode: order.shortCode,
      ncf: order.ncf,
      status: 'received',
      totalCents: order.totalCents,
    });
  } catch (err) {
    if (err instanceof Error && (err as NodeJS.ErrnoException & { code?: string }).code === 'INVALID_CART_ITEMS') {
      return NextResponse.json({ error: 'Cart contains items that no longer exist. Please refresh the menu.' }, { status: 400 });
    }
    console.error('[orders] creation failed:', err);
    return NextResponse.json({ error: 'Order creation failed' }, { status: 500 });
  }
}
