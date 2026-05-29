'use client';

import { useState, useEffect } from 'react';
import type { ActiveOrder } from '@/lib/repositories/orders';

const NEXT_STATUS: Record<string, string> = {
  RECEIVED: 'preparing',
  PREPARING: 'ready',
  READY: 'served',
};
const NEXT_LABEL: Record<string, string> = {
  RECEIVED: 'Empezar',
  PREPARING: 'Lista ✓',
  READY: 'Servida 🍽',
};
const PAYMENT_LABELS: Record<string, string> = {
  CASH: 'Efectivo',
  CARD: 'Tarjeta',
  TRANSFER: 'Transferencia',
  HOUSE: 'Casa',
};

function useElapsed(from: string) {
  const [label, setLabel] = useState('');
  useEffect(() => {
    const tick = () => {
      const secs = Math.floor((Date.now() - new Date(from).getTime()) / 1000);
      if (secs < 60) setLabel(`${secs}s`);
      else setLabel(`${Math.floor(secs / 60)}m ${secs % 60}s`);
    };
    tick();
    const id = setInterval(tick, 5_000);
    return () => clearInterval(id);
  }, [from]);
  return label;
}

function fmt(cents: number) {
  return new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP', maximumFractionDigits: 0 }).format(cents / 100);
}

export function OrderCard({
  order,
  onStatusChange,
}: {
  order: ActiveOrder;
  onStatusChange: (id: string, status: string) => void;
}) {
  const elapsed = useElapsed(order.receivedAt.toString());
  const [advancing, setAdvancing] = useState(false);

  const advance = async () => {
    const next = NEXT_STATUS[order.status];
    if (!next || advancing) return;
    setAdvancing(true);
    try {
      await fetch(`/api/orders/${order.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      });
      // SSE will update state, but optimistically mark it moving
      onStatusChange(order.id, next.toUpperCase());
    } finally {
      setAdvancing(false);
    }
  };

  const isUrgent = (Date.now() - new Date(order.receivedAt).getTime()) > 10 * 60 * 1000;

  return (
    <div className={`bg-white rounded-2xl border p-4 flex flex-col gap-3 shadow-sm ${isUrgent ? 'border-red-300' : 'border-line'}`}>
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-semibold text-muted">#{order.shortCode}</span>
          {order.table && (
            <div className="font-bold text-base leading-tight">
              Mesa {order.table.label ?? order.table.number}
            </div>
          )}
          {order.customerName && (
            <div className="text-xs text-muted truncate max-w-[120px]">{order.customerName}</div>
          )}
        </div>
        <div className={`text-xs font-mono tabular-nums ${isUrgent ? 'text-red-500 font-semibold' : 'text-muted'}`}>
          {elapsed}
        </div>
      </div>

      {/* Items */}
      <div className="flex flex-col gap-1.5">
        {order.items.map((item) => (
          <div key={item.id} className="text-sm">
            <span className="font-semibold">{item.qty}×</span> {item.nameSnapshot}
            {Array.isArray(item.modifiers) && (item.modifiers as Array<{ nameEs: string }>).length > 0 && (
              <div className="text-xs text-muted ml-4">
                {(item.modifiers as Array<{ nameEs: string }>).map((m) => m.nameEs).join(' · ')}
              </div>
            )}
            {item.notes && (
              <div className="text-xs text-amber-600 ml-4">📝 {item.notes}</div>
            )}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-1 border-t border-line">
        <div className="flex flex-col">
          <span className="font-bold text-sm">{fmt(order.totalCents)}</span>
          <span className="text-xs text-muted">{PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}</span>
        </div>
        {NEXT_STATUS[order.status] && (
          <button
            onClick={advance}
            disabled={advancing}
            className="px-3 py-1.5 rounded-xl bg-accent text-white text-sm font-semibold disabled:opacity-50 hover:bg-accent-ink transition-colors"
          >
            {advancing ? '...' : NEXT_LABEL[order.status]}
          </button>
        )}
      </div>
    </div>
  );
}
