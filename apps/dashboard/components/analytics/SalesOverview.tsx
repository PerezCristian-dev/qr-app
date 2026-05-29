'use client';

import { useState, useEffect, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { DailyOverview } from '@/lib/repositories/analytics';

function fmt(cents: number) {
  return new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP', maximumFractionDigits: 0 }).format(
    cents / 100,
  );
}

type Range = 'today' | 'yesterday' | '7days' | 'month';

const RANGE_LABELS: Record<Range, string> = {
  today: 'Hoy',
  yesterday: 'Ayer',
  '7days': 'Últimos 7 días',
  month: 'Este mes',
};

const STATUS_LABELS: Record<string, string> = {
  RECEIVED: 'Recibidos',
  PREPARING: 'En cocina',
  READY: 'Listos',
  SERVED: 'Servidos',
  CANCELLED: 'Cancelados',
};

const HOUR_LABELS = ['12a','1a','2a','3a','4a','5a','6a','7a','8a','9a','10a','11a','12p','1p','2p','3p','4p','5p','6p','7p','8p','9p','10p','11p'];

export function SalesOverview() {
  const [range, setRange] = useState<Range>('today');
  const [data, setData] = useState<DailyOverview | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (r: Range) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/dashboard/analytics?range=${r}`);
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(range); }, [range, load]);

  // Build full 24-hour array for the chart
  const hourData = Array.from({ length: 24 }, (_, h) => ({
    hour: HOUR_LABELS[h],
    count: data?.byHour.find((b) => b.hour === h)?.count ?? 0,
  }));

  const activeOrders = data?.byStatus
    .filter((s) => s.status !== 'CANCELLED' && s.status !== 'SERVED')
    .reduce((a, s) => a + s.count, 0) ?? 0;

  return (
    <div className="p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold tracking-tight">Panel de control</h1>
        <div className="flex gap-1 bg-bg-2 rounded-xl p-1">
          {(Object.keys(RANGE_LABELS) as Range[]).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                range === r ? 'bg-white shadow-sm text-ink' : 'text-muted hover:text-ink'
              }`}
            >
              {RANGE_LABELS[r]}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64 text-muted text-sm">Cargando...</div>
      ) : !data ? (
        <div className="flex items-center justify-center h-64 text-muted text-sm">Sin datos</div>
      ) : (
        <>
          {/* Metric cards */}
          <div className="grid grid-cols-3 gap-4">
            <MetricCard label="Ingresos totales" value={fmt(data.totalCents)} sub={`${data.orderCount} pedidos`} accent />
            <MetricCard label="Ticket promedio" value={fmt(data.avgTicketCents)} sub={`ITBIS: ${fmt(data.itbisCents)}`} />
            <MetricCard label="Pedidos activos" value={String(activeOrders)} sub={`Propinas: ${fmt(data.tipCents)}`} />
          </div>

          {/* Breakdown row */}
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-1 bg-white rounded-2xl border border-line p-4 flex flex-col gap-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted">Desglose</div>
              <BreakdownRow label="Subtotal" value={fmt(data.subtotalCents)} />
              <BreakdownRow label="ITBIS (18%)" value={fmt(data.itbisCents)} />
              <BreakdownRow label="Servicio (10%)" value={fmt(data.serviceCents)} />
              <BreakdownRow label="Propinas" value={fmt(data.tipCents)} />
              <div className="border-t border-line pt-2 mt-1 flex justify-between font-semibold text-sm">
                <span>Total</span><span>{fmt(data.totalCents)}</span>
              </div>
            </div>

            {/* Pipeline */}
            <div className="col-span-1 bg-white rounded-2xl border border-line p-4 flex flex-col gap-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted">Pipeline</div>
              {data.byStatus.length === 0 ? (
                <p className="text-sm text-muted">Sin pedidos</p>
              ) : (
                data.byStatus.map((s) => (
                  <div key={s.status} className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-2">
                      <StatusDot status={s.status} />
                      <span>{STATUS_LABELS[s.status] ?? s.status}</span>
                    </div>
                    <span className="font-semibold">{s.count}</span>
                  </div>
                ))
              )}
            </div>

            {/* Top items */}
            <div className="col-span-1 bg-white rounded-2xl border border-line p-4 flex flex-col gap-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted">Top 5 platos</div>
              {data.topItems.length === 0 ? (
                <p className="text-sm text-muted">Sin datos</p>
              ) : (
                data.topItems.map((item, i) => (
                  <div key={item.id} className="flex items-center gap-3 text-sm">
                    <span className="text-muted w-4 shrink-0">{i + 1}</span>
                    <span className="flex-1 truncate">{item.nameEs}</span>
                    <span className="text-muted shrink-0">{item.qty}×</span>
                    <span className="font-semibold shrink-0">{fmt(item.revenueCents)}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Peak hours chart */}
          <div className="bg-white rounded-2xl border border-line p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted mb-4">Pedidos por hora</div>
            <ResponsiveContainer width="100%" height={140}>
              <BarChart data={hourData} barSize={14}>
                <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} interval={1} />
                <YAxis hide allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: '#F5F5F7' }}
                  content={({ active, payload }) =>
                    active && payload?.length ? (
                      <div className="bg-ink text-white text-xs px-2 py-1 rounded-lg">
                        {payload[0]?.payload.hour}: {payload[0]?.value} pedidos
                      </div>
                    ) : null
                  }
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {hourData.map((entry, i) => (
                    <Cell key={i} fill={entry.count > 0 ? '#0F8C4A' : '#ECECEE'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}

function MetricCard({ label, value, sub, accent }: { label: string; value: string; sub: string; accent?: boolean }) {
  return (
    <div className={`rounded-2xl border p-5 flex flex-col gap-1 ${accent ? 'bg-accent border-accent text-white' : 'bg-white border-line'}`}>
      <div className={`text-xs font-semibold uppercase tracking-wider ${accent ? 'text-white/70' : 'text-muted'}`}>{label}</div>
      <div className={`text-2xl font-bold tracking-tight ${accent ? 'text-white' : 'text-ink'}`}>{value}</div>
      <div className={`text-xs ${accent ? 'text-white/70' : 'text-muted'}`}>{sub}</div>
    </div>
  );
}

function BreakdownRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted">{label}</span>
      <span>{value}</span>
    </div>
  );
}

function StatusDot({ status }: { status: string }) {
  const colors: Record<string, string> = {
    RECEIVED: 'bg-blue-400',
    PREPARING: 'bg-amber-400',
    READY: 'bg-accent',
    SERVED: 'bg-muted-2',
    CANCELLED: 'bg-red-400',
  };
  return <span className={`w-2 h-2 rounded-full ${colors[status] ?? 'bg-muted'}`} />;
}
