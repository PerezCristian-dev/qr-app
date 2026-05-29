import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import { getDb } from '@mesero/db';
import LogoUpload from './LogoUpload';

export default async function SettingsPage() {
  const session = await auth();
  if (!session) redirect('/dashboard/login');

  const tenant = await getActiveTenant();
  if (!tenant) redirect('/dashboard/login');

  const db = getDb(tenant.tenantId);
  const restaurant = await db.restaurant.findFirst({
    where: { tenantId: tenant.tenantId },
    select: { id: true, name: true, logoUrl: true },
  });

  if (!restaurant) {
    return <div className="p-8 text-ink/60">No hay restaurante configurado.</div>;
  }

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-xl font-bold text-ink tracking-tight mb-1">Configuración</h1>
      <p className="text-sm text-muted mb-8">Personaliza tu restaurante en la app del cliente.</p>

      <section className="bg-white rounded-2xl border border-line p-6">
        <h2 className="text-sm font-semibold text-ink mb-0.5">Logo del restaurante</h2>
        <p className="text-xs text-muted mb-5">
          Se muestra en la pantalla de bienvenida cuando los clientes escanean el QR. JPG, PNG, WebP o SVG, máx. 2 MB.
        </p>
        <LogoUpload restaurantId={restaurant.id} currentLogoUrl={restaurant.logoUrl} restaurantName={restaurant.name} />
      </section>
    </div>
  );
}
