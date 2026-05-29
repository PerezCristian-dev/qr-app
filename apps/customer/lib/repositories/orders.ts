import { getDb, Prisma, type PaymentMethod as PrismaPaymentMethod, type SplitMode as PrismaSplitMode } from '@mesero/db';
import { calcOrderTotals } from '@mesero/shared';
import type { CartLine } from '@mesero/shared';
import { allocateNCF } from '@/lib/ncf';
import { publishNewOrder } from '@/lib/realtime';

interface CreateOrderInput {
  tenantId: string;
  restaurantId: string;
  tableId: string;
  cart: CartLine[];
  customer: { name: string; phone: string; email?: string; sendReceiptWhatsapp: boolean };
  tipPct: number;
  paymentMethod: 'cash' | 'card' | 'transfer' | 'house';
  splitMode: 'none' | 'even' | 'by_item';
  splitPeople?: number;
  locale: 'es' | 'en';
}

function generateShortCode(): string {
  return String(Math.floor(1000 + Math.random() * 8999));
}

export async function createOrder(input: CreateOrderInput) {
  const db = getDb(input.tenantId);

  // Pull restaurant pricing config
  const restaurant = await db.restaurant.findUniqueOrThrow({
    where: { id: input.restaurantId },
  });

  // Server-side total recomputation — never trust the client
  const totals = calcOrderTotals(input.cart, input.tipPct, {
    itbisPct: Number(restaurant.itbisPct),
    servicePct: Number(restaurant.servicePct),
    applyServiceCharge: restaurant.applyServiceCharge,
  });

  // Fetch menu items for name snapshots + validate all IDs exist
  const menuItemIds = [...new Set(input.cart.map((line) => line.menuItemId))];
  const menuItems = await db.menuItem.findMany({
    where: { id: { in: menuItemIds } },
    select: { id: true, nameEs: true, nameEn: true },
  });
  if (menuItems.length !== menuItemIds.length) {
    const foundIds = new Set(menuItems.map((m) => m.id));
    const missing = menuItemIds.filter((id) => !foundIds.has(id));
    throw Object.assign(new Error('Cart contains invalid menu items'), { code: 'INVALID_CART_ITEMS', missing });
  }
  const menuItemMap = new Map(menuItems.map((m) => [m.id, m]));

  // Allocate NCF
  const ncf = await allocateNCF(input.tenantId, 'B02');

  // Try to create the order (with shortCode collision retry)
  const maxRetries = 3;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const shortCode = generateShortCode();

    try {
      const paymentMethodDb = input.paymentMethod.toUpperCase() as PrismaPaymentMethod;
      const splitModeDb = (input.splitMode === 'by_item' ? 'BY_ITEM' : input.splitMode === 'even' ? 'EVEN' : 'NONE') as PrismaSplitMode;

      const orderData: Prisma.OrderUncheckedCreateInput = {
        tenantId: input.tenantId,
        restaurantId: input.restaurantId,
        tableId: input.tableId,
        shortCode,
        status: 'RECEIVED',
        statusHistory: [{ from: 'NEW', to: 'RECEIVED', at: new Date().toISOString() }],
        customerName: input.customer.name || null,
        customerPhone: input.customer.phone || null,
        customerEmail: input.customer.email || null,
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
        paymentMethod: paymentMethodDb,
        paymentStatus: 'PENDING',
        splitMode: splitModeDb,
        splitPeople: input.splitPeople,
        items: {
          create: input.cart.map((line) => {
            const menuItem = menuItemMap.get(line.menuItemId);
            return {
              tenantId: input.tenantId,
              menuItemId: line.menuItemId,
              nameSnapshot: menuItem?.nameEs ?? 'Item',
              unitPriceCents: line.unitPriceCents,
              qty: line.qty,
              notes: line.notes || null,
              modifiers: line.modifiers as unknown as Prisma.InputJsonValue,
              lineTotalCents: line.lineTotalCents,
            };
          }),
        },
        payments: {
          create: [{
            tenantId: input.tenantId,
            amountCents: totals.totalCents,
            method: paymentMethodDb,
            status: 'PENDING',
            gateway: input.paymentMethod === 'card' ? 'azul' : null,
          }],
        },
      };

      const order = await db.order.create({
        data: orderData,
        include: { items: true, payments: true },
      });

      // Write audit log
      await db.auditLog.create({
        data: {
          tenantId: input.tenantId,
          action: 'order.create',
          resourceType: 'order',
          resourceId: order.id,
          metadata: { shortCode, totalCents: totals.totalCents, ncf },
        },
      } as Parameters<typeof db.auditLog.create>[0]);

      // Notify dashboard via event bus
      publishNewOrder({
        type: 'new_order',
        tenantId: input.tenantId,
        order: {
          id: order.id,
          shortCode: order.shortCode,
          status: 'RECEIVED',
          totalCents: order.totalCents,
          receivedAt: order.receivedAt.toISOString(),
          preparingAt: null,
          readyAt: null,
          customerName: order.customerName,
          paymentMethod: order.paymentMethod,
          tableNumber: null,
          tableLabel: null,
          items: order.items.map((it) => ({
            id: it.id,
            nameSnapshot: it.nameSnapshot,
            qty: it.qty,
            notes: it.notes,
            modifiers: it.modifiers as Array<{ nameEs: string }>,
            lineTotalCents: it.lineTotalCents,
          })),
        },
      });

      return order;
    } catch (err: unknown) {
      const isUniqueViolation =
        err instanceof Error && err.message.includes('Unique constraint');
      if (isUniqueViolation && attempt < maxRetries - 1) {
        continue;
      }
      throw err;
    }
  }

  throw new Error('Failed to generate unique order shortCode after retries');
}
