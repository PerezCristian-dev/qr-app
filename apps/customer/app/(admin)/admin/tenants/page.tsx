import { getAdminDb } from '@mesero/db';
import Link from 'next/link';
import { StatusBadge } from '../../components/StatusBadge';

export const dynamic = 'force-dynamic';

export default async function TenantsPage({
  searchParams,
}: {
  searchParams: { q?: string; status?: string; ecf?: string; page?: string };
}) {
  const admin = getAdminDb();
  const q = searchParams.q?.trim() ?? '';
  const page = Math.max(1, parseInt(searchParams.page ?? '1'));
  const perPage = 25;

  const where = {
    AND: [
      q
        ? {
            OR: [
              { name: { contains: q, mode: 'insensitive' as const } },
              { slug: { contains: q, mode: 'insensitive' as const } },
              { rnc: { contains: q, mode: 'insensitive' as const } },
            ],
          }
        : {},
      searchParams.status ? { status: searchParams.status as never } : {},
      searchParams.ecf ? { ecfStatus: searchParams.ecf as never } : {},
    ],
  };

  const [tenants, total] = await Promise.all([
    admin.tenant.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * perPage,
      take: perPage,
      include: {
        _count: { select: { restaurants: true, users: true } },
      },
    }),
    admin.tenant.count({ where }),
  ]);

  const totalPages = Math.ceil(total / perPage);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-ink">Restaurantes</h1>
          <p className="text-sm text-muted mt-0.5">{total} tenants en total</p>
        </div>
      </div>

      {/* Filters */}
      <form method="GET" className="flex gap-3 mb-5 flex-wrap">
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar por nombre, slug o RNC…"
          className="flex-1 min-w-48 px-3.5 py-2 bg-white border border-line rounded-lg text-sm outline-none focus:border-ink"
        />
        <select name="status" defaultValue={searchParams.status ?? ''} className="px-3 py-2 bg-white border border-line rounded-lg text-sm outline-none">
          <option value="">Todos los estados</option>
          <option value="PENDING">Pendiente</option>
          <option value="ACTIVE">Activo</option>
          <option value="SUSPENDED">Suspendido</option>
          <option value="CHURNED">Churned</option>
        </select>
        <select name="ecf" defaultValue={searchParams.ecf ?? ''} className="px-3 py-2 bg-white border border-line rounded-lg text-sm outline-none">
          <option value="">Todos e-CF</option>
          <option value="NONE">Sin iniciar</option>
          <option value="PENDING_PAYMENT">Pend. Pago</option>
          <option value="PENDING_REVIEW">En Revisión</option>
          <option value="IN_PROGRESS">En Proceso</option>
          <option value="ACTIVE">Activo</option>
          <option value="REJECTED">Rechazado</option>
        </select>
        <button type="submit" className="px-4 py-2 bg-ink text-white text-sm font-semibold rounded-lg hover:opacity-90">
          Buscar
        </button>
      </form>

      {/* Table */}
      <div className="bg-white border border-line rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-bg-2 border-b border-line">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Restaurante</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Estado</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Plan</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wider">e-CF</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Locales / Usuarios</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Creado</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {tenants.map((t) => (
              <tr key={t.id} className="hover:bg-bg-2 transition-colors">
                <td className="px-4 py-3">
                  <div className="font-semibold text-ink">{t.name}</div>
                  <div className="text-xs text-muted">{t.slug}</div>
                </td>
                <td className="px-4 py-3"><StatusBadge value={t.status} /></td>
                <td className="px-4 py-3"><StatusBadge value={t.plan} /></td>
                <td className="px-4 py-3"><StatusBadge value={t.ecfStatus} /></td>
                <td className="px-4 py-3 text-muted">
                  {t._count.restaurants} local{t._count.restaurants !== 1 ? 'es' : ''} · {t._count.users} usuario{t._count.users !== 1 ? 's' : ''}
                </td>
                <td className="px-4 py-3 text-muted text-xs">
                  {new Date(t.createdAt).toLocaleDateString('es-DO')}
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/tenants/${t.id}`} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">
                    Ver →
                  </Link>
                </td>
              </tr>
            ))}
            {tenants.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-muted text-sm">
                  No se encontraron tenants
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm text-muted">
          <span>Página {page} de {totalPages}</span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link href={`?q=${q}&status=${searchParams.status ?? ''}&ecf=${searchParams.ecf ?? ''}&page=${page - 1}`}
                className="px-3 py-1.5 border border-line rounded-lg hover:bg-bg-3">
                ← Anterior
              </Link>
            )}
            {page < totalPages && (
              <Link href={`?q=${q}&status=${searchParams.status ?? ''}&ecf=${searchParams.ecf ?? ''}&page=${page + 1}`}
                className="px-3 py-1.5 border border-line rounded-lg hover:bg-bg-3">
                Siguiente →
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
