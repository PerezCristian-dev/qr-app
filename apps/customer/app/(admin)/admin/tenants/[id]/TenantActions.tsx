'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Props {
  tenantId: string;
  currentStatus: string;
  currentPlan: string;
}

export default function TenantActions({ tenantId, currentStatus, currentPlan }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function patch(body: Record<string, unknown>, key: string) {
    setLoading(key);
    setError(null);
    const res = await fetch(`/api/admin/tenants/${tenantId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const json = await res.json() as { error?: string };
    setLoading(null);
    if (!res.ok) { setError(json.error ?? 'Error'); return; }
    router.refresh();
  }

  async function impersonate() {
    setLoading('imp');
    await fetch(`/api/admin/tenants/${tenantId}/impersonate`, { method: 'POST' });
    setLoading(null);
    router.push('/dashboard');
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex gap-2 flex-wrap justify-end">
        {/* Plan toggle */}
        <button
          onClick={() => patch({ plan: currentPlan === 'FREE' ? 'PRO' : 'FREE' }, 'plan')}
          disabled={loading === 'plan'}
          className="px-3 py-1.5 rounded-lg border border-line text-xs font-semibold hover:bg-bg-3 disabled:opacity-50 transition-colors"
        >
          {loading === 'plan' ? '…' : currentPlan === 'FREE' ? '↑ Subir a PRO' : '↓ Bajar a FREE'}
        </button>

        {/* Status toggle */}
        {currentStatus === 'ACTIVE' ? (
          <button
            onClick={() => { if (confirm('¿Suspender este tenant?')) patch({ status: 'SUSPENDED' }, 'status'); }}
            disabled={loading === 'status'}
            className="px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-100 disabled:opacity-50 transition-colors"
          >
            {loading === 'status' ? '…' : 'Suspender'}
          </button>
        ) : (
          <button
            onClick={() => patch({ status: 'ACTIVE' }, 'status')}
            disabled={loading === 'status'}
            className="px-3 py-1.5 rounded-lg bg-green-50 border border-green-200 text-green-700 text-xs font-semibold hover:bg-green-100 disabled:opacity-50 transition-colors"
          >
            {loading === 'status' ? '…' : 'Reactivar'}
          </button>
        )}

        {/* Impersonate */}
        <button
          onClick={impersonate}
          disabled={loading === 'imp'}
          className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {loading === 'imp' ? '…' : '👁 Impersonar'}
        </button>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
