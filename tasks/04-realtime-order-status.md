---
status: pending
phase: 1
estimated: 1 day
depends_on: [03]
---

# Task 04: Real-time order status (SSE + pub/sub)

## Goal
Replace the simulated `setTimeout` order-status timeline with real-time updates driven by the dashboard's status changes. When kitchen staff click "Preparando" in the dashboard, the diner's tracking screen reflects the change within 1 second.

## Why this matters
Live status is the single most-loved feature for diners and the single most-trust-building feature for restaurants. If a diner can see their food is "Preparando," they stop asking the waiter every 5 minutes — which is a real operational win for the restaurant.

## Acceptance criteria
- [ ] When the dashboard PATCHes `/api/orders/:id/status`, every connected diner SSE consumer for that order receives the update.
- [ ] The diner's `TrackingScreen` removes its `setTimeout` simulation and reflects only real events from `/api/orders/:id/stream`.
- [ ] If two diners are tracking the same order (e.g. two phones at one table), both update in sync.
- [ ] If the dashboard is offline, diners just see no updates — no app crashes.
- [ ] The pub/sub layer is abstracted behind `lib/realtime.ts` so we can swap to Pusher / Redis later without touching API routes.

## Files
- `apps/customer/lib/realtime.ts` — new: in-memory event bus (use `EventEmitter` for MVP)
- `apps/customer/app/api/orders/[id]/stream/route.ts` — replace stub
- `apps/customer/app/api/orders/[id]/status/route.ts` — new: PATCH handler
- `apps/customer/app/m/[restaurantSlug]/[tableNumber]/MeseroApp.tsx` — replace setTimeout simulation in `TrackingScreen`
- `packages/shared/src/schemas.ts` — already has `UpdateOrderStatusSchema`, just confirm it's exported

## Approach

### 1. The event bus
For MVP, a single Node.js EventEmitter shared across the process. This works because Next.js dev runs in one process and Vercel serverless does too (per region). When you hit scale, swap this for Redis pub/sub.

```ts
// apps/customer/lib/realtime.ts
import { EventEmitter } from 'node:events';

declare global {
  // eslint-disable-next-line no-var
  var __mesero_bus__: EventEmitter | undefined;
}

const bus =
  globalThis.__mesero_bus__ ??
  (globalThis.__mesero_bus__ = new EventEmitter().setMaxListeners(1000));

export interface OrderEvent {
  type: 'status' | 'item_update' | 'cancelled';
  orderId: string;
  status?: 'received' | 'preparing' | 'ready' | 'served' | 'cancelled';
  at: string; // ISO
}

export function publishOrderEvent(event: OrderEvent) {
  bus.emit(`order:${event.orderId}`, event);
  // Also publish a tenant-level channel for the dashboard to see new orders
  bus.emit(`tenant-orders`, event);
}

export function subscribeOrderEvents(orderId: string, handler: (e: OrderEvent) => void) {
  const channel = `order:${orderId}`;
  bus.on(channel, handler);
  return () => bus.off(channel, handler);
}
```

### 2. SSE endpoint — real implementation
```ts
// apps/customer/app/api/orders/[id]/stream/route.ts
import { subscribeOrderEvents } from '@/lib/realtime';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      };

      // Initial snapshot — fetch current order state and send it
      // (This requires a DB read; do it before subscribing)
      sendSnapshot(params.id).then(send.bind(null, 'snapshot')).catch(() => {});

      // Subscribe to events
      const unsubscribe = subscribeOrderEvents(params.id, (event) => {
        send(event.type, event);
      });

      // Heartbeat
      const hb = setInterval(() => {
        controller.enqueue(encoder.encode(': heartbeat\n\n'));
      }, 25_000);

      // Clean up when the client disconnects
      req.signal.addEventListener('abort', () => {
        unsubscribe();
        clearInterval(hb);
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}

async function sendSnapshot(orderId: string) {
  // Use getAdminDb or resolve tenant from order — for MVP, getAdminDb is fine
  // because the orderId is unguessable and users only see their own.
  // ... implementation
}
```

