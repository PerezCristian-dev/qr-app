'use client';

import { useEffect, useRef, useState } from 'react';
import type { DashboardOrder } from '@/lib/dashboard/orders';
import { OrderCard } from './OrderCard';
import type { NewOrderEvent, OrderStatusEvent } from '@/lib/realtime';

interface Props {
  tenantId: string;
  initialOrders: DashboardOrder[];
}

export function OrderQueue({ tenantId, initialOrders }: Props) {
  const [orders, setOrders] = useState<DashboardOrder[]>(initialOrders);
  const chimeRef = useRef<boolean>(false);

  useEffect(() => {
    const es = new EventSource('/api/dashboard/stream');

    es.addEventListener('snapshot', (ev) => {
      const data = JSON.parse((ev as MessageEvent).data) as DashboardOrder[];
      setOrders(data);
    });

    es.addEventListener('new_order', (ev) => {
      const e = JSON.parse((ev as MessageEvent).data) as NewOrderEvent;
      if (e.tenantId !== tenantId) return;
      setOrders((cur) => {
        if (cur.find((o) => o.id === e.order.id)) return cur;
        return [...cur, { ...e.order, receivedAt: new Date(e.order.receivedAt), preparingAt: null, readyAt: null, status: 'RECEIVED' as const }];
      });
      // Audio chime
      if (chimeRef.current) playChime();
    });

    es.addEventListener('status', (ev) => {
      const e = JSON.parse((ev as MessageEvent).data) as OrderStatusEvent;
      if (e.tenantId !== tenantId) return;
      setOrders((cur) =>
        cur
          .map((o) =>
            o.id === e.orderId
              ? {
                  ...o,
                  status: e.status.toUpperCase() as DashboardOrder['status'],
                  ...(e.status === 'preparing' && { preparingAt: new Date(e.at) }),
                  ...(e.status === 'ready' && { readyAt: new Date(e.at) }),
                }
              : o,
          )
          .filter((o) => o.status !== 'SERVED' && o.status !== 'CANCELLED'),
      );
    });

    return () => es.close();
  }, [tenantId]);

  const received = orders.filter((o) => o.status === 'RECEIVED');
  const preparing = orders.filter((o) => o.status === 'PREPARING');
  const ready = orders.filter((o) => o.status === 'READY');

  return (
    <div className="flex-1 overflow-hidden flex gap-0">
      <Column title="Recibidas" count={received.length} color="bg-warn-soft border-warn/20">
        {received.map((o) => <OrderCard key={o.id} order={o} />)}
      </Column>
      <Column title="En cocina" count={preparing.length} color="bg-accent-soft border-accent/20">
        {preparing.map((o) => <OrderCard key={o.id} order={o} />)}
      </Column>
      <Column title="Listas" count={ready.length} color="bg-blue-50 border-blue-200">
        {ready.map((o) => <OrderCard key={o.id} order={o} />)}
      </Column>
    </div>
  );
}

function Column({ title, count, color, children }: { title: string; count: number; color: string; children: React.ReactNode }) {
  return (
    <div className={`flex-1 border-r border-line last:border-r-0 flex flex-col`}>
      <div className={`px-4 py-3 border-b ${color} flex items-center gap-2`}>
        <span className="font-semibold text-sm">{title}</span>
        {count > 0 && (
          <span className="w-5 h-5 rounded-full bg-ink text-white text-[11px] font-bold flex items-center justify-center">{count}</span>
        )}
      </div>
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
        {children}
        {count === 0 && (
          <div className="text-center text-muted text-sm py-12">Sin pedidos</div>
        )}
      </div>
    </div>
  );
}

function playChime() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch { /* browser may block */ }
}
