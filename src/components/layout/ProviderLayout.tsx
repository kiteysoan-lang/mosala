import { Outlet, NavLink, Link } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard, User as UserIcon, Wrench, DollarSign, FileText, FileCheck,
  Briefcase, Image, Star, MessageSquare, CreditCard, BarChart3, Settings, Menu, X,
  Bell, LogOut, Home, User
} from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { SignOutButton } from '@/components/auth/SignOutButton';
import { AdminAccessLink } from '@/components/auth/AdminAccessLink';
import { cn } from '@/lib/utils';

const nav = [
  { to: '/provider', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/provider/profile', label: 'Mon profil pro', icon: UserIcon },
  { to: '/provider/services', label: 'Mes services', icon: Wrench },
  { to: '/provider/rates', label: 'Mes tarifs', icon: DollarSign },
  { to: '/provider/requests', label: 'Demandes reçues', icon: FileText },
  { to: '/provider/quotes', label: 'Mes devis', icon: FileCheck },
  { to: '/provider/jobs', label: 'Mes prestations', icon: Briefcase },
  { to: '/provider/portfolio', label: 'Portfolio', icon: Image },
  { to: '/provider/reviews', label: 'Mes avis', icon: Star },
  { to: '/provider/messages', label: 'Messagerie', icon: MessageSquare },
  { to: '/provider/subscription', label: 'Abonnements', icon: CreditCard },
  { to: '/provider/stats', label: 'Statistiques', icon: BarChart3 },
  { to: '/provider/settings', label: 'Paramètres pro', icon: Settings },
];

export function ProviderLayout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-ink-50">
      <div className="section flex h-16 items-center justify-between gap-4 bg-white border-b border-ink-100 sticky top-0 z-40">
        <Link to="/" className="flex items-center"><Logo /></Link>
        <div className="flex items-center gap-2">
          <AdminAccessLink className="hidden sm:inline-flex" />
          <Link to="/client" className="hidden sm:inline-flex btn-outline">
            <User className="h-4 w-4" /> Espace client
          </Link>
          <Link to="/provider/messages" className="btn-ghost relative p-2.5" aria-label="Messages">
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
          open ? 'block fixed inset-0 z-50 bg-black/40 lg:bg-transparent lg:static' : 'hidden lg:block'
        )}>
          <div className="w-64 h-full lg:h-auto bg-white lg:bg-transparent p-4 lg:p-0 overflow-y-auto fixed right-0 top-0 bottom-0 lg:static">
            <div className="lg:hidden flex items-center justify-between mb-4">
              <Logo />
              <button onClick={() => setOpen(false)} className="btn-ghost p-2"><X className="h-5 w-5" /></button>
            </div>
            <nav className="flex flex-col gap-1">
              <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-ink-400">Espace prestataire</p>
              {nav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive ? 'bg-primary-50 text-primary-600' : 'text-ink-600 hover:bg-ink-50'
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
