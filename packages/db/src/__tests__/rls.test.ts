/**
 * RLS isolation tests.
 * Requires a live Postgres with RLS migrations applied.
 * Run: pnpm --filter @mesero/db test
 */
import { describe, it, expect, afterAll } from 'vitest';
import { getDb, getAdminDb } from '../client.js';

const TENANT_A = 'test-tenant-a';
const TENANT_B = 'test-tenant-b';

afterAll(async () => {
  const admin = getAdminDb();
  // Cleanup test data
  await admin.restaurant.deleteMany({ where: { slug: { startsWith: 'rls-test-' } } });
  await admin.tenant.deleteMany({ where: { slug: { in: [TENANT_A, TENANT_B] } } });
  await admin.$disconnect();
});

describe('Multi-tenant isolation', () => {
  it('cannot SELECT another tenant rows', async () => {
    const admin = getAdminDb();

    // Create two isolated tenants
    const tenantA = await admin.tenant.upsert({
      where: { slug: TENANT_A },
      update: {},
      create: { slug: TENANT_A, name: 'Test Tenant A', status: 'ACTIVE' },
    });
    const tenantB = await admin.tenant.upsert({
      where: { slug: TENANT_B },
      update: {},
      create: { slug: TENANT_B, name: 'Test Tenant B', status: 'ACTIVE' },
    });

    // Create a restaurant in tenant A
    const dbA = getDb(tenantA.id);
    const restaurant = await dbA.restaurant.create({
      data: {
        tenantId: tenantA.id,
        slug: 'rls-test-isolation',
        name: 'RLS Test Restaurant',
        timezone: 'America/Santo_Domingo',
      },
    });

    // Tenant B should not be able to see tenant A's restaurant
    const dbB = getDb(tenantB.id);
    const result = await dbB.restaurant.findUnique({ where: { id: restaurant.id } });
    expect(result).toBeNull();
  });

  it('cannot UPDATE another tenant rows', async () => {
    const admin = getAdminDb();
    const tenantA = await admin.tenant.findUnique({ where: { slug: TENANT_A } });
    const tenantB = await admin.tenant.findUnique({ where: { slug: TENANT_B } });
    if (!tenantA || !tenantB) return;

    const dbA = getDb(tenantA.id);
    const restaurant = await dbA.restaurant.findFirst({
      where: { slug: 'rls-test-isolation' },
    });
    if (!restaurant) return;

    const dbB = getDb(tenantB.id);
    // Update on tenant B's DB client scoped to tenant B — should not find tenant A's row
    await dbB.restaurant.updateMany({
      where: { id: restaurant.id, name: 'RLS Test Restaurant' },
      data: { name: 'Hacked by B' },
    });

    // Verify the name is unchanged
    const check = await dbA.restaurant.findUnique({ where: { id: restaurant.id } });
    expect(check?.name).toBe('RLS Test Restaurant');
  });
});
