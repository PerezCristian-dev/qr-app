'use client';

import { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
  Filler,
  type ChartData,
  type ChartOptions,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import type { ReportData } from '@/lib/dashboard/analytics';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
  Filler,
);

type Range = '30days' | 'week' | 'month' | '3months';
const RANGE_LABELS: Record<Range, string> = {
  week: '7 días',
  '30days': '30 días',
  month: 'Este mes',
  '3months': '3 meses',
};

function fmt(cents: number) {
  return new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP',
    minimumFractionDigits: 0,
  }).format(cents / 100);
}

function downloadCSV(data: ReportData) {
  const rows = [
    ['Fecha', 'Ingresos (DOP)', 'Pedidos'],
    ...data.dailyRevenue.map((r) => [
      r.date,
      (r.totalCents / 100).toFixed(2),
      String(r.orderCount),
    ]),
  ];
  const csv = rows.map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `reporte-mesero-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function formatDateLabel(dateStr: string): string {
  const parts = dateStr.split('-');
  return `${parts[2]}/${parts[1]}`;
}

export default function ReportsView({
  initial,
  restaurantName,
}: {
  initial: ReportData;
  restaurantName: string;
}) {
  const [range, setRange] = useState<Range>('30days');
  const [data, setData] = useState<ReportData>(initial);
  const [loading, setLoading] = useState(false);

  async function changeRange(r: Range) {
    setRange(r);
    setLoading(true);
    try {
      const res = await fetch(`/api/dashboard/reports?range=${r}`);
      if (res.ok) setData((await res.json()) as ReportData);
    } finally {
      setLoading(false);
    }
  }

  // Daily revenue line chart
  const lineData: ChartData<'line'> = {
    labels: data.dailyRevenue.map((r) => formatDateLabel(r.date)),
    datasets: [
      {
        label: 'Ingresos',
        data: data.dailyRevenue.map((r) => r.totalCents / 100),
        borderColor: '#0F8C4A',
        backgroundColor: 'rgba(15,140,74,0.08)',
        fill: true,
        tension: 0.35,
        pointRadius: 3,
        pointBackgroundColor: '#0F8C4A',
      },
    ],
  };

  const lineOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) =>
            ` DOP ${(ctx.parsed.y ?? 0).toLocaleString('es-DO', { minimumFractionDigits: 2 })}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 10 }, maxTicksLimit: 10 },
      },
      y: {
        grid: { color: '#f0f0f0' },
        ticks: {
          font: { size: 10 },
          callback: (v) => `$${Number(v).toLocaleString()}`,
        },
      },
    },
  };

  // Orders per day line chart
  const ordersLineData: ChartData<'line'> = {
    labels: data.dailyRevenue.map((r) => formatDateLabel(r.date)),
    datasets: [
      {
        label: 'Pedidos',
        data: data.dailyRevenue.map((r) => r.orderCount),
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59,130,246,0.08)',
        fill: true,
        tension: 0.35,
        pointRadius: 3,
        pointBackgroundColor: '#3B82F6',
      },
    ],
  };

  const ordersOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) =>
            ` DOP ${(ctx.parsed.y ?? 0).toLocaleString('es-DO', { minimumFractionDigits: 2 })}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 10 }, maxTicksLimit: 10 },
      },
      y: {
        grid: { color: '#f0f0f0' },
        ticks: { font: { size: 10 }, precision: 0 },
      },
    },
  };

  // Category bar chart
  const catData: ChartData<'bar'> = {
    labels: data.byCategory.map((c) => c.categoryName),
    datasets: [
      {
        label: 'Ingresos',
        data: data.byCategory.map((c) => c.revenueCents / 100),
        backgroundColor: [
          '#0F8C4A',
          '#3B82F6',
          '#F59E0B',
          '#8B5CF6',
          '#EF4444',
          '#06B6D4',
          '#EC4899',
        ],
        borderRadius: 4,
        borderSkipped: false,
      },
    ],
  };

  const catOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${fmt((ctx.parsed.y ?? 0) * 100)}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 } },
      },
      y: {
        grid: { color: '#f0f0f0' },
        ticks: {
          font: { size: 10 },
          callback: (v) => `$${Number(v).toLocaleString()}`,
        },
      },
    },
  };

  const PAYMENT_LABELS: Record<string, string> = {
    CASH: 'Efectivo',
    CARD: 'Tarjeta',
    TRANSFER: 'Transferencia',
    HOUSE: 'Casa',
  };

  return (
    <div
      className={`p-6 transition-opacity duration-150 ${loading ? 'opacity-60 pointer-events-none' : ''}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-ink">Reportes</h1>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-warn-soft text-warn rounded-full uppercase tracking-wide">
              PRO
            </span>
          </div>
          <p className="text-sm text-muted mt-0.5">{restaurantName}</p>
        </div>
        <div className="flex items-center gap-3">
          {/* CSV export */}
          <button
            onClick={() => downloadCSV(data)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-line rounded-lg hover:bg-bg-3 transition-colors text-ink"
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="w-3.5 h-3.5"
            >
              <path
                d="M8 2v8M5 7l3 3 3-3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M2 12v1a1 1 0 001 1h10a1 1 0 001-1v-1"
                strokeLinecap="round"
              />
            </svg>
            Exportar CSV
          </button>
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
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-line p-5">
          <div className="text-[10px] font-semibold uppercase tracking-widest text-muted mb-1">
            Ingresos del período
          </div>
          <div className="text-2xl font-bold text-ink tabular-nums">
            {fmt(data.periodTotalCents)}
          </div>
          <div className="text-xs text-muted mt-1">
            ITBIS: {fmt(data.periodItbisCents)}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-line p-5">
          <div className="text-[10px] font-semibold uppercase tracking-widest text-muted mb-1">
            Total pedidos
          </div>
          <div className="text-2xl font-bold text-ink tabular-nums">
            {data.periodOrderCount}
          </div>
          <div className="text-xs text-muted mt-1">
            {data.periodOrderCount > 0
              ? `Ticket promedio ${fmt(Math.round(data.periodTotalCents / data.periodOrderCount))}`
              : 'Sin pedidos'}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-line p-5">
          <div className="text-[10px] font-semibold uppercase tracking-widest text-muted mb-1">
            Métodos de pago
          </div>
          <div className="flex flex-col gap-1 mt-1">
            {data.byPaymentMethod.length === 0 ? (
              <div className="text-sm text-muted">Sin datos</div>
            ) : (
              data.byPaymentMethod.map((p) => (
                <div
                  key={p.method}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="text-muted">
                    {PAYMENT_LABELS[p.method] ?? p.method}
                  </span>
                  <span className="font-semibold text-ink tabular-nums">
                    {fmt(p.totalCents)} ({p.count})
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Charts row 1: revenue + orders over time */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-white rounded-xl border border-line p-5">
          <div className="text-sm font-semibold text-ink mb-1">
            Ingresos diarios
          </div>
          <div className="text-xs text-muted mb-4">
            Evolución de ventas en el período
          </div>
          {data.dailyRevenue.length === 0 ? (
            <div className="h-44 flex items-center justify-center text-sm text-muted">
              Sin datos
            </div>
          ) : (
            <div style={{ height: 176 }}>
              <Line data={lineData} options={lineOptions} />
            </div>
          )}
        </div>
        <div className="bg-white rounded-xl border border-line p-5">
          <div className="text-sm font-semibold text-ink mb-1">
            Pedidos diarios
          </div>
          <div className="text-xs text-muted mb-4">
            Número de pedidos por día
          </div>
          {data.dailyRevenue.length === 0 ? (
            <div className="h-44 flex items-center justify-center text-sm text-muted">
              Sin datos
            </div>
          ) : (
            <div style={{ height: 176 }}>
              <Line data={ordersLineData} options={ordersOptions} />
            </div>
          )}
        </div>
      </div>

      {/* Chart row 2: by category */}
      <div className="bg-white rounded-xl border border-line p-5 mb-4">
        <div className="text-sm font-semibold text-ink mb-1">
          Ingresos por categoría
        </div>
        <div className="text-xs text-muted mb-4">
          Cuánto aportó cada sección del menú
        </div>
        {data.byCategory.length === 0 ? (
          <div className="h-44 flex items-center justify-center text-sm text-muted">
            Sin datos
          </div>
        ) : (
          <div style={{ height: 200 }}>
            <Bar data={catData} options={catOptions} />
          </div>
        )}
      </div>

      {/* Category detail table */}
      {data.byCategory.length > 0 && (
        <div className="bg-white rounded-xl border border-line p-5">
          <div className="text-sm font-semibold text-ink mb-3">
            Detalle por categoría
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-muted border-b border-line">
                <th className="pb-2 text-left font-medium">Categoría</th>
                <th className="pb-2 text-right font-medium">Unidades</th>
                <th className="pb-2 text-right font-medium">Ingresos</th>
                <th className="pb-2 text-right font-medium">% del total</th>
              </tr>
            </thead>
            <tbody>
              {data.byCategory.map((c) => {
                const pct =
                  data.periodTotalCents > 0
                    ? ((c.revenueCents / data.periodTotalCents) * 100).toFixed(1)
                    : '0.0';
                return (
                  <tr
                    key={c.categoryName}
                    className="border-b border-line/50 last:border-0"
                  >
                    <td className="py-2.5 font-medium text-ink">
                      {c.categoryName}
                    </td>
                    <td className="py-2.5 text-right text-muted tabular-nums">
                      {c.qty}
                    </td>
                    <td className="py-2.5 text-right text-ink font-semibold tabular-nums">
                      {fmt(c.revenueCents)}
                    </td>
                    <td className="py-2.5 text-right text-muted tabular-nums">
                      {pct}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
