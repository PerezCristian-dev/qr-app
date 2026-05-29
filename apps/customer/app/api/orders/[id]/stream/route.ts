import type { NextRequest } from 'next/server';
import { getAdminDb } from '@mesero/db';
import { subscribeOrderEvents } from '@/lib/realtime';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        try {
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
        } catch {
          // client disconnected
        }
      };

      // Send initial snapshot from DB
      try {
        const admin = getAdminDb();
        const order = await admin.order.findUnique({
          where: { id: params.id },
          select: { id: true, status: true, shortCode: true },
        });
        if (order) {
          send('snapshot', {
            orderId: order.id,
            status: order.status.toLowerCase(),
            shortCode: order.shortCode,
          });
        }
      } catch {
        // non-fatal — client will wait for next event
      }

      // Subscribe to live events
      const unsubscribe = subscribeOrderEvents(params.id, (event) => {
        send(event.type, event);
      });

      // Heartbeat every 25s to keep proxies from closing the connection
      const hb = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(': heartbeat\n\n'));
        } catch {
          clearInterval(hb);
        }
      }, 25_000);

      // Cleanup on disconnect
      req.signal.addEventListener('abort', () => {
        unsubscribe();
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
