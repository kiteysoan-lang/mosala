import { Outlet, NavLink, Link } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard, Users, Wrench, BadgeCheck, FolderTree, MapPin, FileText, Send,
  FileCheck, Briefcase, Star, Flag, Bell, CreditCard, DollarSign, Megaphone,
  Settings, ScrollText, Menu, X, LogOut, ShieldCheck,
  Mail,
  type LucideIcon,
} from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { SignOutButton } from '@/components/auth/SignOutButton';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

type NavigationItem = { section: string } | { to: string; label: string; icon: LucideIcon; end?: boolean };

const nav: NavigationItem[] = [
  { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { section: 'Gestion' },
  { to: '/admin/users', label: 'Utilisateurs', icon: Users },
  { to: '/admin/providers', label: 'Prestataires', icon: Wrench },
  { to: '/admin/verifications', label: 'Vérifications', icon: BadgeCheck },
  { to: '/admin/categories', label: 'Catégories', icon: FolderTree },
  { to: '/admin/locations', label: 'Localités', icon: MapPin },
  { section: 'Activité' },
  { to: '/admin/requests', label: 'Demandes', icon: FileText },
  { to: '/admin/distribution', label: 'Distribution', icon: Send },
  { to: '/admin/quotes', label: 'Devis', icon: FileCheck },
  { to: '/admin/jobs', label: 'Prestations', icon: Briefcase },
  { to: '/admin/reviews', label: 'Avis', icon: Star },
  { to: '/admin/reports', label: 'Signalements', icon: Flag },
  { to: '/admin/contact', label: 'Messages de contact', icon: Mail },
  { section: 'Système' },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell },
  { to: '/admin/subscriptions', label: 'Abonnements', icon: CreditCard },
  { to: '/admin/payments', label: 'Paiements', icon: DollarSign },
  { to: '/admin/sponsored', label: 'Annonces sponsorisées', icon: Megaphone },
  { to: '/admin/settings', label: 'Paramètres généraux', icon: Settings },
  { to: '/admin/audit', label: "Journaux d'audit", icon: ScrollText },
];

export function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const adminName = [user?.user_metadata.first_name, user?.user_metadata.last_name].filter(Boolean).join(' ')
    || user?.email
    || 'Administrateur';

  return (
    <div className="min-h-screen bg-ink-50">
      <div className="w-full px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between gap-4 bg-primary-500 border-b border-primary-600 sticky top-0 z-40">
        <Link to="/admin" className="flex items-center gap-2">
          <Logo theme="dark" />
          <span className="hidden sm:inline-flex badge bg-primary-600 text-primary-100">
            <ShieldCheck className="h-3.5 w-3.5" /> Admin
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-white text-sm font-semibold">{adminName[0].toUpperCase()}</span>
            <span className="text-sm text-primary-100">{adminName}</span>
          </div>
          <SignOutButton className="text-primary-100 hover:bg-primary-600 hover:text-white">
            <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Déconnexion</span>
          </SignOutButton>
          <button className="lg:hidden btn-ghost p-2 text-white hover:bg-primary-600" onClick={() => setOpen(!open)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div className="w-full px-4 py-6 sm:px-6 lg:px-8 flex gap-6">
        <aside className={cn(
          'lg:w-64 shrink-0 lg:block',
          open ? 'block fixed inset-0 z-50 bg-black/40 lg:bg-transparent lg:static' : 'hidden lg:block'
        )}>
          <div className="w-64 h-full lg:h-auto bg-white lg:bg-transparent p-4 lg:p-0 overflow-y-auto fixed right-0 top-0 bottom-0 lg:static">
            <div className="lg:hidden flex items-center justify-between mb-4">
              <Logo theme="dark" />
              <button onClick={() => setOpen(false)} className="btn-ghost p-2"><X className="h-5 w-5" /></button>
            </div>
            <nav className="flex flex-col gap-0.5">
              {nav.map((item, i) =>
                'section' in item ? (
                  <p key={i} className="px-3 pt-4 pb-1 text-xs font-semibold uppercase tracking-wider text-ink-400">{item.section}</p>
                ) : (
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
                )
              )}
            </nav>
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
