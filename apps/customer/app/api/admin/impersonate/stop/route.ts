import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST() {
  const session = await auth();
  if (!session?.isMeseroStaff) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  cookies().delete('mesero_impersonate');
  return NextResponse.json({ ok: true });
}
