import { getDb } from '@mesero/db';

/**
 * Atomically allocate the next NCF from the tenant's active range.
 * Uses a Prisma transaction to prevent race conditions.
 */
export async function allocateNCF(tenantId: string, ncfType = 'B02'): Promise<string> {
  const db = getDb(tenantId);

  // Use $queryRaw for atomic fetch-and-increment to avoid column comparison issues in Prisma
  // Fetch all active ranges and pick the first with room
  const ranges = await db.ncfRange.findMany({
    where: { ncfType, isActive: true },
    orderBy: { rangeFrom: 'asc' },
  });

  const range = ranges.find((r) => r.nextSequence <= r.rangeTo);
  if (!range) {
    throw new Error('No active NCF range available. Purchase more from DGII.');
  }

  // Atomically increment: use optimistic update with version check
  const updated = await db.ncfRange.updateMany({
    where: { id: range.id, nextSequence: range.nextSequence },
    data: { nextSequence: range.nextSequence + 1 },
  });

  if (updated.count === 0) {
    // Concurrent update, retry once
    return allocateNCF(tenantId, ncfType);
  }

  return `${range.prefix}${String(range.nextSequence).padStart(8, '0')}`;
}
