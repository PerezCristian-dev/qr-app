import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;

  // Let NextAuth handle its own routes (login, check-email, all /api/auth/*)
  const isPublic =
    pathname.startsWith('/dashboard/login') ||
    pathname.startsWith('/dashboard/check-email') ||
    pathname.startsWith('/dashboard/register') ||
    pathname.startsWith('/dashboard/auth-error') ||
    pathname.startsWith('/api/auth');

  if (isPublic) return NextResponse.next();

  // NextAuth v5 database strategy: cookie is set by /api/auth/callback/* before
  // redirecting here. Check both secure and non-secure cookie names.
  const sessionToken =
    req.cookies.get('authjs.session-token')?.value ??
    req.cookies.get('__Secure-authjs.session-token')?.value;

  if (!sessionToken) {
    const url = new URL('/dashboard/login', req.url);
    url.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Exclude /api/auth/* from the matcher entirely so NextAuth callback
  // never gets caught by this middleware
  matcher: ['/dashboard/:path*', '/admin/:path*'],
};
