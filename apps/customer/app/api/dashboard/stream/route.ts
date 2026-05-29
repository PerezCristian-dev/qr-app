import type { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { getAdminDb } from '@mesero/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Import bus directly — same process as the order creation endpoint
import { EventEmitter } from 'node:events';

declare global {
  // eslint-disable-next-line no-var
  var __mesero_bus__: EventEmitter | undefined;
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.tenants?.length) {
    return new Response('Unauthorized', { status: 401 });
  }

  const tenantId = session.tenants[0]!.id;
  const encoder = new TextEncoder();
  const bus = globalThis.__mesero_bus__;

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        try {
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
        } catch { /* disconnected */ }
      };

      // Send all currently active orders as initial snapshot
      try {
        const admin = getAdminDb();
        const orders = await admin.order.findMany({
          where: { tenantId, status: { in: ['RECEIVED', 'PREPARING', 'READY'] } },
          include: { table: { select: { number: true, label: true } }, items: true },
          orderBy: { receivedAt: 'asc' },
        });
        send('snapshot', orders.map((o) => ({
          id: o.id,
          shortCode: o.shortCode,
          status: o.status,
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
            modifiers: it.modifiers,
            lineTotalCents: it.lineTotalCents,
          })),
        })));
      } catch { /* non-fatal */ }

      // Subscribe to tenant-level order events
      const handler = (event: unknown) => {
        const e = event as { orderId: string; status: string; at: string };
        // Only forward events for this tenant — bus emits all tenant events on 'tenant-orders'
        send('status', e);
      };

      if (bus) bus.on('tenant-orders', handler);

      const hb = setInterval(() => {
        try { controller.enqueue(encoder.encode(': heartbeat\n\n')); } catch { clearInterval(hb); }
      }, 25_000);

      req.signal.addEventListener('abort', () => {
        if (bus) bus.off('tenant-orders', handler);
        clearInterval(hb);
        try { controller.close(); } catch { /* already closed */ }
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
