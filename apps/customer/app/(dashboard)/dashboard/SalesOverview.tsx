'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
  type ChartData,
  type ChartOptions,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import type { DailyOverview } from '@/lib/dashboard/analytics';

ChartJS.register(
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, ArcElement, Tooltip, Legend, Filler,
);

type Range = 'today' | 'yesterday' | 'week' | 'month';

const RANGE_LABELS: Record<Range, string> = {
  today: 'Hoy',
  yesterday: 'Ayer',
  week: '7 días',
  month: 'Este mes',
};

function fmt(cents: number): string {
  return new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

function fmtFull(cents: number): string {
  return new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP',
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

const STATUS_LABELS: Record<string, string> = {
  RECEIVED: 'Recibidos',
  PREPARING: 'En cocina',
  READY: 'Listos',
  SERVED: 'Servidos',
  CANCELLED: 'Cancelados',
};

const STATUS_COLORS: Record<string, string> = {
  RECEIVED: '#3B82F6',
  PREPARING: '#F59E0B',
  READY: '#10B981',
  SERVED: '#6B7280',
  CANCELLED: '#EF4444',
};

function KpiCard({
  label,
  value,
  sub,
  trend,
  color = 'default',
}: {
  label: string;
  value: string;
  sub?: string;
  trend?: string;
  color?: 'default' | 'green' | 'blue' | 'amber';
}) {
  const accent = {
    default: 'bg-ink/5 text-ink',
    green: 'bg-accent-soft text-accent-ink',
    blue: 'bg-blue-50 text-blue-700',
    amber: 'bg-warn-soft text-warn',
  }[color];

  return (
    <div className="bg-white rounded-xl border border-line p-5 flex flex-col gap-1">
      <div className={`self-start text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full ${accent}`}>
        {label}
      </div>
      <div className="text-2xl font-bold text-ink mt-1 tabular-nums">{value}</div>
      {sub && <div className="text-xs text-muted">{sub}</div>}
      {trend && <div className="text-xs font-medium text-accent">{trend}</div>}
    </div>
  );
}

export default function SalesOverview({
  initial,
  restaurantName,
}: {
  initial: DailyOverview;
  restaurantName: string;
}) {
  const [range, setRange] = useState<Range>('today');
  const [data, setData] = useState<DailyOverview>(initial);
  const [loading, setLoading] = useState(false);

  async function changeRange(r: Range) {
    setRange(r);
    setLoading(true);
    try {
      const res = await fetch(`/api/dashboard/analytics?range=${r}`);
      if (res.ok) setData((await res.json()) as DailyOverview);
    } finally {
      setLoading(false);
    }
  }

  // --- Peak hours bar chart ---
  const hourMap = new Map(data.byHour.map((h) => [h.hour, h.count]));
  const hourLabels = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, '0')}h`);
  const hourCounts = Array.from({ length: 24 }, (_, h) => hourMap.get(h) ?? 0);

  const barData: ChartData<'bar'> = {
    labels: hourLabels,
    datasets: [
      {
        label: 'Pedidos',
        data: hourCounts,
        backgroundColor: '#0F8C4A',
        borderRadius: 4,
        borderSkipped: false,
      },
    ],
  };

  const barOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx) => ` ${ctx.parsed.y} pedidos` } } },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 10 }, maxRotation: 0 } },
      y: { grid: { color: '#f0f0f0' }, ticks: { font: { size: 10 }, precision: 0 }, beginAtZero: true },
    },
  };

  // --- Revenue breakdown doughnut ---
  const doughnutData: ChartData<'doughnut'> = {
    labels: ['Subtotal', 'ITBIS', 'Servicio', 'Propinas'],
    datasets: [
      {
        data: [data.subtotalCents, data.itbisCents, data.serviceCents, data.tipCents],
        backgroundColor: ['#0F8C4A', '#3B82F6', '#F59E0B', '#8B5CF6'],
        borderWidth: 0,
        hoverOffset: 4,
      },
    ],
  };

  const doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: { position: 'bottom', labels: { font: { size: 11 }, boxWidth: 10, padding: 12 } },
      tooltip: { callbacks: { label: (ctx) => ` ${fmtFull(ctx.parsed as number)}` } },
    },
  };

  // --- Pipeline status doughnut ---
  const statusOrder = ['RECEIVED', 'PREPARING', 'READY', 'SERVED', 'CANCELLED'];
  const sortedStatus = [...data.byStatus].sort(
    (a, b) => statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status),
  );
  const totalOrders = sortedStatus.reduce((s, x) => s + x.count, 0);

  const pipelineData: ChartData<'doughnut'> = {
    labels: sortedStatus.map((s) => STATUS_LABELS[s.status] ?? s.status),
    datasets: [
      {
        data: sortedStatus.map((s) => s.count),
        backgroundColor: sortedStatus.map((s) => STATUS_COLORS[s.status] ?? '#ccc'),
        borderWidth: 0,
        hoverOffset: 4,
      },
    ],
  };

  return (
    <div className={`p-6 transition-opacity duration-150 ${loading ? 'opacity-60 pointer-events-none' : ''}`}>
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-ink">Resumen de ventas</h1>
          <p className="text-sm text-muted mt-0.5">{restaurantName}</p>
        </div>

        {/* Range selector */}
        <div className="flex bg-bg-3 rounded-lg p-1 gap-0.5">
          {(Object.keys(RANGE_LABELS) as Range[]).map((r) => (
            <button
              key={r}
              onClick={() => changeRange(r)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                range === r
                  ? 'bg-white text-ink shadow-sm'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {RANGE_LABELS[r]}
            </button>
          ))}
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <KpiCard
          label="Ingresos totales"
          color="green"
          value={fmt(data.totalCents)}
          sub={`Subtotal ${fmt(data.subtotalCents)}`}
        />
        <KpiCard
          label="Pedidos"
          color="blue"
          value={String(data.orderCount)}
          sub={data.orderCount > 0 ? `Ticket promedio ${fmt(data.avgTicketCents)}` : 'Sin pedidos'}
        />
        <KpiCard
          label="ITBIS (18%)"
          color="amber"
          value={fmt(data.itbisCents)}
          sub="Por remitir a la DGII"
        />
        <KpiCard
          label="Propinas + Servicio"
          value={fmt(data.tipCents + data.serviceCents)}
          sub={`Propinas ${fmt(data.tipCents)} · Servicio ${fmt(data.serviceCents)}`}
        />
      </div>

      {/* Charts row 1: peak hours (wide) */}
      <div className="bg-white rounded-xl border border-line p-5 mb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-sm font-semibold text-ink">Pedidos por hora</div>
            <div className="text-xs text-muted">Distribución de actividad durante el día</div>
          </div>
          <div className="text-xs text-muted tabular-nums">{data.orderCount} pedidos total</div>
        </div>
        <div style={{ height: 180 }}>
          <Bar data={barData} options={barOptions} />
        </div>
      </div>

      {/* Charts row 2: revenue breakdown + pipeline + top items */}
      <div className="grid grid-cols-3 gap-4">
        {/* Revenue breakdown doughnut */}
        <div className="bg-white rounded-xl border border-line p-5">
          <div className="text-sm font-semibold text-ink mb-1">Desglose de ingresos</div>
          <div className="text-xs text-muted mb-4">Subtotal · ITBIS · Servicio · Propinas</div>
          {data.totalCents > 0 ? (
            <div style={{ height: 200 }}>
              <Doughnut data={doughnutData} options={doughnutOptions} />
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-sm text-muted">Sin datos</div>
          )}
        </div>

        {/* Pipeline doughnut */}
        <div className="bg-white rounded-xl border border-line p-5">
          <div className="text-sm font-semibold text-ink mb-1">Pipeline de pedidos</div>
          <div className="text-xs text-muted mb-4">{totalOrders} pedidos en el período</div>
          {totalOrders > 0 ? (
            <>
              <div style={{ height: 160 }}>
                <Doughnut data={pipelineData} options={{ ...doughnutOptions, plugins: { ...doughnutOptions.plugins, legend: { display: false } } }} />
              </div>
              <div className="mt-3 flex flex-col gap-1.5">
                {sortedStatus.map((s) => (
                  <div key={s.status} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: STATUS_COLORS[s.status] ?? '#ccc' }} />
                      <span className="text-muted">{STATUS_LABELS[s.status] ?? s.status}</span>
                    </div>
                    <span className="font-semibold text-ink tabular-nums">{s.count}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-48 flex items-center justify-center text-sm text-muted">Sin pedidos</div>
          )}
        </div>

        {/* Top items */}
        <div className="bg-white rounded-xl border border-line p-5">
          <div className="text-sm font-semibold text-ink mb-1">Top 5 platos</div>
          <div className="text-xs text-muted mb-4">Por ingresos generados</div>
          {data.topItems.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-sm text-muted">Sin datos</div>
          ) : (
            <div className="flex flex-col gap-3">
              {data.topItems.map((item, i) => {
                const maxRevenue = data.topItems[0]?.revenueCents ?? 1;
                const pct = Math.round((item.revenueCents / maxRevenue) * 100);
                return (
                  <div key={item.id}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-[10px] font-bold text-muted w-4 shrink-0">{i + 1}</span>
                        <span className="text-sm text-ink font-medium truncate">{item.nameEs}</span>
                      </div>
                      <div className="text-right shrink-0 ml-2">
                        <div className="text-xs font-bold text-ink tabular-nums">{fmt(item.revenueCents)}</div>
                        <div className="text-[10px] text-muted">{item.qty} uds</div>
                      </div>
                    </div>
                    <div className="h-1 bg-line rounded-full overflow-hidden">
                      <div className="h-full bg-accent rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
