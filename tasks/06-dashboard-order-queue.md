---
status: pending
phase: 1
estimated: 2 days
depends_on: [04, 05]
---

# Task 06: Dashboard layout + live order queue

## Goal
Build the operational heart of the dashboard: a live order queue where staff see incoming orders in real time and update status with one click. Includes the dashboard's outer layout (sidebar + top bar) which subsequent tasks will reuse.

## Why this matters
This is what restaurant staff actually use during a shift. Every other dashboard page is decoration around this one. If this page works well, the pilot can succeed; if it's clunky, the pilot fails regardless of how good the diner side is.

## Acceptance criteria
- [ ] `/dashboard` redirects to `/dashboard/orders` for staff with operational roles.
- [ ] `/dashboard/orders` shows three columns: "Recibidas," "En cocina," "Listas." (Served orders fade out after 30s.)
- [ ] When a diner places an order, it appears in "Recibidas" within 1 second without a page reload.
- [ ] Each card shows: short code, table number, dish list (with modifiers), customer name (if any), elapsed time, total.
- [ ] Click a card → opens a side panel with full detail (notes, NCF, payment status).
- [ ] Each card has prominent buttons: ▶️ "Empezar" → ✅ "Lista" → 🍽 "Servida." Clicking advances status; the card moves to the next column.
- [ ] An audio chime plays when a new order arrives (toggleable in settings).
- [ ] If two staff members on different devices update the same order, the loser sees the result (no error).
- [ ] Page works on a tablet (1024px+) — orders visible without scrolling for typical 5–15 active orders.

## Files
- `apps/dashboard/app/(dashboard)/layout.tsx` — full layout with sidebar + topbar
- `apps/dashboard/components/Sidebar.tsx` — new
- `apps/dashboard/components/Topbar.tsx` — new (with tenant switcher)
- `apps/dashboard/app/(dashboard)/orders/page.tsx` — server component, initial data
- `apps/dashboard/app/(dashboard)/orders/OrderQueue.tsx` — client component, live queue
- `apps/dashboard/app/(dashboard)/orders/OrderCard.tsx` — new
- `apps/dashboard/app/(dashboard)/orders/OrderDetailPanel.tsx` — side panel
- `apps/dashboard/app/api/orders/route.ts` — GET: list active orders for tenant
- `apps/dashboard/lib/realtime-client.ts` — useOrderStream hook
- `apps/dashboard/lib/repositories/orders.ts` — Prisma queries for the dashboard

## Approach

### 1. Initial server-side data load
```ts
// apps/dashboard/app/(dashboard)/orders/page.tsx
import { getActiveTenant } from '@/lib/tenant';
import { listActiveOrders } from '@/lib/repositories/orders';
import { OrderQueue } from './OrderQueue';

export default async function OrdersPage() {
  const tenant = await getActiveTenant();
  if (!tenant) return null;
  const initialOrders = await listActiveOrders(tenant.tenantId);
  return <OrderQueue tenantId={tenant.tenantId} initialOrders={initialOrders} />;
}
```

```ts
// apps/dashboard/lib/repositories/orders.ts
import { getDb } from '@mesero/db';

export async function listActiveOrders(tenantId: string) {
  const db = getDb(tenantId);
  return db.order.findMany({
    where: {
      status: { in: ['RECEIVED', 'PREPARING', 'READY'] },
    },
    include: {
      items: { include: { menuItem: { select: { emoji: true } } } },
      table: { select: { number: true, label: true } },
    },
    orderBy: { receivedAt: 'asc' },
  });
}
```

### 2. The live queue (client component)
```tsx
// apps/dashboard/app/(dashboard)/orders/OrderQueue.tsx
'use client';
import { useEffect, useState } from 'react';
import { OrderCard } from './OrderCard';

export function OrderQueue({ tenantId, initialOrders }: { tenantId: string; initialOrders: Order[] }) {
  const [orders, setOrders] = useState(initialOrders);

  useEffect(() => {
    const es = new EventSource(`/api/orders/stream?tenantId=${tenantId}`);
    es.addEventListener('new_order', (ev) => {
      const order = JSON.parse((ev as MessageEvent).data);
      setOrders((cur) => [...cur, order]);
      playChime();
    });
    es.addEventListener('status', (ev) => {
      const { orderId, status } = JSON.parse((ev as MessageEvent).data);
      setOrders((cur) => cur.map((o) => o.id === orderId ? { ...o, status: status.toUpperCase() } : o));
    });
    return () => es.close();
  }, [tenantId]);

  const buckets = {
    RECEIVED: orders.filter((o) => o.status === 'RECEIVED'),
    PREPARING: orders.filter((o) => o.status === 'PREPARING'),
    READY: orders.filter((o) => o.status === 'READY'),
  };

  return (
    <div className="grid grid-cols-3 gap-4 p-6">
      <Column title="Recibidas" orders={buckets.RECEIVED} />
      <Column title="En cocina" orders={buckets.PREPARING} />
      <Column title="Listas" orders={buckets.READY} />
    </div>
  );
}
```

