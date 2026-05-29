import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import { EcfOnboardingForm } from './EcfOnboardingForm';

export default async function EcfOnboardingPage() {
  const session = await auth();
  if (!session) redirect('/dashboard/login');

  const tenant = await getActiveTenant();
  if (!tenant) redirect('/dashboard');

  // Already active — no need to onboard again
  if (tenant.ecfStatus === 'ACTIVE') {
    redirect('/dashboard/ecf/status');
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-ink mb-1">
        Activar Facturacion Electronica (e-CF)
      </h1>
      <p className="text-muted text-sm mb-8">
        Completa los datos para iniciar el proceso de certificacion ante la DGII.
      </p>
      <EcfOnboardingForm />
    </div>
  );
}
