import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import Link from 'next/link';
import BodyClass from './BodyClass';
import { MeseroLogo } from '@/components/MeseroLogo';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect('/dashboard/login');

  const tenant = await getActiveTenant();
  const role = tenant?.role ?? '';
  const plan = tenant?.plan ?? 'FREE';
  const ecfStatus = tenant?.ecfStatus ?? 'NONE';
  const tenantName = session.tenants[0]?.name ?? 'Restaurante';

  return (
    <>
    <BodyClass className="dashboard" />
    <div className="flex h-screen w-screen bg-bg-2 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-60 bg-ink flex flex-col shrink-0">
        {/* Logo + tenant */}
        <div className="px-5 pt-6 pb-5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <MeseroLogo size={20} variant="mark" className="text-white" />
            <div className="text-white font-bold text-lg tracking-tight">Mesero</div>
          </div>
          <div className="text-white/40 text-xs mt-1.5 truncate">{tenantName}</div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 flex flex-col gap-0.5 overflow-y-auto">
          <NavSection label="Principal">
            <NavItem href="/dashboard" label="Resumen" icon={<IconChart />} exact />
            <NavItem href="/dashboard/orders" label="Pedidos" icon={<IconOrders />} />
          </NavSection>
          <NavSection label="Gestión">
            <NavItem href="/dashboard/menu" label="Menú" icon={<IconMenu />} />
            <NavItem href="/dashboard/tables" label="Mesas" icon={<IconTable />} />
            <NavItem
              href="/dashboard/ecf/status"
              label="Facturación e-CF"
              icon={<IconReceipt />}
              badge={
                ecfStatus === 'NONE'
                  ? 'NUEVO'
                  : ecfStatus === 'ACTIVE'
                    ? undefined
                    : 'EN PROCESO'
              }
              badgeColor={ecfStatus === 'NONE' ? 'indigo' : 'amber'}
            />
          </NavSection>
          {(role === 'OWNER' || role === 'MESERO_STAFF') && (
            <NavSection label="Análisis">
              <NavItem
                href="/dashboard/reports"
                label="Reportes"
                icon={<IconReports />}
                badge={plan === 'FREE' ? 'PRO' : undefined}
              />
            </NavSection>
          )}
          <NavSection label="Cuenta">
            <NavItem href="/dashboard/settings" label="Configuración" icon={<IconSettings />} />
          </NavSection>
        </nav>

        {/* User */}
        <div className="px-4 py-4 border-t border-white/10 flex items-center gap-3">
          <div className="w-7 h-7 rounded-full bg-accent flex items-center justify-center text-white text-xs font-bold shrink-0">
            {session.user.email?.[0]?.toUpperCase() ?? '?'}
          </div>
          <div className="min-w-0">
            <div className="text-white/80 text-xs font-medium truncate">{session.user.email}</div>
            <div className="text-white/30 text-[10px]">{session.tenants[0]?.role ?? 'Staff'}</div>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-14 bg-white border-b border-line flex items-center px-6 shrink-0">
          <div className="flex-1" />
          <div className="text-xs text-muted">{new Date().toLocaleDateString('es-DO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
        </header>

        {/* Page content */}
        <main className="flex-1 min-h-0 flex flex-col overflow-y-auto">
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

function NavItem({ href, label, icon, badge, badgeColor }: { href: string; label: string; icon: React.ReactNode; exact?: boolean; badge?: string; badgeColor?: 'amber' | 'indigo' }) {
  const badgeClasses = badgeColor === 'indigo'
    ? 'bg-indigo-500/20 text-indigo-300'
    : 'bg-warn-soft text-warn';

  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/10 transition-colors"
    >
      <span className="w-4 h-4 shrink-0 opacity-70">{icon}</span>
      <span className="flex-1">{label}</span>
      {badge && (
        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${badgeClasses}`}>
          {badge}
        </span>
      )}
    </Link>
  );
}

function IconChart() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="1" y="8" width="3" height="6" rx="0.5" />
      <rect x="6" y="5" width="3" height="9" rx="0.5" />
      <rect x="11" y="2" width="3" height="12" rx="0.5" />
    </svg>
  );
}

function IconOrders() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="2" width="12" height="12" rx="1.5" />
      <line x1="5" y1="6" x2="11" y2="6" />
      <line x1="5" y1="9" x2="9" y2="9" />
    </svg>
  );
}

function IconMenu() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 5v3l2 1.5" strokeLinecap="round" />
    </svg>
  );
}

function IconTable() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="1" y="4" width="14" height="3" rx="0.5" />
      <line x1="4" y1="7" x2="4" y2="13" strokeLinecap="round" />
      <line x1="12" y1="7" x2="12" y2="13" strokeLinecap="round" />
    </svg>
  );
}

function IconReports() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 12V7M6 12V4M9 12V6M12 12V2" strokeLinecap="round" />
    </svg>
  );
}

function IconReceipt() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M4 1h8a1 1 0 011 1v12l-2-1.5L9 14l-2-1.5L5 14l-2-1.5V2a1 1 0 011-1z" />
      <line x1="6" y1="5" x2="10" y2="5" />
      <line x1="6" y1="8" x2="10" y2="8" />
    </svg>
  );
}

function IconSettings() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="8" cy="8" r="2" />
      <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.41 1.41M11.54 11.54l1.41 1.41M3.05 12.95l1.41-1.41M11.54 4.46l1.41-1.41" strokeLinecap="round" />
    </svg>
  );
}
