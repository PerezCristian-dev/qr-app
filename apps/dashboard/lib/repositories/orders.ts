import { getDb } from '@mesero/db';

export async function listActiveOrders(tenantId: string) {
  const db = getDb(tenantId);
  return db.order.findMany({
    where: { status: { in: ['RECEIVED', 'PREPARING', 'READY'] } },
    include: {
      items: true,
      table: { select: { number: true, label: true } },
    },
    orderBy: { receivedAt: 'asc' },
  });
}

export type ActiveOrder = Awaited<ReturnType<typeof listActiveOrders>>[number];
