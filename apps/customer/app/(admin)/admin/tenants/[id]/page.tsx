import { notFound, redirect } from 'next/navigation';
import { getAdminDb } from '@mesero/db';
import Link from 'next/link';
import { StatusBadge } from '../../../components/StatusBadge';
import TenantActions from './TenantActions';
import EcfCaseSection from './EcfCaseSection';

export const dynamic = 'force-dynamic';

export default async function TenantDetailPage({ params }: { params: { id: string } }) {
  const admin = getAdminDb();

  const tenant = await admin.tenant.findUnique({
    where: { id: params.id },
    include: {
      restaurants: {
        include: {
          _count: { select: { menuItems: true, tables: true, orders: true } },
        },
      },
      users: {
        include: { user: { select: { id: true, email: true, name: true, lastLoginAt: true } } },
        orderBy: { createdAt: 'asc' },
      },
      auditLogs: {
        orderBy: { createdAt: 'desc' },
        take: 30,
        include: { user: { select: { email: true } } },
      },
    },
  });

  if (!tenant) notFound();

  const onboardingData = (tenant.ecfOnboardingData as Record<string, unknown> | null) ?? {};

  return (
    <div className="p-6 max-w-5xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted mb-5">
        <Link href="/admin/tenants" className="hover:text-ink">Restaurantes</Link>
        <span>/</span>
        <span className="text-ink font-medium">{tenant.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-ink">{tenant.name}</h1>
            <StatusBadge value={tenant.status} />
            <StatusBadge value={tenant.plan} />
          </div>
          <div className="text-sm text-muted mt-1">{tenant.slug} · creado {new Date(tenant.createdAt).toLocaleDateString('es-DO', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
        </div>
        <TenantActions tenantId={tenant.id} currentStatus={tenant.status} currentPlan={tenant.plan} />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatCard label="Locales" value={tenant.restaurants.length} />
        <StatCard label="Usuarios" value={tenant.users.length} />
        <StatCard label="e-CF" value={<StatusBadge value={tenant.ecfStatus} />} />
      </div>

      {/* Restaurants */}
      <Section title="Locales">
        <div className="space-y-2">
          {tenant.restaurants.map((r) => (
            <div key={r.id} className="flex items-center justify-between p-3 bg-bg-2 rounded-lg">
              <div>
                <div className="font-medium text-sm">{r.name}</div>
                <div className="text-xs text-muted">{r.slug} · {r.city ?? 'Sin ciudad'}</div>
              </div>
              <div className="text-xs text-muted flex gap-4">
                <span>{r._count.menuItems} platos</span>
                <span>{r._count.tables} mesas</span>
                <span>{r._count.orders} órdenes</span>
              </div>
            </div>
          ))}
          {tenant.restaurants.length === 0 && <Empty>Sin locales</Empty>}
        </div>
      </Section>

      {/* Staff */}
      <Section title="Usuarios">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-muted uppercase tracking-wider border-b border-line">
              <th className="text-left pb-2">Email</th>
              <th className="text-left pb-2">Nombre</th>
              <th className="text-left pb-2">Rol</th>
              <th className="text-left pb-2">Último acceso</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {tenant.users.map((m) => (
              <tr key={m.userId}>
                <td className="py-2.5 text-ink">{m.user.email}</td>
                <td className="py-2.5 text-muted">{m.user.name ?? '—'}</td>
                <td className="py-2.5"><StatusBadge value={m.role} /></td>
                <td className="py-2.5 text-muted text-xs">
                  {m.user.lastLoginAt ? new Date(m.user.lastLoginAt).toLocaleDateString('es-DO') : 'Nunca'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {tenant.users.length === 0 && <Empty>Sin usuarios</Empty>}
      </Section>

      {/* e-CF case */}
      <EcfCaseSection
        tenantId={tenant.id}
        ecfStatus={tenant.ecfStatus}
        ecfRnc={tenant.ecfRnc}
        ecfBusinessName={tenant.ecfBusinessName}
        ecfCertExpiry={tenant.ecfCertExpiry}
        onboardingData={onboardingData}
      />

      {/* Audit log */}
      <Section title="Registro de actividad">
        <div className="space-y-1.5">
          {tenant.auditLogs.map((log) => (
            <div key={log.id} className="flex items-start gap-3 text-xs py-1.5 border-b border-line last:border-0">
              <span className="text-muted whitespace-nowrap">{new Date(log.createdAt).toLocaleString('es-DO')}</span>
              <span className="font-mono bg-bg-2 px-1.5 py-0.5 rounded text-ink shrink-0">{log.action}</span>
              <span className="text-muted">{log.user?.email ?? 'sistema'}</span>
            </div>
          ))}
          {tenant.auditLogs.length === 0 && <Empty>Sin actividad registrada</Empty>}
        </div>
      </Section>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="bg-white border border-line rounded-xl p-4">
      <div className="text-xs text-muted mb-1">{label}</div>
      <div className="text-xl font-bold text-ink">{value}</div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-line rounded-xl p-5 mb-4">
      <h2 className="text-sm font-semibold text-ink mb-4">{title}</h2>
      {children}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-muted py-2">{children}</p>;
}
