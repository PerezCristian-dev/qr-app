'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { StatusBadge } from '../../../components/StatusBadge';

interface Props {
  tenantId: string;
  ecfStatus: string;
  ecfRnc: string | null;
  ecfBusinessName: string | null;
  ecfCertExpiry: Date | null;
  onboardingData: Record<string, unknown>;
}

const STATUS_TRANSITIONS: Record<string, { label: string; next: string; color: string }[]> = {
  PENDING_PAYMENT: [
    { label: 'Confirmar pago recibido', next: 'IN_PROGRESS', color: 'bg-indigo-600 text-white hover:bg-indigo-700' },
    { label: 'Rechazar', next: 'REJECTED', color: 'bg-red-50 border border-red-200 text-red-700 hover:bg-red-100' },
  ],
  PENDING_REVIEW: [
    { label: 'Iniciar proceso DGII', next: 'IN_PROGRESS', color: 'bg-indigo-600 text-white hover:bg-indigo-700' },
    { label: 'Rechazar', next: 'REJECTED', color: 'bg-red-50 border border-red-200 text-red-700 hover:bg-red-100' },
  ],
  IN_PROGRESS: [
    { label: '✓ Activar e-CF', next: 'ACTIVE', color: 'bg-green-600 text-white hover:bg-green-700' },
    { label: 'Rechazar', next: 'REJECTED', color: 'bg-red-50 border border-red-200 text-red-700 hover:bg-red-100' },
  ],
  ACTIVE: [
    { label: 'Suspender', next: 'SUSPENDED', color: 'bg-red-50 border border-red-200 text-red-700 hover:bg-red-100' },
  ],
  REJECTED: [
    { label: 'Reabrir → En proceso', next: 'IN_PROGRESS', color: 'bg-indigo-600 text-white hover:bg-indigo-700' },
  ],
  SUSPENDED: [
    { label: 'Reactivar', next: 'ACTIVE', color: 'bg-green-600 text-white hover:bg-green-700' },
  ],
};

