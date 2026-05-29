import { getAdminDb } from '@mesero/db';
import Link from 'next/link';
import { StatusBadge } from '../../components/StatusBadge';

export const dynamic = 'force-dynamic';

const ECF_STAGES = [
  { key: 'PENDING_PAYMENT', label: 'Pendiente de pago' },
  { key: 'PENDING_REVIEW',  label: 'En revisión' },
  { key: 'IN_PROGRESS',     label: 'En proceso DGII' },
  { key: 'ACTIVE',          label: 'Activos' },
  { key: 'REJECTED',        label: 'Rechazados' },
  { key: 'SUSPENDED',       label: 'Suspendidos' },
] as const;

export default async function EcfQueuePage() {
  const admin = getAdminDb();

  const tenants = await admin.tenant.findMany({
    where: { ecfStatus: { not: 'NONE' } },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true,
      name: true,
      slug: true,
      ecfStatus: true,
      ecfRnc: true,
      ecfBusinessName: true,
      updatedAt: true,
      ecfOnboardingData: true,
    },
  });

  const byStatus = Object.fromEntries(
    ECF_STAGES.map((s) => [s.key, tenants.filter((t) => t.ecfStatus === s.key)])
  );

  const activeStages = ECF_STAGES.filter((s) => (byStatus[s.key]?.length ?? 0) > 0);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-ink">Cola e-CF</h1>
        <p className="text-sm text-muted mt-0.5">{tenants.length} certificaciones activas</p>
      </div>

      {/* Summary strip */}
      <div className="flex gap-3 mb-6 flex-wrap">
        {ECF_STAGES.map((s) => (
          <div key={s.key} className="bg-white border border-line rounded-xl px-4 py-3 flex items-center gap-3">
            <StatusBadge value={s.key} />
            <span className="text-xl font-bold text-ink">{byStatus[s.key]?.length ?? 0}</span>
          </div>
        ))}
      </div>

      {/* Stages */}
      {activeStages.length === 0 && (
        <div className="text-center py-16 text-muted text-sm">No hay certificaciones en curso.</div>
      )}

      {activeStages.map((stage) => (
        <div key={stage.key} className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <StatusBadge value={stage.key} />
            <span className="text-sm font-semibold text-ink">{stage.label}</span>
            <span className="text-xs text-muted">({byStatus[stage.key]?.length})</span>
          </div>
          <div className="bg-white border border-line rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-bg-2 border-b border-line">
                <tr>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted uppercase tracking-wider">Restaurante</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted uppercase tracking-wider">RNC / Razón social</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted uppercase tracking-wider">Comprobante</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted uppercase tracking-wider">Última actualización</th>
                  <th className="px-4 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {byStatus[stage.key]?.map((t) => {
                  const data = (t.ecfOnboardingData as Record<string, unknown> | null) ?? {};
                  const hasVoucher = Boolean(data.voucherUrl);
                  return (
                    <tr key={t.id} className="hover:bg-bg-2 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-ink">{t.name}</div>
                        <div className="text-xs text-muted">{t.slug}</div>
                      </td>
                      <td className="px-4 py-3 text-muted">
                        {t.ecfRnc ?? (data.rnc as string | undefined) ?? '—'}
                        {(t.ecfBusinessName ?? (data.businessName as string | undefined)) && (
                          <div className="text-xs">{t.ecfBusinessName ?? data.businessName as string}</div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {hasVoucher ? (
                          <a href={data.voucherUrl as string} target="_blank" rel="noopener noreferrer"
                            className="text-xs text-indigo-600 font-semibold hover:underline">
                            Ver comprobante
                          </a>
                        ) : (
                          <span className="text-xs text-muted">Sin comprobante</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted">
                        {new Date(t.updatedAt).toLocaleString('es-DO')}
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/admin/tenants/${t.id}`} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">
                          Gestionar →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
