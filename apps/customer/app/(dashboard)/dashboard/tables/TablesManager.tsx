'use client';

import { useState, useEffect, useCallback } from 'react';
import type { TableRow } from './page';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface Props {
  initialTables: TableRow[];
  restaurant: { id: string; slug: string; name: string };
  appUrl: string;
}

// ---------------------------------------------------------------------------
// QR SVG renderer — dynamic import to avoid SSR issues with the qrcode lib
// ---------------------------------------------------------------------------

function QRCodeSVG({ value, size = 200 }: { value: string; size?: number }) {
  const [svg, setSvg] = useState('');

  useEffect(() => {
    let cancelled = false;
    import('qrcode').then((QRCode) =>
      QRCode.toString(value, {
        type: 'svg',
        errorCorrectionLevel: 'M',
        margin: 1,
        width: size,
      }).then((result) => {
        if (!cancelled) setSvg(result);
      }),
    );
    return () => { cancelled = true; };
  }, [value, size]);

  if (!svg) {
    return (
      <div
        style={{ width: size, height: size }}
        className="bg-line-2 animate-pulse rounded-sm"
      />
    );
  }

  return <div dangerouslySetInnerHTML={{ __html: svg }} />;
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function TablesManager({ initialTables, restaurant, appUrl }: Props) {
  const [tables, setTables] = useState<TableRow[]>(initialTables);
  const [showForm, setShowForm] = useState(false);
  const [formNumber, setFormNumber] = useState('');
  const [formLabel, setFormLabel] = useState('');
  const [formCapacity, setFormCapacity] = useState('');
  const [saving, setSaving] = useState(false);
  const [printTableId, setPrintTableId] = useState<string | 'all' | null>(null);

  // -----------------------------------------------------------------------
  // Re-fetch full table list from the API (to pick up server-computed qrUrl)
  // -----------------------------------------------------------------------
  const refreshTables = useCallback(async () => {
    const res = await fetch('/api/dashboard/tables');
    if (!res.ok) return;
    const raw = (await res.json()) as Array<{
      id: string;
      number: string;
      label: string | null;
      capacity: number | null;
      isActive: boolean;
      notes: string | null;
      restaurantId: string;
      qrToken: string;
      restaurant: { id: string; slug: string; name: string };
    }>;
    setTables(
      raw.map((t) => ({
        id: t.id,
        number: t.number,
        label: t.label,
        capacity: t.capacity,
        isActive: t.isActive,
        notes: t.notes,
        restaurantId: t.restaurantId,
        restaurantSlug: t.restaurant.slug,
        qrUrl: `${appUrl}/m/${t.restaurant.slug}/${t.number}?qr=${t.qrToken}`,
      })),
    );
  }, [appUrl]);

  // -----------------------------------------------------------------------
  // Add table
  // -----------------------------------------------------------------------
  async function addTable(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/dashboard/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantId: restaurant.id,
          number: formNumber.trim(),
          label: formLabel.trim() || undefined,
          capacity: formCapacity ? parseInt(formCapacity, 10) : undefined,
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      await refreshTables();
      setShowForm(false);
      setFormNumber('');
      setFormLabel('');
      setFormCapacity('');
    } finally {
      setSaving(false);
    }
  }

  // -----------------------------------------------------------------------
  // Toggle active / inactive
  // -----------------------------------------------------------------------
  async function toggleActive(table: TableRow) {
    const res = await fetch(`/api/dashboard/tables/${table.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !table.isActive }),
    });
    if (res.ok) {
      setTables((prev) =>
        prev.map((t) => (t.id === table.id ? { ...t, isActive: !t.isActive } : t)),
      );
    }
  }

  // -----------------------------------------------------------------------
  // Print helpers
  // -----------------------------------------------------------------------
  function triggerPrint(tableId: string | 'all') {
    setPrintTableId(tableId);
    // Let React render the print layout, then invoke print
    setTimeout(() => window.print(), 150);
  }

  const tablesToPrint =
    printTableId === 'all'
      ? tables.filter((t) => t.isActive)
      : tables.filter((t) => t.id === printTableId);

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------
  return (
    <>
      {/* Print stylesheet */}
      <style>{`
        @media print {
          @page { size: A4; margin: 10mm; }
          body { background: white !important; }
          .no-print { display: none !important; }
          .print-layout { display: block !important; }
          .print-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12mm;
          }
          .print-card {
            break-inside: avoid;
            text-align: center;
            padding: 8mm;
            border: 1px solid #ccc;
            border-radius: 4mm;
          }
          .print-card svg {
            width: 70mm !important;
            height: 70mm !important;
          }
        }
        @media screen {
          .print-layout { display: none !important; }
        }
      `}</style>

      {/* --- Screen UI --- */}
      <div className="no-print h-screen flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-line bg-white flex items-center justify-between">
          <div>
            <h1 className="font-bold text-lg text-ink">Mesas</h1>
            <p className="text-xs text-muted">{restaurant.name}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => triggerPrint('all')}
              className="px-4 py-2 text-sm border border-line rounded-sm hover:bg-bg-3 transition-colors"
            >
              Imprimir todas
            </button>
            <button
              onClick={() => setShowForm(true)}
              className="px-4 py-2 text-sm bg-accent text-white rounded-sm hover:bg-accent-ink transition-colors"
            >
              + Agregar mesa
            </button>
          </div>
        </div>

        {/* Add table form */}
        {showForm && (
          <form
            onSubmit={addTable}
            className="mx-6 mt-4 p-4 bg-white border border-line rounded-sm shadow-sm flex gap-3 flex-wrap items-end"
          >
            <div>
              <label className="text-xs font-medium text-muted block mb-1">
                Numero / ID *
              </label>
              <input
                required
                value={formNumber}
                onChange={(e) => setFormNumber(e.target.value)}
                placeholder="ej. 13"
                className="px-3 py-2 text-sm border border-line rounded-sm w-28 focus:outline-none focus:ring-2 focus:ring-accent/30"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted block mb-1">Etiqueta</label>
              <input
                value={formLabel}
                onChange={(e) => setFormLabel(e.target.value)}
                placeholder="ej. Terraza"
                className="px-3 py-2 text-sm border border-line rounded-sm w-36 focus:outline-none focus:ring-2 focus:ring-accent/30"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted block mb-1">Capacidad</label>
              <input
                type="number"
                min={1}
                max={50}
                value={formCapacity}
                onChange={(e) => setFormCapacity(e.target.value)}
                placeholder="4"
                className="px-3 py-2 text-sm border border-line rounded-sm w-20 focus:outline-none focus:ring-2 focus:ring-accent/30"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm bg-accent text-white rounded-sm hover:bg-accent-ink disabled:opacity-50 transition-colors"
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 text-sm border border-line rounded-sm hover:bg-bg-3 transition-colors"
            >
              Cancelar
            </button>
          </form>
        )}

        {/* Table grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {tables.length === 0 ? (
            <div className="text-center py-16 text-muted-2">
              No hay mesas. Agrega la primera.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {tables.map((table) => (
                <div
                  key={table.id}
                  className={`bg-white rounded-sm border p-4 flex flex-col gap-3 ${
                    table.isActive ? 'border-line' : 'border-line-2 opacity-60'
                  }`}
                >
                  {/* Header row */}
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-bold text-ink text-lg">Mesa {table.number}</div>
                      {table.label && (
                        <div className="text-sm text-muted">{table.label}</div>
                      )}
                      {table.capacity && (
                        <div className="text-xs text-muted-2">
                          {table.capacity} personas
                        </div>
                      )}
                    </div>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        table.isActive
                          ? 'bg-accent-soft text-accent-ink'
                          : 'bg-line-2 text-muted'
                      }`}
                    >
                      {table.isActive ? 'Activa' : 'Inactiva'}
                    </span>
                  </div>

                  {/* QR preview */}
                  <div className="flex items-center justify-center bg-bg-3 rounded-sm p-2">
                    <QRCodeSVG value={table.qrUrl} size={140} />
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => triggerPrint(table.id)}
                      className="flex-1 text-xs px-3 py-2 border border-line rounded-sm hover:bg-bg-3 transition-colors"
                    >
                      Imprimir QR
                    </button>
                    <button
                      onClick={() => toggleActive(table)}
                      className="flex-1 text-xs px-3 py-2 border border-line rounded-sm hover:bg-bg-3 transition-colors"
                    >
                      {table.isActive ? 'Desactivar' : 'Activar'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* --- Print layout (hidden on screen, visible only when printing) --- */}
      <div className="print-layout">
        <div className="print-grid">
          {tablesToPrint.map((table) => (
            <div key={table.id} className="print-card">
              <QRCodeSVG value={table.qrUrl} size={300} />
              <div style={{ fontWeight: 'bold', fontSize: '18pt', marginTop: '6mm' }}>
                Mesa {table.number}
              </div>
              {table.label && (
                <div style={{ fontSize: '12pt', color: '#555' }}>{table.label}</div>
              )}
              <div style={{ fontSize: '10pt', color: '#888', marginTop: '3mm' }}>
                Escanea para ordenar
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
