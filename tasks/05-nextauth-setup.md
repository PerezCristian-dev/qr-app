---
status: pending
phase: 1
estimated: 1 day
depends_on: [01]
---

# Task 05: NextAuth setup + dashboard auth

## Goal
Implement email magic link auth on the dashboard. Restaurant staff log in by entering their email and clicking a link sent to their inbox. Sessions persist 30 days. Routes under `/(dashboard)/...` are protected and resolve the active tenant from the session.

## Why this matters
Without auth, anyone with the dashboard URL could see/modify any restaurant's data. Auth is also where the multi-tenant story finally connects — the session tells us which tenant(s) the user belongs to.

## Acceptance criteria
- [ ] Visiting `/dashboard/orders` while logged out redirects to `/login`.
- [ ] Submitting an email on `/login` sends a magic link via Resend (or SendGrid) and shows a "check your inbox" page.
- [ ] Clicking the link signs the user in and lands them on `/dashboard`.
- [ ] After login, every page in the `(dashboard)` route group can access the active tenant via a server-side `getActiveTenant()` helper.
- [ ] Logging out clears the session.
- [ ] If a user has access to multiple tenants, a tenant switcher appears in the top bar (defer the UI; the data model must support it).
- [ ] Mesero-staff users (`isMeseroStaff: true`) see an "Impersonate" picker that lets them act as any tenant. Each impersonation writes an `AuditLog` entry.

## Files
- `apps/dashboard/lib/auth.ts` — new: NextAuth config
- `apps/dashboard/app/api/auth/[...nextauth]/route.ts` — new: NextAuth handler
- `apps/dashboard/app/login/page.tsx` — wire up magic link form
- `apps/dashboard/app/check-email/page.tsx` — new: post-submit confirmation
- `apps/dashboard/middleware.ts` — new: redirect unauthenticated users
- `apps/dashboard/app/(dashboard)/layout.tsx` — new: auth-protected layout group
- `apps/dashboard/lib/tenant.ts` — new: server-side `getActiveTenant()` helper
- `packages/db/prisma/schema.prisma` — already has Account/Session/VerificationToken models, no changes needed
- `apps/dashboard/.env.local` — add `RESEND_API_KEY`, `EMAIL_FROM`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`

## Approach

### 1. Choose the email provider
Recommended: **Resend**. It has a free tier, simple API, great DX, and works perfectly with NextAuth's EmailProvider.

```bash
pnpm --filter @mesero/dashboard add next-auth@beta @auth/prisma-adapter resend
```

(`next-auth@beta` is v5. The `@auth/prisma-adapter` works with both v4 and v5; double-check API.)

### 2. NextAuth config
```ts
// apps/dashboard/lib/auth.ts
import NextAuth from 'next-auth';
import EmailProvider from 'next-auth/providers/nodemailer';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { getAdminDb } from '@mesero/db';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(getAdminDb() as any),
  providers: [
    EmailProvider({
      from: process.env.EMAIL_FROM!,
      sendVerificationRequest: async ({ identifier: email, url }) => {
        await resend.emails.send({
          from: process.env.EMAIL_FROM!,
          to: email,
          subject: 'Tu enlace para entrar a Mesero',
          html: magicLinkHtml(url),
        });
      },
    }),
  ],
  session: { strategy: 'database', maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: '/login', verifyRequest: '/check-email' },
  callbacks: {
    async session({ session, user }) {
      // Attach the user's tenant memberships
      const memberships = await getAdminDb().userOnTenant.findMany({
        where: { userId: user.id, isActive: true },
        include: { tenant: { select: { id: true, slug: true, name: true } } },
      });
      session.user.id = user.id;
      session.tenants = memberships.map((m) => ({
        id: m.tenant.id,
        slug: m.tenant.slug,
        name: m.tenant.name,
        role: m.role,
      }));
      session.isMeseroStaff = (user as any).isMeseroStaff ?? false;
      return session;
    },
  },
});

