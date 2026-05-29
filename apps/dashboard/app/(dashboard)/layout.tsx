import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { MeseroLogo } from '@/components/MeseroLogo';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) redirect('/login');

  return (
    <div className="flex min-h-screen bg-bg">
      <aside className="w-56 bg-ink text-white flex flex-col shrink-0">
        <div className="px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <MeseroLogo size={20} variant="mark" className="text-white" />
            <div className="font-bold text-lg tracking-tight">Mesero</div>
          </div>
          {session.tenants[0] && (
            <div className="text-xs text-white/50 mt-1 truncate">
              {session.tenants[0].name}
            </div>
          )}
        </div>
        <nav className="flex-1 py-3 px-2 flex flex-col gap-0.5">
          <NavItem href="/dashboard" label="Inicio" />
          <NavItem href="/dashboard/orders" label="Pedidos" />
          <NavItem href="/dashboard/menu" label="Menu" />
          <NavItem href="/dashboard/tables" label="Mesas" />
        </nav>
        <div className="px-5 py-4 border-t border-white/10 text-xs text-white/40 truncate">
          {session.user.email}
        </div>
      </aside>

      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}

function NavItem({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      className="px-3 py-2.5 rounded-lg text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 transition-colors"
    >
      {label}
    </a>
  );
}
