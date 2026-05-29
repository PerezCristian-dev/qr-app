/**
 * POST /api/reviews — submit a post-meal review.
 */

import { NextResponse } from 'next/server';
import { ReviewSubmitSchema } from '@mesero/shared';

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = ReviewSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed', issues: parsed.error.issues }, { status: 400 });
  }

  // PHASE 1 TODO: persist via getDb(tenantId).review.create({ data: ... })

  return NextResponse.json({ ok: true });
}
