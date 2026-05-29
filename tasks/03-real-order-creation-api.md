---
status: pending
phase: 1
estimated: 1.5 days
depends_on: [02]
---

# Task 03: Real order creation API

## Goal
Replace the stubbed `POST /api/orders` with a real implementation that persists the order to Postgres, allocates an NCF, computes totals server-side, and returns the order ID. Wire the customer PWA's "Confirmar pedido" button to call it.

## Why this matters
This is the moment a "fake" demo becomes a real product. After this task, every diner action creates a real database row. The dashboard (Task 06) will read those rows. Money flow can build on this foundation.

## Acceptance criteria
- [ ] Tapping "Confirmar pedido" creates an `Order` row, related `OrderItem` rows, and a `Payment` row in pending state.
- [ ] Totals are recomputed server-side — if the client sends `subtotalCents: 0`, the server still computes the correct total from the cart and uses that.
- [ ] An NCF (e.g. `B0200000001`) is allocated from the tenant's NcfRange and stored on the order.
- [ ] The NcfRange's `nextSequence` is incremented atomically (no race conditions if two diners order at the same second).
- [ ] An `AuditLog` row is written with action `order.create`.
- [ ] Server returns the order ID, NCF, and total. The customer PWA navigates to the tracking screen using the real order ID.
- [ ] Cross-tenant attempt (sending a `restaurantSlug` that doesn't match the resolved tenant) returns 404, no leakage.
- [ ] Validation errors return 400 with helpful Zod issues.

## Files
- `apps/customer/app/api/orders/route.ts` — replace stub
- `apps/customer/lib/repositories/orders.ts` — new: order creation logic
- `apps/customer/lib/ncf.ts` — new: NCF sequence allocation
- `apps/customer/app/m/[restaurantSlug]/[tableNumber]/MeseroApp.tsx` — wire the real fetch in `onPlaceOrder`
- `packages/shared/src/schemas.ts` — extend `CreateOrderRequestSchema` if needed

## Approach

### 1. NCF allocator
In a transaction, atomically grab the next number from the active range:

```ts
// apps/customer/lib/ncf.ts
import { getDb } from '@mesero/db';

export async function allocateNCF(tenantId: string, ncfType = 'B02'): Promise<string> {
  const db = getDb(tenantId);
  return db.$transaction(async (tx) => {
    const range = await tx.ncfRange.findFirst({
      where: { ncfType, isActive: true, nextSequence: { lte: { rangeTo: true } } as any },
      orderBy: { rangeFrom: 'asc' },
    });
    if (!range) throw new Error('No active NCF range available');
    if (range.nextSequence > range.rangeTo) {
      throw new Error('NCF range exhausted — buy more from DGII');
    }
    const seq = range.nextSequence;
    await tx.ncfRange.update({
      where: { id: range.id },
      data: { nextSequence: seq + 1 },
    });
    return `${range.prefix}${String(seq).padStart(8, '0')}`;
  });
}
```

(The Prisma filter syntax above is illustrative — use the actual `where: { nextSequence: { lte: tx.raw('"rangeTo"') } }` pattern, or fetch all active ranges and filter in JS.)

### 2. Order creation
```ts
// apps/customer/lib/repositories/orders.ts
import { getDb } from '@mesero/db';
import { calcOrderTotals, type CartLine } from '@mesero/shared';
import { allocateNCF } from '../ncf';

export async function createOrder(input: {
  tenantId: string;
  restaurantId: string;
  tableId: string;
  cart: CartLine[];
  customer: { name: string; phone: string; sendReceiptWhatsapp: boolean };
  tipPct: number;
  paymentMethod: 'cash' | 'card' | 'transfer' | 'house';
  splitMode: 'none' | 'even' | 'by_item';
  splitPeople?: number;
  locale: 'es' | 'en';
}) {
  const db = getDb(input.tenantId);

  // Pull the restaurant's pricing config
  const restaurant = await db.restaurant.findUniqueOrThrow({
    where: { id: input.restaurantId },
  });

  // Server-side total recomputation — DO NOT trust the client's totals
  const totals = calcOrderTotals(input.cart, input.tipPct, {
    itbisPct: Number(restaurant.itbisPct),
    servicePct: Number(restaurant.servicePct),
    applyServiceCharge: restaurant.applyServiceCharge,
  });

  // Allocate NCF before opening the order transaction (separate concern)
  const ncf = await allocateNCF(input.tenantId, 'B02');

  // Generate a 4-digit per-day shortCode (re-generate if collision)
  const shortCode = String(Math.floor(1000 + Math.random() * 8999));

  return db.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        restaurantId: input.restaurantId,
        tableId: input.tableId,
        shortCode,
        status: 'RECEIVED',
        statusHistory: [{ from: 'NEW', to: 'RECEIVED', at: new Date().toISOString() }],
        customerName: input.customer.name || null,
        customerPhone: input.customer.phone || null,
        customerLocale: input.locale,
        sendReceiptWhatsapp: input.customer.sendReceiptWhatsapp,
        subtotalCents: totals.subtotalCents,
        itbisCents: totals.itbisCents,
        serviceCents: totals.serviceCents,
        tipCents: totals.tipCents,
        tipPct: input.tipPct,
        totalCents: totals.totalCents,
        ncf,
        ncfType: 'B02',
        paymentMethod: input.paymentMethod.toUpperCase() as any,
        paymentStatus: 'PENDING',
        splitMode: input.splitMode.toUpperCase() as any,
        splitPeople: input.splitPeople,
        items: {
          create: input.cart.map((line) => ({
            menuItemId: line.menuItemId,
            nameSnapshot: '', // fill from menu lookup below
            unitPriceCents: line.unitPriceCents,
            qty: line.qty,
            notes: line.notes,
            modifiers: line.modifiers as any,
            lineTotalCents: line.lineTotalCents,
          })),
        },
        payments: {
          create: {
            amountCents: totals.totalCents,
            method: input.paymentMethod.toUpperCase() as any,
            status: 'PENDING',
            gateway: input.paymentMethod === 'card' ? 'azul' : null,
          },
        },
      },
      include: { items: true, payments: true },
    });

    await tx.auditLog.create({
      data: {
        tenantId: input.tenantId,
        action: 'order.create',
        resourceType: 'order',
        resourceId: order.id,
        metadata: { shortCode, totalCents: totals.totalCents },
      },
    });

    return order;
  });
}
```

(Important: hydrate `nameSnapshot` by joining MenuItem on `slug` so the receipt is stable even if the menu changes later. Either pre-fetch the items or use a Prisma query inside the transaction.)

### 3. Wire the API route
```ts
// apps/customer/app/api/orders/route.ts
import { NextResponse } from 'next/server';
import { CreateOrderRequestSchema } from '@mesero/shared';
import { resolveTenantFromQR } from '@/lib/tenant';
import { createOrder } from '@/lib/repositories/orders';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = CreateOrderRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request', issues: parsed.error.issues }, { status: 400 });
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
    console.error('Order creation failed', err);
    return NextResponse.json({ error: 'Order creation failed' }, { status: 500 });
  }
}
```

### 4. Wire the customer PWA
In `MeseroApp.tsx`, the `CheckoutScreen.onPlaceOrder` function currently uses `await new Promise(r => setTimeout(r, 700))` to fake submission. Replace it:

```ts
const res = await fetch('/api/orders', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    restaurantSlug: restaurant.slug,
    tableNumber: restaurant.tableNumber,
    cart,
    customer,
    tipPct: effectiveTipPct,
    paymentMethod: payment,
    splitMode,
    splitPeople: splitMode === 'even' ? splitPeople : undefined,
    locale: lang,
  }),
});
if (!res.ok) {
  const err = await res.json().catch(() => ({}));
  onToast(err.error ?? 'Error al confirmar el pedido');
  setSubmitting(false);
  return;
}
const order = await res.json();
setOrder(order);
clearCart();
goTo('tracking');
```

## Gotchas
- The Prisma filter `nextSequence: { lte: { rangeTo: true } }` doesn't actually work — Prisma can't compare two columns that way. Either fetch active ranges then filter in JS, or use a raw SQL `WHERE "nextSequence" <= "rangeTo"`.
- Don't forget to convert `Decimal` (from Prisma) to `number` before passing to `calcOrderTotals`.
- The `nameSnapshot` and modifier name snapshots must be set at order creation, not lazy-loaded — that's the whole point of "snapshot."
- Race condition on `shortCode`: it's `@@unique([restaurantId, shortCode, createdAt])` — collisions within the same second are statistically rare but not impossible. Catch the unique violation and retry up to 3 times.
- Don't ship a generic "Order creation failed" — log structured errors so debugging the pilot is possible.

## Manual verification
1. Open `/m/sabor-criollo/7`, build a cart, place an order.
2. Run `pnpm db:studio` → Order table → see your order with all fields populated, including the `ncf`.
3. Check OrderItems — should have one row per cart line with `nameSnapshot` and `lineTotalCents`.
4. Check Payment — should have one row in PENDING with the right amount.
5. Check AuditLog — should have an `order.create` row.
6. Check NcfRange — `nextSequence` should have incremented by 1.
7. Place a second order — NCF should be different (sequential).
8. Try `curl -X POST http://localhost:3000/api/orders -d '{"cart":[]}'` — should return 400 with Zod issues.

## What's next
[Task 04: Real-time order status (SSE + pub/sub)](./04-realtime-order-status.md)

---

## Completion notes
*(fill in when status: done)*
