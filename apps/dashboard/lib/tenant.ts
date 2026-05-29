import { auth } from './auth';
import { cookies } from 'next/headers';

export interface ActiveTenant {
  tenantId: string;
  role: string;
}

export async function getActiveTenant(): Promise<ActiveTenant | null> {
  const session = await auth();
  if (!session?.user) return null;

  const cookieStore = cookies();

  // Mesero staff impersonation via cookie
  if (session.isMeseroStaff) {
    const impersonating = cookieStore.get('mesero_impersonate')?.value;
    if (impersonating) {
      return { tenantId: impersonating, role: 'MESERO_STAFF' };
    }
  }

  // Use preferred tenant from cookie, fall back to first membership
  const preferredTenantId = cookieStore.get('mesero_active_tenant')?.value;
  const tenant = preferredTenantId
    ? session.tenants.find((t) => t.id === preferredTenantId)
    : session.tenants[0];

  if (!tenant) return null;
  return { tenantId: tenant.id, role: tenant.role };
}
