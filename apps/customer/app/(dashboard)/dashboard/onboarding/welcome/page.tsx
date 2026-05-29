import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import { getDb } from '@mesero/db';
import Link from 'next/link';
import { MeseroLogo } from '@/components/MeseroLogo';

export default async function WelcomePage() {
  const session = await auth();
  if (!session) redirect('/dashboard/login');

  const tenant = await getActiveTenant();
  if (!tenant) redirect('/dashboard/login');

  const db = getDb(tenant.tenantId);
  const [restaurant, menuCount, tableCount] = await Promise.all([
    db.restaurant.findFirst({ where: { tenantId: tenant.tenantId }, select: { id: true, name: true, slug: true } }),
    db.menuItem.count({ where: { tenantId: tenant.tenantId } }),
    db.restaurantTable.count({ where: { tenantId: tenant.tenantId } }),
  ]);

  if (!restaurant) redirect('/dashboard/login');

  const steps = [
    {
      done: menuCount > 0,
      icon: '🍽️',
      title: 'Agrega tu menú',
      desc: 'Crea categorías y platos con precio, descripción y emoji.',
      href: '/dashboard/menu',
      cta: 'Ir al menú',
    },
    {
      done: tableCount > 0,
      icon: '🪑',
      title: 'Crea tus mesas',
      desc: 'Cada mesa genera un código QR único para tus clientes.',
      href: '/dashboard/tables',
      cta: 'Crear mesas',
    },
    {
      done: false,
      icon: '📱',
      title: 'Prueba el QR',
      desc: `Escanea un QR desde tu celular o visita la demo en vivo.`,
      href: `/m/${restaurant.slug}/1`,
      cta: 'Ver demo',
      external: true,
    },
  ];

  const doneCount = steps.filter((s) => s.done).length;
  const allDone = doneCount === steps.length;

  return (
    <div className="p-8 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-ink flex items-center justify-center shrink-0">
          <MeseroLogo size={24} variant="mark" className="text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">
            {allDone ? '¡Todo listo!' : `Bienvenido a Mesero, ${session.user.name?.split(' ')[0] ?? 'amigo'}`}
          </h1>
          <p className="text-sm text-muted mt-0.5">
            {allDone
              ? `${restaurant.name} está listo para recibir pedidos.`
              : 'Completa estos pasos para empezar a recibir pedidos.'}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      {!allDone && (
        <div className="mb-6">
          <div className="flex justify-between text-xs text-muted mb-1.5">
            <span>{doneCount} de {steps.length} completados</span>
            <span>{Math.round((doneCount / steps.length) * 100)}%</span>
          </div>
          <div className="h-1.5 bg-bg-3 rounded-full overflow-hidden">
            <div
              className="h-full bg-ink rounded-full transition-all duration-500"
              style={{ width: `${(doneCount / steps.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Steps */}
      <div className="flex flex-col gap-3 mb-8">
        {steps.map((step) => (
          <div
            key={step.title}
            className={`flex items-center gap-4 p-4 rounded-2xl border transition-colors ${
              step.done ? 'bg-bg-2 border-line opacity-60' : 'bg-white border-line shadow-sm'
            }`}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${step.done ? 'bg-bg-3' : 'bg-bg-2'}`}>
              {step.done ? '✓' : step.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className={`font-semibold text-sm ${step.done ? 'line-through text-muted' : 'text-ink'}`}>
                {step.title}
              </div>
              <div className="text-xs text-muted mt-0.5">{step.desc}</div>
            </div>
            {!step.done && (
              <Link
                href={step.href}
                target={step.external ? '_blank' : undefined}
                className="shrink-0 px-3.5 py-2 rounded-lg bg-ink text-white text-xs font-semibold hover:opacity-90 transition-opacity"
              >
                {step.cta}
              </Link>
            )}
          </div>
        ))}
      </div>

      <Link
        href="/dashboard"
        className="text-sm text-muted underline"
      >
        Ir al dashboard →
      </Link>
    </div>
  );
}
