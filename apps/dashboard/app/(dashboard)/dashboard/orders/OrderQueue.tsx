'use client';

import { useState, useEffect, useRef } from 'react';
import { OrderCard } from './OrderCard';
import type { ActiveOrder } from '@/lib/repositories/orders';

const CUSTOMER_APP_URL = process.env.NEXT_PUBLIC_CUSTOMER_APP_URL ?? 'http://localhost:3000';

const COLUMNS = [
  { status: 'RECEIVED', label: 'Recibidas', color: 'bg-blue-50 border-blue-200' },
  { status: 'PREPARING', label: 'En cocina', color: 'bg-amber-50 border-amber-200' },
  { status: 'READY', label: 'Listas ✓', color: 'bg-green-50 border-green-200' },
];

function playChime() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(1100, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.4);
  } catch {
    // audio not available
  }
}

export function OrderQueue({
  tenantId,
  initialOrders,
}: {
  tenantId: string;
  initialOrders: ActiveOrder[];
}) {
  const [orders, setOrders] = useState<ActiveOrder[]>(initialOrders);
  const [soundOn, setSoundOn] = useState(true);
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  // Merge an incoming order-like object into state
  const upsertOrder = (incoming: Partial<ActiveOrder> & { id: string }) => {
    setOrders((cur) => {
      const idx = cur.findIndex((o) => o.id === incoming.id);
      if (idx === -1) return [...cur, incoming as ActiveOrder];
      return cur.map((o) => (o.id === incoming.id ? { ...o, ...incoming } : o));
    });
  };

  const removeOrder = (id: string) => {
    setOrders((cur) => cur.filter((o) => o.id !== id));
  };

  // Local status change (optimistic, overwritten by SSE)
  const handleStatusChange = (id: string, status: string) => {
    if (status === 'SERVED' || status === 'CANCELLED') {
      // Keep visible briefly then remove
      setTimeout(() => removeOrder(id), 8_000);
      upsertOrder({ id, status: status as ActiveOrder['status'] });
    } else {
      upsertOrder({ id, status: status as ActiveOrder['status'] });
    }
  };

  useEffect(() => {
    const es = new EventSource(`${CUSTOMER_APP_URL}/api/orders/stream?tenantId=${tenantId}`);

    es.addEventListener('new_order', (ev) => {
      const { order } = JSON.parse((ev as MessageEvent).data);
      upsertOrder({
        ...order,
        receivedAt: new Date(order.receivedAt),
        status: 'RECEIVED',
        table: order.tableNumber
          ? { number: order.tableNumber, label: order.tableLabel }
          : null,
      });
      if (soundRef.current) playChime();
    });

    es.addEventListener('status', (ev) => {
      const { orderId, status } = JSON.parse((ev as MessageEvent).data);
      const upper = (status as string).toUpperCase();
      if (upper === 'SERVED' || upper === 'CANCELLED') {
        setTimeout(() => removeOrder(orderId), 8_000);
      }
      upsertOrder({ id: orderId, status: upper as ActiveOrder['status'] });
    });

    es.addEventListener('cancelled', (ev) => {
      const { orderId } = JSON.parse((ev as MessageEvent).data);
      setTimeout(() => removeOrder(orderId), 8_000);
      upsertOrder({ id: orderId, status: 'CANCELLED' as ActiveOrder['status'] });
    });

    return () => es.close();
  }, [tenantId]);

  const buckets = COLUMNS.map((col) => ({
    ...col,
    orders: orders.filter((o) => o.status === col.status),
  }));

  const total = orders.filter((o) => ['RECEIVED', 'PREPARING', 'READY'].includes(o.status)).length;

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-line bg-white">
        <div>
          <h1 className="text-lg font-bold tracking-tight">Pedidos</h1>
          <p className="text-xs text-muted">{total} pedido{total !== 1 ? 's' : ''} activo{total !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => setSoundOn((v) => !v)}
          className="flex items-center gap-1.5 text-xs text-muted px-3 py-1.5 rounded-lg border border-line hover:bg-bg-2 transition-colors"
        >
          {soundOn ? '🔔 Sonido: sí' : '🔕 Sonido: no'}
        </button>
      </div>

      {/* Columns */}
      <div className="flex-1 grid grid-cols-3 gap-4 p-6 overflow-auto">
        {buckets.map((col) => (
          <div key={col.status} className={`rounded-2xl border p-4 flex flex-col gap-3 ${col.color}`}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">{col.label}</span>
              <span className="text-xs bg-white border border-line rounded-full px-2 py-0.5 font-mono">
                {col.orders.length}
              </span>
            </div>
            {col.orders.length === 0 ? (
              <div className="text-xs text-muted text-center py-8">Sin pedidos</div>
            ) : (
              col.orders.map((order) => (
                <OrderCard key={order.id} order={order} onStatusChange={handleStatusChange} />
              ))
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