### 3. The order card with status buttons
```tsx
// apps/dashboard/app/(dashboard)/orders/OrderCard.tsx
'use client';
import { formatDOP } from '@mesero/shared';

export function OrderCard({ order }: { order: Order }) {
  const advance = async () => {
    const next = nextStatus(order.status);
    if (!next) return;
    await fetch(`/api/orders/${order.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next }),
    });
    // Don't update local state — the SSE event will do it
  };

  return (
    <div className="p-4 rounded-xl bg-white border shadow-sm">
      <div className="flex justify-between items-start">
        <div>
          <div className="text-xs text-muted">Pedido #{order.shortCode}</div>
          <div className="font-semibold">Mesa {order.table.number}</div>
        </div>
        <div className="text-xs">{elapsed(order.receivedAt)}</div>
      </div>
      <div className="mt-2 space-y-1">
        {order.items.map((it) => (
          <div key={it.id} className="text-sm">
            <span className="num">{it.qty}×</span> {it.nameSnapshot}
            {it.modifiers.length > 0 && (
              <div className="text-xs text-muted ml-5">{it.modifiers.map((m) => m.nameEs).join(' · ')}</div>
            )}
            {it.notes && <div className="text-xs text-warn ml-5">📝 {it.notes}</div>}
          </div>
        ))}
      </div>
      <div className="mt-3 flex justify-between items-center">
        <div className="font-bold num">{formatDOP(order.totalCents)}</div>
        <button onClick={advance} className="btn btn-primary btn-sm">
          {nextLabel(order.status)}
        </button>
      </div>
    </div>
  );
}
```

### 4. Tenant-level SSE for new orders
The customer-app endpoint `/api/orders/[id]/stream` is per-order. The dashboard needs a tenant-wide stream. Add it on the dashboard side:

```ts
// apps/dashboard/app/api/orders/stream/route.ts
import { subscribeTenantOrderEvents } from '@/lib/realtime';

export async function GET(req: Request) {
  // ... auth check via getActiveTenant ...
  // Subscribe to bus.on(`tenant:${tenantId}:orders`)
  // Stream events
}
```

But wait — the EventEmitter from Task 04 lives in the **customer app's** process. The dashboard runs on a different port (3001). They need to share the bus.

**For MVP solutions:**
- Option A: Both apps in the same Node process via a single Next.js app with route groups (`/m/...` for diners, `/dashboard/...` for staff). Combine the two apps into one for the pilot.
- Option B: Run a tiny shared service (Redis pub/sub) — adds a dependency.
- Option C: Add a webhook from one to the other.

**Recommended:** Option A — merge the two apps. The deployment story is simpler too. Move dashboard routes into the customer app under a `(dashboard)` group with NextAuth-protecting middleware. Keep the file structure clean.

This is a meaningful refactor. Document the decision and either:
- Do it as part of this task (add ~0.5 day), OR
- Add Redis pub/sub now (Upstash free tier, ~30 min setup)

### 5. Audio chime
Use a small hosted MP3 or generate a beep with the Web Audio API. Toggleable via localStorage.

### 6. Sidebar + Topbar
Standard SaaS dashboard layout. Sidebar links: Pedidos, Menú, Mesas, Análisis, Configuración. Topbar: tenant switcher (if user belongs to multiple), user avatar, sign out.

## Gotchas
- The cross-process EventEmitter problem (see step 4) — decide and document.
- Don't use optimistic updates in `OrderCard.advance()` — let the SSE event update state. Otherwise dual-actor scenarios get weird.
- Audio autoplay: browsers block it until user interaction. Show a "Sound: off" prompt on first load until they enable.
- Time elapsed display will need a `useEffect` with a 5s interval to re-render.
- The `served` status — when does an order disappear from the queue? Suggested: keep visible 30s with a "served" badge, then auto-remove.

## Manual verification
1. Two browser windows: one on `/m/sabor-criollo/7` (customer), one on `/dashboard/orders` (staff, logged in).
2. Place an order from customer. Card appears in "Recibidas" with chime within 1 second.
3. Click "Empezar" on the card. It moves to "En cocina." Customer's tracking screen shows "Preparando."
4. Click "Lista." Customer sees "Lista." Card moves.
5. Click "Servida." Customer sees "Servida" with review button. Card fades from queue.
6. Place 5 orders quickly. All appear in correct order.
7. Open `/dashboard/orders` from a third device — sees the same queue, same updates.

## What's next
Pick the highest-priority of the parallel tasks: [Task 07: Menu management](./07-menu-management.md), [Task 08: Tables + QR generation](./08-tables-and-qr.md), or [Task 09: Sales overview](./09-sales-overview.md).

---

## Completion notes
*(fill in when status: done)*
