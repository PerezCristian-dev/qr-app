import { getDb } from '@mesero/db';

export interface DashboardOrder {
  id: string;
  shortCode: string;
  status: 'RECEIVED' | 'PREPARING' | 'READY' | 'SERVED' | 'CANCELLED';
  totalCents: number;
  receivedAt: Date;
  preparingAt: Date | null;
  readyAt: Date | null;
  customerName: string | null;
  paymentMethod: string;
  tableNumber: string | null;
  tableLabel: string | null;
  items: Array<{
    id: string;
    nameSnapshot: string;
    qty: number;
    notes: string | null;
    modifiers: Array<{ nameEs: string }>;
    lineTotalCents: number;
  }>;
}

export async function listActiveOrders(tenantId: string): Promise<DashboardOrder[]> {
  const db = getDb(tenantId);
  const orders = await db.order.findMany({
    where: { status: { in: ['RECEIVED', 'PREPARING', 'READY'] } },
    include: {
      table: { select: { number: true, label: true } },
      items: { orderBy: { id: 'asc' } },
    },
    orderBy: { receivedAt: 'asc' },
  });

  return orders.map((o) => ({
    id: o.id,
    shortCode: o.shortCode,
    status: o.status as DashboardOrder['status'],
    totalCents: o.totalCents,
    receivedAt: o.receivedAt,
    preparingAt: o.preparingAt,
    readyAt: o.readyAt,
    customerName: o.customerName,
    paymentMethod: o.paymentMethod,
    tableNumber: o.table?.number ?? null,
    tableLabel: o.table?.label ?? null,
    items: o.items.map((it) => ({
      id: it.id,
      nameSnapshot: it.nameSnapshot,
      qty: it.qty,
      notes: it.notes,
      modifiers: (it.modifiers as Array<{ nameEs: string }>),
      lineTotalCents: it.lineTotalCents,
    })),
  }));
}
