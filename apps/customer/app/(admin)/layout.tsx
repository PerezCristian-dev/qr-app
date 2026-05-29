import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import Link from 'next/link';
import { MeseroLogo } from '@/components/MeseroLogo';
import ImpersonationBanner from './components/ImpersonationBanner';
import BodyClass from '../(dashboard)/BodyClass';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.isMeseroStaff) redirect('/dashboard/login');

  return (
    <>
    <BodyClass className="admin" />
    <div className="flex h-screen w-screen bg-bg-2 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-60 bg-[#1a0a0a] flex flex-col shrink-0">
        {/* Logo */}
        <div className="px-5 pt-6 pb-5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <MeseroLogo size={20} variant="mark" className="text-white" />
            <div className="text-white font-bold text-lg tracking-tight">Mesero</div>
            <span className="ml-1 text-[9px] font-bold px-1.5 py-0.5 rounded bg-red-500 text-white tracking-wider">ADMIN</span>
          </div>
          <div className="text-white/40 text-xs mt-1.5">{session.user.email}</div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 flex flex-col gap-0.5 overflow-y-auto">
          <NavSection label="Tenants">
            <NavItem href="/admin" label="Dashboard" icon={<IconHome />} exact />
            <NavItem href="/admin/tenants" label="Restaurantes" icon={<IconBuilding />} />
            <NavItem href="/admin/users" label="Usuarios" icon={<IconUsers />} />
          </NavSection>
          <NavSection label="Certificaciones">
            <NavItem href="/admin/ecf" label="Cola e-CF" icon={<IconReceipt />} />
          </NavSection>
        </nav>

        {/* Back to dashboard */}
        <div className="px-4 py-4 border-t border-white/10">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-white/40 hover:text-white/70 text-xs transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="2">
              <path d="M10 12L6 8l4-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Salir del admin
          </Link>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <ImpersonationBanner />
        <main className="flex-1 min-h-0 overflow-y-auto bg-bg-2">
          {children}
        </main>
      </div>
    </div>
    </>
  );
}

function NavSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <div className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-widest text-white/25">{label}</div>
      {children}
    </div>
  );
}

function NavItem({ href, label, icon, exact }: { href: string; label: string; icon: React.ReactNode; exact?: boolean }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/10 transition-colors"
    >
      <span className="w-4 h-4 shrink-0 opacity-70">{icon}</span>
      <span className="flex-1">{label}</span>
    </Link>
  );
}

function IconHome() {
  return <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 6.5L8 2l6 4.5V14H10v-3H6v3H2V6.5z" strokeLinejoin="round" /></svg>;
}
function IconBuilding() {
  return <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="4" width="12" height="10" rx="1" /><path d="M5 14V9h6v5" /><path d="M6 4V2h4v2" /></svg>;
}
function IconUsers() {
  return <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="6" cy="5" r="2.5" /><path d="M1 13c0-2.8 2.2-4 5-4s5 1.2 5 4" strokeLinecap="round" /><path d="M11 2a2.5 2.5 0 010 5M15 13c0-2-1.3-3.2-3-3.7" strokeLinecap="round" /></svg>;
}
function IconReceipt() {
  return <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 1h8a1 1 0 011 1v12l-2-1.5L9 14l-2-1.5L5 14l-2-1.5V2a1 1 0 011-1z" /><line x1="6" y1="5" x2="10" y2="5" /><line x1="6" y1="8" x2="10" y2="8" /></svg>;
}
