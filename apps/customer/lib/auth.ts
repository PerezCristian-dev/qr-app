import NextAuth from 'next-auth';
import { PrismaAdapter } from '@auth/prisma-adapter';
import Nodemailer from 'next-auth/providers/nodemailer';
import { Resend } from 'resend';
import { getAdminDb } from '@mesero/db';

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

function buildAdapter() {
  const db = getAdminDb();
  const base = PrismaAdapter(db);
  return {
    ...base,
    // PrismaAdapter throws P2025 when deleting a session that was already
    // removed (e.g. manually cleared during dev). Swallow it so login succeeds.
    async deleteSession(sessionToken: string) {
      try {
        await db.session.delete({ where: { sessionToken } });
      } catch (e: unknown) {
        if ((e as { code?: string }).code !== 'P2025') throw e;
      }
    },
  };
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: buildAdapter(),
  providers: [
    Nodemailer({
      server: 'smtp://localhost:25', // not used in dev; overridden below
      from: process.env.EMAIL_FROM ?? 'noreply@mesero.do',
      async sendVerificationRequest({ identifier: email, url }) {
        if (!process.env.RESEND_API_KEY) {
          process.stdout.write(`\n\n========== MAGIC LINK ==========\nEmail: ${email}\n${url}\n================================\n\n`);
          return;
        }
        const resend = new Resend(process.env.RESEND_API_KEY);
        const { error } = await resend.emails.send({
          from: process.env.EMAIL_FROM ?? 'Mesero <onboarding@resend.dev>',
          to: [email],
          subject: 'Tu enlace para entrar a Mesero',
          html: `<p>Haz clic en el enlace para iniciar sesión:</p><p><a href="${url}">Iniciar sesión en Mesero</a></p><p>El enlace expira en 15 minutos.</p>`,
        });
        if (error) throw new Error(`Resend error: ${error.message}`);
      },
    }),
  ],
  session: { strategy: 'database', maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: '/dashboard/login', verifyRequest: '/dashboard/check-email', error: '/dashboard/auth-error' },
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
