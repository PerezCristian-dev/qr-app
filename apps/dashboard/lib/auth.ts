import NextAuth from 'next-auth';
import { PrismaAdapter } from '@auth/prisma-adapter';
import Resend from 'next-auth/providers/resend';
import { Resend as ResendClient } from 'resend';
import { getAdminDb } from '@mesero/db';
import { magicLinkEmail } from './email-template';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      image?: string | null;
    };
    tenants: Array<{
      id: string;
      slug: string;
      name: string;
      role: string;
    }>;
    isMeseroStaff: boolean;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(getAdminDb()),
  providers: [
    Resend({
      apiKey: process.env.RESEND_API_KEY ?? 'dev-no-key',
      from: process.env.EMAIL_FROM ?? 'noreply@mesero.do',
      // Override send so we don't hit Resend API in dev
      async sendVerificationRequest({ identifier: email, url }) {
        if (!process.env.RESEND_API_KEY) {
          console.log('\n🔗 Magic link for', email);
          console.log(url, '\n');
          return;
        }
        const resend = new ResendClient(process.env.RESEND_API_KEY);
        const { error } = await resend.emails.send({
          from: process.env.EMAIL_FROM ?? 'Mesero <onboarding@resend.dev>',
          to: [email],
          subject: 'Tu enlace para entrar a Mesero',
          html: magicLinkEmail(url),
        });
        if (error) throw new Error(`Resend error: ${error.message}`);
      },
    }),
  ],
  session: { strategy: 'database', maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: '/login', verifyRequest: '/check-email', error: '/login' },
  callbacks: {
    async session({ session, user }) {
      const admin = getAdminDb();
      const memberships = await admin.userOnTenant.findMany({
        where: { userId: user.id, isActive: true },
        include: {
          tenant: { select: { id: true, slug: true, name: true } },
        },
      });
      session.user.id = user.id;
      session.tenants = memberships.map((m) => ({
        id: m.tenant.id,
        slug: m.tenant.slug,
        name: m.tenant.name,
        role: m.role,
      }));
      session.isMeseroStaff = (user as { isMeseroStaff?: boolean }).isMeseroStaff ?? false;
      return session;
    },
  },
});
