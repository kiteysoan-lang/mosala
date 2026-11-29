import { Outlet, NavLink, Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard, FileText, FileCheck, Heart, MessageSquare, Star, User, Settings,
  HelpCircle, Menu, X, Bell, LogOut, Home, Wrench, ChevronRight
} from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { SignOutButton } from '@/components/auth/SignOutButton';
import { AdminAccessLink } from '@/components/auth/AdminAccessLink';
import { cn } from '@/lib/utils';

const nav = [
  { to: '/client', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/client/demandes', label: 'Mes demandes', icon: FileText },
  { to: '/client/devis', label: 'Mes devis', icon: FileCheck },
  { to: '/client/favoris', label: 'Mes favoris', icon: Heart },
  { to: '/client/messages', label: 'Messagerie', icon: MessageSquare },
  { to: '/client/avis', label: 'Mes avis', icon: Star },
  { to: '/client/profile', label: 'Mon profil', icon: User },
  { to: '/client/settings', label: 'Paramètres', icon: Settings },
  { to: '/client/aide', label: 'Aide & assistance', icon: HelpCircle },
];

export function ClientLayout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-ink-50">
      <div className="section flex h-16 items-center justify-between gap-4 bg-white border-b border-ink-100 sticky top-0 z-40">
        <Link to="/" className="flex items-center"><Logo /></Link>
        <div className="flex items-center gap-2">
          <AdminAccessLink className="hidden sm:inline-flex" />
          <Link to="/provider" className="hidden sm:inline-flex btn-outline">
            <Wrench className="h-4 w-4" /> Espace prestataire
          </Link>
          <Link to="/client/notifications" className="btn-ghost relative p-2.5" aria-label="Notifications">
            <Bell className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent-500 ring-2 ring-white" />
          </Link>
          <button className="lg:hidden btn-ghost p-2" onClick={() => setOpen(!open)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div className="section py-6 flex gap-6">
        <aside className={cn(
          'lg:w-64 shrink-0 lg:block',
          open ? 'block fixed inset-0 z-50 bg-black/40 lg:bg-transparent lg:static lg:z-auto' : 'hidden lg:block'
        )}>
          <div className={cn(
            'w-64 h-full lg:h-auto bg-white lg:bg-transparent p-4 lg:p-0 overflow-y-auto',
            open && 'fixed right-0 top-0 bottom-0 animate-slide-down lg:static lg:animate-none'
          )}>
            <div className="lg:hidden flex items-center justify-between mb-4">
              <Logo />
              <button onClick={() => setOpen(false)} className="btn-ghost p-2"><X className="h-5 w-5" /></button>
            </div>
            <nav className="flex flex-col gap-1">
              <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-ink-400">Espace client</p>
              {nav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive && location.pathname === item.to
                        ? 'bg-primary-50 text-primary-600'
                        : 'text-ink-600 hover:bg-ink-50'
                    )
                  }
                >
                  <item.icon className="h-4.5 w-4.5" />
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 border-t border-ink-100 pt-4 flex flex-col gap-1">
              <AdminAccessLink className="w-full justify-center" />
              <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink-600 hover:bg-ink-50">
                <Home className="h-4.5 w-4.5" /> Retour au site
              </Link>
              <SignOutButton className="w-full gap-3 rounded-xl px-3 py-2.5 text-sm">
                <LogOut className="h-4.5 w-4.5" /> Déconnexion
              </SignOutButton>
            </div>
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink-700">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav className="flex items-center gap-1 text-sm text-ink-400 mb-4">
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <ChevronRight className="h-3.5 w-3.5" />}
          {item.to ? <Link to={item.to} className="hover:text-primary-600">{item.label}</Link> : <span className="text-ink-600">{item.label}</span>}
        </span>
      ))}
    </nav>
  );
}