function magicLinkHtml(url: string) {
  return `
    <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;">
      <h1 style="font-size:22px;margin:0 0 12px;">Entrar a Mesero</h1>
      <p>Haz clic en el botón para iniciar sesión:</p>
      <a href="${url}" style="display:inline-block;background:#0A0A0A;color:#fff;padding:14px 22px;border-radius:10px;text-decoration:none;font-weight:600;margin:16px 0;">Iniciar sesión</a>
      <p style="color:#666;font-size:13px;">Este enlace expira en 15 minutos. Si no fuiste tú, ignora este correo.</p>
    </div>
  `;
}
```

### 3. The handler route
```ts
// apps/dashboard/app/api/auth/[...nextauth]/route.ts
export { GET, POST } from '@/lib/auth';
```

(Wait — actually with NextAuth v5 the export is via `handlers`:)
```ts
import { handlers } from '@/lib/auth';
export const { GET, POST } = handlers;
```

### 4. Middleware to protect routes
```ts
// apps/dashboard/middleware.ts
import { auth } from './lib/auth';

export default auth((req) => {
  const isAuthRoute = req.nextUrl.pathname.startsWith('/login') ||
                      req.nextUrl.pathname.startsWith('/check-email') ||
                      req.nextUrl.pathname.startsWith('/api/auth');
  if (isAuthRoute) return;
  if (!req.auth) {
    const url = new URL('/login', req.url);
    url.searchParams.set('next', req.nextUrl.pathname);
    return Response.redirect(url);
  }
});

export const config = {
  matcher: ['/((?!_next|favicon.ico).*)'],
};
```

### 5. Active tenant helper
```ts
// apps/dashboard/lib/tenant.ts
import { auth } from './auth';
import { cookies } from 'next/headers';

export async function getActiveTenant() {
  const session = await auth();
  if (!session?.user) return null;

  // Mesero staff impersonation: read from cookie if present
  const impersonating = cookies().get('mesero_impersonate')?.value;
  if (session.isMeseroStaff && impersonating) {
    return { tenantId: impersonating, role: 'MESERO_STAFF' as const };
  }

  // Default: pick the user's first tenant. UI can switch via cookie.
  const preferredTenantId = cookies().get('mesero_active_tenant')?.value;
  const tenant = preferredTenantId
    ? session.tenants.find((t) => t.id === preferredTenantId)
    : session.tenants[0];
  if (!tenant) return null;
  return { tenantId: tenant.id, role: tenant.role };
}
```

### 6. Login page wiring
```tsx
// apps/dashboard/app/login/page.tsx
'use client';
import { signIn } from 'next-auth/react';
import { useState } from 'react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  return (
    <form onSubmit={async (e) => {
      e.preventDefault();
      setSubmitting(true);
      await signIn('email', { email, callbackUrl: '/' });
    }}>
      <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
      <button type="submit" disabled={submitting}>Enviar enlace</button>
    </form>
  );
}
```

(NextAuth handles the redirect to `/check-email` automatically.)

### 7. Add the dashboard layout
```tsx
// apps/dashboard/app/(dashboard)/layout.tsx
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect('/login');
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1">
        <Topbar tenants={session.tenants} active={...} />
        {children}
      </main>
    </div>
  );
}
```

(Sidebar and Topbar are placeholder components — Task 06 fleshes them out.)

## Gotchas
- NextAuth v5 (beta) has different APIs from v4 — pin the version in package.json. Read [the migration doc](https://authjs.dev/getting-started/migrating-to-v5).
- The Prisma adapter requires the `Account`, `Session`, `User`, `VerificationToken` tables — they're already in our schema.
- `EmailProvider` requires a `from` address that's verified in Resend (or whichever provider).
- Magic link tokens are single-use. Don't try to "remember" them.
- For local dev, set `EMAIL_FROM=onboarding@resend.dev` to use Resend's test sender. Production needs a real verified domain.
- Add a Mesero-staff user via the seed script: `seed.ts` should create one user with `isMeseroStaff: true`.
- The cookie-based tenant switcher is fine for now. When we have a real switcher UI in Task 06, it'll set the cookie via a server action.

## Manual verification
1. `pnpm dev:dashboard`
2. Visit `http://localhost:3001/dashboard/orders` → redirected to `/login?next=/dashboard/orders`.
3. Enter your email, submit. See "check your inbox" page.
4. Open Resend dashboard or check email — link arrives.
5. Click link → land on `/dashboard`.
6. Refresh — still logged in (database session).
7. In Prisma Studio, manually insert a `User` with `isMeseroStaff: true` and a `UserOnTenant` linking them to Sabor Criollo with role `OWNER`.
8. Repeat login with that email — `session.tenants` has one entry; `isMeseroStaff` is true.
9. Sign out (you'll add a button later — for now, manually delete the Session row).

## What's next
[Task 06: Dashboard layout + live order queue](./06-dashboard-order-queue.md)

---

## Completion notes
*(fill in when status: done)*
