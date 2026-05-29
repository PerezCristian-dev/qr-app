import { auth } from '../auth';
import { cookies } from 'next/headers';
import { getAdminDb, type EcfStatus } from '@mesero/db';

export interface ActiveTenant {
  tenantId: string;
  role: string;
  plan: 'FREE' | 'PRO';
  ecfStatus: EcfStatus;
  ecfEnabled: boolean;
}

export async function getActiveTenant(): Promise<ActiveTenant | null> {
  const session = await auth();
  if (!session?.user) return null;

  const cookieStore = cookies();

  // Mesero staff impersonation via cookie
  if (session.isMeseroStaff) {
    const impersonating = cookieStore.get('mesero_impersonate')?.value;
    if (impersonating) {
      const admin = getAdminDb();
      const tenant = await admin.tenant.findUnique({
        where: { id: impersonating },
        select: { plan: true, ecfStatus: true, ecfEnabled: true },
      });
      return {
        tenantId: impersonating,
        role: 'MESERO_STAFF',
        plan: (tenant?.plan ?? 'FREE') as 'FREE' | 'PRO',
        ecfStatus: tenant?.ecfStatus ?? 'NONE',
        ecfEnabled: tenant?.ecfEnabled ?? false,
      };
    }
  }

  // Use preferred tenant from cookie, fall back to first membership
  const preferredTenantId = cookieStore.get('mesero_active_tenant')?.value;
  const tenant = preferredTenantId
    ? session.tenants.find((t) => t.id === preferredTenantId)
    : session.tenants[0];

  if (!tenant) return null;

  // Fetch plan + ecf from DB — session doesn't carry it
  const admin = getAdminDb();
  const tenantRecord = await admin.tenant.findUnique({
    where: { id: tenant.id },
    select: { plan: true, ecfStatus: true, ecfEnabled: true },
  });

  return {
    tenantId: tenant.id,
    role: tenant.role,
    plan: (tenantRecord?.plan ?? 'FREE') as 'FREE' | 'PRO',
    ecfStatus: tenantRecord?.ecfStatus ?? 'NONE',
    ecfEnabled: tenantRecord?.ecfEnabled ?? false,
  };
}
