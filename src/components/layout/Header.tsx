import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Search, Bell, User, ChevronDown, LayoutDashboard, Wrench, LogOut, Settings } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { cn } from '@/lib/utils';

const publicNav = [
  { to: '/', label: 'Accueil' },
  { to: '/recherche', label: 'Rechercher' },
  { to: '/categories', label: 'Catégories' },
  { to: '/comment-ca-marche', label: 'Comment ça marche' },
  { to: '/devenir-prestataire', label: 'Devenir prestataire' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setOpen(false);
    setUserMenu(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 transition-all duration-200',
        scrolled ? 'bg-white/95 backdrop-blur shadow-soft' : 'bg-white'
      )}
    >
      <div className="section flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center">
          <Logo />
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {publicNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'text-primary-600 bg-primary-50' : 'text-ink-600 hover:text-primary-600 hover:bg-ink-50'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          <Link to="/recherche" className="btn-ghost p-2.5" aria-label="Rechercher">
            <Search className="h-5 w-5" />
          </Link>
          <Link to="/client/notifications" className="btn-ghost relative p-2.5" aria-label="Notifications">
            <Bell className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent-500 ring-2 ring-white" />
          </Link>
          <div className="relative">
            <button
              onClick={() => setUserMenu((v) => !v)}
              className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-ink-50 transition-colors"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-500 text-white text-sm font-semibold">J</span>
              <ChevronDown className="h-4 w-4 text-ink-400" />
            </button>
            {userMenu && (
              <div className="absolute right-0 mt-2 w-64 card p-2 animate-slide-down">
                <div className="px-3 py-2 border-b border-ink-100">
                  <p className="text-sm font-semibold text-ink-700">Jean K.</p>
                  <p className="text-xs text-ink-400">jean.k@gmail.com</p>
                </div>
                <div className="py-1">
                  <MenuItem to="/client" icon={LayoutDashboard} label="Espace client" />
                  <MenuItem to="/provider" icon={Wrench} label="Espace prestataire" />
                  <MenuItem to="/client/profile" icon={User} label="Mon profil" />
                  <MenuItem to="/client/settings" icon={Settings} label="Paramètres" />
                </div>
                <div className="border-t border-ink-100 pt-1">
                  <button onClick={() => navigate('/login')} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-600 hover:bg-ink-50">
                    <LogOut className="h-4 w-4" /> Déconnexion
                  </button>
                </div>
              </div>
            )}
          </div>
          <Link to="/demande/nouvelle" className="btn-accent">Demande de devis</Link>
        </div>

        <button className="lg:hidden btn-ghost p-2" onClick={() => setOpen((v) => !v)} aria-label="Menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-ink-100 bg-white animate-slide-down">
          <div className="section py-4 flex flex-col gap-1">
            {publicNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2.5 text-sm font-medium',
                    isActive ? 'text-primary-600 bg-primary-50' : 'text-ink-600 hover:bg-ink-50'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 flex flex-col gap-2">
              <Link to="/login" className="btn-outline w-full">Connexion</Link>
              <Link to="/register" className="btn-primary w-full">Inscription</Link>
              <Link to="/demande/nouvelle" className="btn-accent w-full">Demande de devis</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function MenuItem({ to, icon: Icon, label }: { to: string; icon: typeof User; label: string }) {
  return (
    <Link to={to} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-600 hover:bg-ink-50">
      <Icon className="h-4 w-4" /> {label}
    </Link>
  );
}
