import { NextResponse } from 'next/server';
import { getAdminDb } from '@mesero/db';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const admin = getAdminDb();
  const order = await admin.order.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      shortCode: true,
      status: true,
      receivedAt: true,
      preparingAt: true,
      readyAt: true,
      servedAt: true,
      cancelledAt: true,
    },
  });

  if (!order) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json({
    id: order.id,
    shortCode: order.shortCode,
    status: order.status.toLowerCase(),
    receivedAt: order.receivedAt,
    preparingAt: order.preparingAt,
    readyAt: order.readyAt,
    servedAt: order.servedAt,
    cancelledAt: order.cancelledAt,
  });
}