export default function EcfCaseSection({ tenantId, ecfStatus, ecfRnc, ecfBusinessName, ecfCertExpiry, onboardingData }: Props) {
  const router = useRouter();
  const [note, setNote] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showRejectInput, setShowRejectInput] = useState(false);

  const transitions = STATUS_TRANSITIONS[ecfStatus] ?? [];
  const voucherUrl = onboardingData.voucherUrl as string | undefined;

  async function changeStatus(next: string) {
    if (next === 'REJECTED') {
      if (!showRejectInput) { setShowRejectInput(true); return; }
      if (!rejectReason.trim()) { setError('Escribe el motivo del rechazo.'); return; }
    }
    setLoading(next);
    setError(null);
    const res = await fetch(`/api/admin/ecf/${tenantId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ecfStatus: next, rejectReason: next === 'REJECTED' ? rejectReason : undefined }),
    });
    const json = await res.json() as { error?: string };
    setLoading(null);
    if (!res.ok) { setError(json.error ?? 'Error'); return; }
    setShowRejectInput(false);
    router.refresh();
  }

  async function addNote() {
    if (!note.trim()) return;
    setLoading('note');
    const res = await fetch(`/api/admin/ecf/${tenantId}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body: note }),
    });
    setLoading(null);
    if (res.ok) { setNote(''); router.refresh(); }
  }

  const notes = (onboardingData.notes as Array<{ at: string; body: string; by?: string }> | undefined) ?? [];

  if (ecfStatus === 'NONE') {
    return (
      <div className="bg-white border border-line rounded-xl p-5 mb-4">
        <h2 className="text-sm font-semibold text-ink mb-2">Facturación e-CF</h2>
        <p className="text-sm text-muted">El tenant no ha iniciado el proceso de certificación.</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-line rounded-xl p-5 mb-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-ink">Facturación e-CF</h2>
        <StatusBadge value={ecfStatus} />
      </div>

      {/* Fiscal data */}
      {(ecfRnc || ecfBusinessName) && (
        <div className="grid grid-cols-2 gap-3 text-sm mb-4 p-3 bg-bg-2 rounded-lg">
          {ecfBusinessName && <Field label="Razón social" value={ecfBusinessName} />}
          {ecfRnc && <Field label="RNC" value={ecfRnc} />}
          {ecfCertExpiry && <Field label="Vence certificado" value={new Date(ecfCertExpiry).toLocaleDateString('es-DO')} />}
        </div>
      )}

      {/* Onboarding data summary */}
      {(onboardingData.businessName as string | undefined) && (
        <div className="grid grid-cols-2 gap-3 text-sm mb-4 p-3 bg-bg-2 rounded-lg">
          <Field label="Nombre negocio" value={onboardingData.businessName as string} />
          <Field label="Tipo contribuyente" value={onboardingData.contributorType as string} />
          <Field label="Rep. legal" value={onboardingData.legalRepName as string} />
          <Field label="Cédula rep." value={onboardingData.legalRepCedula as string} />
          {(onboardingData.fiscalAddress as string | undefined) && <Field label="Dirección fiscal" value={onboardingData.fiscalAddress as string} />}
        </div>
      )}

      {/* Documents */}
      <div className="flex gap-3 mb-4 flex-wrap">
        {voucherUrl && (
          <DocLink href={voucherUrl} label="Comprobante de pago" />
        )}
        {(onboardingData.registroMercantilUrl as string | undefined) && (
          <DocLink href={onboardingData.registroMercantilUrl as string} label="Registro Mercantil" />
        )}
        {(onboardingData.cedulaUrl as string | undefined) && (
          <DocLink href={onboardingData.cedulaUrl as string} label="Cédula" />
        )}
      </div>

      {/* Actions */}
      {transitions.length > 0 && (
        <div className="flex flex-col gap-2 mb-4">
          <div className="text-xs font-semibold text-muted uppercase tracking-wider mb-1">Acciones</div>
          <div className="flex gap-2 flex-wrap">
            {transitions.map((t) => (
              <button
                key={t.next}
                onClick={() => changeStatus(t.next)}
                disabled={loading !== null}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 ${t.color}`}
              >
                {loading === t.next ? 'Guardando…' : t.label}
              </button>
            ))}
          </div>
          {showRejectInput && (
            <div className="mt-2 flex gap-2">
              <input
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Motivo del rechazo (visible para el cliente)…"
                className="flex-1 px-3 py-2 border border-line rounded-lg text-sm outline-none focus:border-ink"
              />
              <button
                onClick={() => changeStatus('REJECTED')}
                disabled={loading !== null}
                className="px-3 py-2 bg-red-600 text-white text-xs font-semibold rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {loading === 'REJECTED' ? '…' : 'Confirmar'}
              </button>
              <button onClick={() => setShowRejectInput(false)} className="px-3 py-2 text-muted text-xs">
                Cancelar
              </button>
            </div>
          )}
          {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
      )}

      {/* Internal notes */}
      <div className="border-t border-line pt-4">
        <div className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">Notas internas</div>
        <div className="space-y-2 mb-3">
          {notes.map((n, i) => (
            <div key={i} className="text-xs bg-bg-2 rounded-lg px-3 py-2">
              <span className="text-muted">{new Date(n.at).toLocaleString('es-DO')} · {n.by ?? 'staff'}</span>
              <p className="mt-0.5 text-ink">{n.body}</p>
            </div>
          ))}
          {notes.length === 0 && <p className="text-xs text-muted">Sin notas.</p>}
        </div>
        <div className="flex gap-2">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addNote()}
            placeholder="Agregar nota interna…"
            className="flex-1 px-3 py-2 border border-line rounded-lg text-sm outline-none focus:border-ink"
          />
          <button
            onClick={addNote}
            disabled={loading === 'note' || !note.trim()}
            className="px-3 py-2 bg-ink text-white text-xs font-semibold rounded-lg hover:opacity-90 disabled:opacity-40"
          >
            {loading === 'note' ? '…' : 'Agregar'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-muted mb-0.5">{label}</div>
      <div className="font-medium text-ink">{value}</div>
    </div>
  );
}

function DocLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-line rounded-lg text-xs font-medium text-indigo-600 hover:bg-bg-2 transition-colors"
    >
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
        <path d="M9 2H4a1 1 0 00-1 1v10a1 1 0 001 1h8a1 1 0 001-1V6L9 2z" /><path d="M9 2v4h4" strokeLinejoin="round" />
      </svg>
      {label}
    </a>
  );
}
