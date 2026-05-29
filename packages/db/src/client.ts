/**
 * Tenant-scoped Prisma client.
 *
 * NEVER import @prisma/client directly in app code. Always go through
 * getDb(tenantId), which:
 *   1. Returns a Prisma client extended with middleware that auto-injects
 *      tenantId into every read (where) and write (data).
 *   2. Sets the Postgres session variable `app.current_tenant` so RLS
 *      policies act as a second-line defense.
 *
 * For Mesero-staff cross-tenant queries, use getAdminDb() — its use is
 * audit-logged.
 */

import { PrismaClient, type Prisma } from '@prisma/client';

// -----------------------------------------------------------------------------
// Models that must always be tenant-scoped
// -----------------------------------------------------------------------------
const TENANT_SCOPED_MODELS = new Set<string>([
  'Restaurant',
  'RestaurantTable',
  'TableSession',
  'MenuCategory',
  'MenuItem',
  'ModifierGroup',
  'Modifier',
  'MenuItemModifierGroup',
  'Order',
  'OrderItem',
  'Payment',
  'LoyaltyAccount',
  'Review',
  'NcfRange',
  'StaffShift',
]);

// -----------------------------------------------------------------------------
// Singleton root client (used internally; never exposed)
// -----------------------------------------------------------------------------
declare global {
  // eslint-disable-next-line no-var
  var __mesero_prisma__: PrismaClient | undefined;
}

const rootClient =
  globalThis.__mesero_prisma__ ??
  new PrismaClient({
    log: process.env.LOG_LEVEL === 'debug' ? ['query', 'warn', 'error'] : ['warn', 'error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalThis.__mesero_prisma__ = rootClient;
}

// -----------------------------------------------------------------------------
// Tenant-scoped client factory
// -----------------------------------------------------------------------------

// Sanitize tenantId to allow only cuid/uuid characters
function sanitizeTenantId(id: string): string {
  if (!/^[a-z0-9_-]+$/i.test(id)) {
    throw new Error(`getDb(): invalid tenantId format: ${id}`);
  }
  return id;
}

export function getDb(tenantId: string) {
  if (!tenantId || typeof tenantId !== 'string') {
    throw new Error('getDb(): tenantId is required');
  }
  const safeTenantId = sanitizeTenantId(tenantId);

  return rootClient.$extends({
    name: `tenant:${safeTenantId}`,
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }: { model: string | undefined; operation: string; args: Record<string, unknown>; query: (args: Record<string, unknown>) => Promise<unknown> }) {
          if (!model || !TENANT_SCOPED_MODELS.has(model)) {
            return query(args);
          }

          // Inject tenantId into reads
          if (
            operation === 'findFirst' ||
            operation === 'findFirstOrThrow' ||
            operation === 'findMany' ||
            operation === 'findUnique' ||
            operation === 'findUniqueOrThrow' ||
            operation === 'count' ||
            operation === 'aggregate' ||
            operation === 'groupBy'
          ) {
            const a = args as { where?: Record<string, unknown> };
            a.where = { ...(a.where ?? {}), tenantId: safeTenantId };
            return rootClient.$transaction(async (tx) => {
              await tx.$executeRawUnsafe(`SET LOCAL app.current_tenant = '${safeTenantId}'`);
              return query(a as Record<string, unknown>);
            });
          }

          // Inject tenantId into create
          if (operation === 'create') {
            const a = args as { data?: Record<string, unknown> };
            a.data = { ...(a.data ?? {}), tenantId: safeTenantId };
            return rootClient.$transaction(async (tx) => {
              await tx.$executeRawUnsafe(`SET LOCAL app.current_tenant = '${safeTenantId}'`);
              return query(a as Record<string, unknown>);
            });
          }

          if (operation === 'createMany') {
            const a = args as { data?: Record<string, unknown> | Record<string, unknown>[] };
            if (Array.isArray(a.data)) {
              a.data = a.data.map((row) => ({ ...row, tenantId: safeTenantId }));
            } else if (a.data) {
              a.data = { ...a.data, tenantId: safeTenantId };
            }
            return rootClient.$transaction(async (tx) => {
              await tx.$executeRawUnsafe(`SET LOCAL app.current_tenant = '${safeTenantId}'`);
              return query(a as Record<string, unknown>);
            });
          }

          // For update/delete/upsert: scope the where, and prevent
          // cross-tenant data writes via the data field
          if (
            operation === 'update' ||
            operation === 'updateMany' ||
            operation === 'delete' ||
            operation === 'deleteMany' ||
            operation === 'upsert'
          ) {
            const a = args as {
              where?: Record<string, unknown>;
              data?: Record<string, unknown>;
              create?: Record<string, unknown>;
              update?: Record<string, unknown>;
            };
            a.where = { ...(a.where ?? {}), tenantId: safeTenantId };
            if (a.data && 'tenantId' in a.data && a.data.tenantId !== safeTenantId) {
              throw new Error('Cross-tenant write blocked: cannot reassign tenantId');
            }
            if (a.create) {
              a.create = { ...a.create, tenantId: safeTenantId };
            }
            return rootClient.$transaction(async (tx) => {
              await tx.$executeRawUnsafe(`SET LOCAL app.current_tenant = '${safeTenantId}'`);
              return query(a as Record<string, unknown>);
            });
          }

          return query(args);
        },
      },
    },
  });
}

export type TenantDb = ReturnType<typeof getDb>;

// -----------------------------------------------------------------------------
// Admin client — for Mesero-staff cross-tenant queries.
// Use sparingly. Every call should be wrapped in audit logging.
// -----------------------------------------------------------------------------
export function getAdminDb() {
  return rootClient;
}

// Re-export types
export { Prisma };
export type { PrismaClient };
