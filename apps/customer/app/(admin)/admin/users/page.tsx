import { getAdminDb } from '@mesero/db';
import { StatusBadge } from '../../components/StatusBadge';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function UsersPage({
  searchParams,
}: {
  searchParams: { q?: string; page?: string };
}) {
  const admin = getAdminDb();
  const q = searchParams.q?.trim() ?? '';
  const page = Math.max(1, parseInt(searchParams.page ?? '1'));
  const perPage = 40;

  const where = q
    ? { OR: [{ email: { contains: q, mode: 'insensitive' as const } }, { name: { contains: q, mode: 'insensitive' as const } }] }
    : {};

  const [users, total] = await Promise.all([
    admin.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * perPage,
      take: perPage,
      include: {
        tenants: {
          include: { tenant: { select: { id: true, name: true } } },
        },
      },
    }),
    admin.user.count({ where }),
  ]);

  const totalPages = Math.ceil(total / perPage);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-ink">Usuarios</h1>
          <p className="text-sm text-muted mt-0.5">{total} usuarios en total</p>
        </div>
      </div>

      <form method="GET" className="flex gap-3 mb-5">
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar por email o nombre…"
          className="flex-1 max-w-md px-3.5 py-2 bg-white border border-line rounded-lg text-sm outline-none focus:border-ink"
        />
        <button type="submit" className="px-4 py-2 bg-ink text-white text-sm font-semibold rounded-lg hover:opacity-90">
          Buscar
        </button>
      </form>

      <div className="bg-white border border-line rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-bg-2 border-b border-line">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Email</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Nombre</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Tenants</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Staff</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Último acceso</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Creado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-bg-2 transition-colors">
                <td className="px-4 py-3 font-medium text-ink">{u.email}</td>
                <td className="px-4 py-3 text-muted">{u.name ?? '—'}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-1">
                    {u.tenants.map((m) => (
                      <div key={m.tenantId} className="flex items-center gap-1.5">
                        <Link href={`/admin/tenants/${m.tenantId}`} className="text-xs text-indigo-600 hover:underline">
                          {m.tenant.name}
                        </Link>
                        <StatusBadge value={m.role} />
                      </div>
                    ))}
                    {u.tenants.length === 0 && <span className="text-xs text-muted">Sin tenant</span>}
                  </div>
                </td>
                <td className="px-4 py-3">
                  {u.isMeseroStaff && <span className="text-xs font-bold px-2 py-0.5 bg-red-100 text-red-700 rounded-full">STAFF</span>}
                </td>
                <td className="px-4 py-3 text-xs text-muted">
                  {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString('es-DO') : 'Nunca'}
                </td>
                <td className="px-4 py-3 text-xs text-muted">
                  {new Date(u.createdAt).toLocaleDateString('es-DO')}
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-12 text-center text-muted text-sm">No se encontraron usuarios</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm text-muted">
          <span>Página {page} de {totalPages}</span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link href={`?q=${q}&page=${page - 1}`} className="px-3 py-1.5 border border-line rounded-lg hover:bg-bg-3">← Anterior</Link>
            )}
            {page < totalPages && (
              <Link href={`?q=${q}&page=${page + 1}`} className="px-3 py-1.5 border border-line rounded-lg hover:bg-bg-3">Siguiente →</Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