### 3. PATCH endpoint
This will be called by the dashboard in Task 06, but we need it now so we can test:

```ts
// apps/customer/app/api/orders/[id]/status/route.ts
import { NextResponse } from 'next/server';
import { UpdateOrderStatusSchema } from '@mesero/shared';
import { getDb, getAdminDb } from '@mesero/db';
import { publishOrderEvent } from '@/lib/realtime';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const body = await req.json().catch(() => null);
  const parsed = UpdateOrderStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid', issues: parsed.error.issues }, { status: 400 });
  }

  // Look up the order's tenant first (admin)
  const admin = getAdminDb();
  const meta = await admin.order.findUnique({
    where: { id: params.id },
    select: { tenantId: true, status: true },
  });
  if (!meta) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // PHASE 5 TODO: enforce role-based auth here — only KITCHEN/MANAGER/OWNER can update.
  // For Task 04 we just allow it; Task 05 adds NextAuth and wires the check.

  const db = getDb(meta.tenantId);
  const now = new Date();
  const status = parsed.data.status; // 'received' | 'preparing' | ...

  await db.order.update({
    where: { id: params.id },
    data: {
      status: status.toUpperCase() as any,
      ...(status === 'preparing' && { preparingAt: now }),
      ...(status === 'ready' && { readyAt: now }),
      ...(status === 'served' && { servedAt: now }),
      ...(status === 'cancelled' && { cancelledAt: now }),
      // Append to statusHistory
      statusHistory: {
        push: { from: meta.status, to: status.toUpperCase(), at: now.toISOString() },
      } as any,
    },
  });

  publishOrderEvent({
    type: 'status',
    orderId: params.id,
    status,
    at: now.toISOString(),
  });

  return NextResponse.json({ ok: true });
}
```

(Note: `statusHistory` is a JSON array. Prisma's `push` operator on JSON requires the JSON-array helper — alternative is to read the current array, append, write back. Use whichever is cleaner.)

### 4. Replace the simulation in TrackingScreen
In `MeseroApp.tsx`, the `useEffect` with `setTimeout`s — delete it. Replace with:

```ts
useEffect(() => {
  if (!order) return;
  const es = new EventSource(`/api/orders/${order.id}/stream`);
  es.addEventListener('status', (ev) => {
    const data = JSON.parse((ev as MessageEvent).data);
    setOrderStatus(data.status);
  });
  es.addEventListener('snapshot', (ev) => {
    const data = JSON.parse((ev as MessageEvent).data);
    setOrderStatus(data.status);
  });
  return () => es.close();
}, [order?.id]);
```

## Gotchas
- **Process boundaries.** In Vercel serverless, each invocation is a separate process. The in-memory EventEmitter only works if both producer and consumer hit the same instance. For the pilot (one restaurant, low concurrency), this is fine. For Phase 2+, swap to Redis (Upstash has a free tier).
- **Heartbeats are required.** Without them, Cloudflare / Vercel will close idle connections after ~30s and the diner sees a frozen screen.
- **`req.signal.abort` cleanup.** Without this, you'll leak listeners on every disconnect. Test by opening 100 SSE connections and verifying memory doesn't grow.
- **Avoid sending PII over SSE.** The event payload should be `{orderId, status, at}` only — not customer name/phone.

## Manual verification
1. Open `/m/sabor-criollo/7` in one window, place an order, land on tracking. Status should be "Recibida."
2. In a second window, open Prisma Studio or run a `curl`:
   ```bash
   curl -X PATCH http://localhost:3000/api/orders/<order-id>/status \
     -H 'Content-Type: application/json' \
     -d '{"status":"preparing"}'
   ```
3. Within 1 second, the tracking screen should advance to "Preparando."
4. Open a second tracking window for the same order — it should also be on "Preparando."
5. Send `"ready"`, then `"served"` — both windows update.
6. Restart `pnpm dev` (clears the EventEmitter) — connected clients should reconnect on their own; new updates work.

## What's next
[Task 05: NextAuth setup + dashboard auth](./05-nextauth-setup.md)

---

## Completion notes
*(fill in when status: done)*
