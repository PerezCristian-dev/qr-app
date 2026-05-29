'use client';

import { useEffect, useState } from 'react';
import type { DashboardOrder } from '@/lib/dashboard/orders';
import { formatDOP } from '@mesero/shared';

const NEXT_STATUS: Record<string, { status: string; label: string }> = {
  RECEIVED: { status: 'preparing', label: 'Empezar' },
  PREPARING: { status: 'ready', label: 'Lista' },
  READY: { status: 'served', label: 'Servida' },
};

const PAYMENT_METHODS = [
  { value: 'EFECTIVO', label: 'Efectivo' },
  { value: 'TARJETA', label: 'Tarjeta' },
  { value: 'TRANSFERENCIA', label: 'Transferencia' },
] as const;

function elapsed(from: Date): string {
  const secs = Math.floor((Date.now() - from.getTime()) / 1000);
  if (secs < 60) return `${secs}s`;
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

export function OrderCard({ order }: { order: DashboardOrder }) {
  const [, tick] = useState(0);
  const [showPayModal, setShowPayModal] = useState(false);
  const [paying, setPaying] = useState(false);
  const [isPaid, setIsPaid] = useState(false);

  useEffect(() => {
    const iv = setInterval(() => tick((n) => n + 1), 15_000);
    return () => clearInterval(iv);
  }, []);

  const next = NEXT_STATUS[order.status];

  const advance = async () => {
    if (!next) return;
    await fetch(`/api/orders/${order.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next.status }),
    });
    // SSE will update state — no optimistic update needed
  };

  const markAsPaid = async (paymentMethod: string) => {
    setPaying(true);
    try {
      const res = await fetch(`/api/dashboard/orders/${order.id}/pay`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentMethod }),
      });
      if (res.ok) {
        setIsPaid(true);
        setShowPayModal(false);
      }
    } finally {
      setPaying(false);
    }
  };

  const elapsedTime = elapsed(order.receivedAt instanceof Date ? order.receivedAt : new Date(order.receivedAt));
  const isLate = (Date.now() - new Date(order.receivedAt).getTime()) > 10 * 60 * 1000;

  return (
    <div className="bg-white rounded-xl border border-line shadow-sm p-4">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <div className="text-xs text-muted font-medium">#{order.shortCode}</div>
          <div className="font-bold text-base">
            {order.tableNumber ? `Mesa ${order.tableLabel ?? order.tableNumber}` : 'Sin mesa'}
          </div>
          {order.customerName && (
            <div className="text-xs text-muted mt-0.5">{order.customerName}</div>
          )}
        </div>
        <div className="flex items-center gap-2">
          {isPaid && (
            <span className="text-[10px] font-bold px-2 py-1 bg-green-100 text-green-700 rounded-full">
              PAGADO
            </span>
          )}
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${isLate ? 'bg-danger/10 text-danger' : 'bg-bg-2 text-muted'}`}>
            {elapsedTime}
          </span>
        </div>
      </div>

      <div className="space-y-1.5 mb-3">
        {order.items.map((it) => (
          <div key={it.id} className="text-sm">
            <span className="font-semibold text-ink">{it.qty}x</span>{' '}
            <span>{it.nameSnapshot}</span>
            {it.modifiers.length > 0 && (
              <div className="text-xs text-muted ml-4 mt-0.5">
                {it.modifiers.map((m) => m.nameEs).join(' + ')}
              </div>
            )}
            {it.notes && (
              <div className="text-xs text-warn bg-warn-soft px-2 py-0.5 rounded mt-0.5 ml-4">
                {it.notes}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-line">
        <span className="font-bold text-sm">{formatDOP(order.totalCents)}</span>
        {next && (
          <button
            onClick={advance}
            className="px-3 py-1.5 rounded-lg bg-ink text-white text-xs font-semibold hover:bg-ink-2 transition-colors"
          >
            {next.label}
          </button>
        )}
      </div>

      {/* "Marcar como Pagado" for READY orders */}
      {order.status === 'READY' && !isPaid && (
        <div className="mt-3 relative">
          {!showPayModal ? (
            <button
              onClick={() => setShowPayModal(true)}
              className="w-full py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
            >
              Marcar como Pagado
            </button>
          ) : (
            <div className="border border-line rounded-lg p-3 bg-gray-50 space-y-2">
              <div className="text-xs font-semibold text-muted mb-2">Metodo de pago:</div>
              {PAYMENT_METHODS.map((pm) => (
                <button
                  key={pm.value}
                  onClick={() => markAsPaid(pm.value)}
                  disabled={paying}
                  className="w-full py-2 rounded-lg border border-line bg-white text-sm font-medium text-ink hover:bg-indigo-50 hover:border-indigo-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {paying ? 'Procesando...' : pm.label}
                </button>
              ))}
              <button
                onClick={() => setShowPayModal(false)}
                disabled={paying}
                className="w-full py-1.5 text-xs text-muted hover:text-ink transition-colors"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
