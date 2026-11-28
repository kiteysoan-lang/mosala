import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Building2, Zap, Droplets, Laptop, Sparkles, Truck, Brush, Camera, GraduationCap,
  PartyPopper, Wrench, Briefcase, ChevronRight, ArrowRight
} from 'lucide-react';
import { usePublicCatalog } from '@/lib/usePublicCatalog';
import { RemoteStatus } from '@/lib/useRemoteData';

const iconMap: Record<string, typeof Wrench> = {
  Building2, Zap, Droplets, Laptop, Sparkles, Truck, Brush, Camera, GraduationCap, PartyPopper, Wrench, Briefcase,
};

export function CategoriesPage() {
  const navigate = useNavigate();
  const { data: catalog, loading, error } = usePublicCatalog();
  const categories = catalog?.categories ?? [];
  const services = catalog?.services ?? [];
  return (
    <div className="section py-8">
      <nav className="flex items-center gap-1 text-sm text-ink-400 mb-4">
        <Link to="/" className="hover:text-primary-600">Accueil</Link>
        <ChevronRight className="h-3.5 w-3.5" /> <span className="text-ink-600">Catégories</span>
      </nav>
      <h1 className="font-display text-2xl font-bold text-ink-700">Toutes les catégories</h1>
      <p className="mt-1 text-sm text-ink-500">Explorez tous les métiers et services disponibles sur MOSALA.</p>

      <RemoteStatus loading={loading} error={error} />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const Icon = iconMap[cat.icon] ?? Wrench;
          const catServices = services.filter((s) => s.categoryId === cat.id);
          return (
            <button
              key={cat.id}
              onClick={() => navigate(`/categories/${cat.slug}`)}
              className="card group p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600 transition-colors group-hover:bg-primary-500 group-hover:text-white">
                  <Icon className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-ink-700 group-hover:text-primary-600">{cat.name}</h3>
                  <p className="mt-1 text-sm text-ink-400 line-clamp-2">{cat.description}</p>
                  <p className="mt-2 text-xs text-ink-400">{catServices.length} service{catServices.length > 1 ? 's' : ''}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function CategoryDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { data: catalog, loading, error } = usePublicCatalog();
  const categories = catalog?.categories ?? [];
  const services = catalog?.services ?? [];
  const category = categories.find((c) => c.slug === slug);
  const catServices = services.filter((s) => s.categoryId === category?.id);

  if (!category) {
    if (loading || error) {
      return <div className="section py-8"><RemoteStatus loading={loading} error={error} /></div>;
    }
    return (
      <div className="section py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-ink-700">Catégorie introuvable</h1>
        <Link to="/categories" className="btn-primary mt-4">Retour aux catégories</Link>
      </div>
    );
  }

  const Icon = iconMap[category.icon] ?? Wrench;

  return (
    <div className="section py-8">
      <nav className="flex items-center gap-1 text-sm text-ink-400 mb-4">
        <Link to="/" className="hover:text-primary-600">Accueil</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/categories" className="hover:text-primary-600">Catégories</Link>
        <ChevronRight className="h-3.5 w-3.5" /> <span className="text-ink-600">{category.name}</span>
      </nav>

      <div className="card p-6 bg-gradient-to-br from-primary-50 to-white">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-500 text-white">
            <Icon className="h-7 w-7" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-ink-700">{category.name}</h1>
            <p className="mt-1 text-sm text-ink-500 max-w-2xl">{category.description}</p>
          </div>
        </div>
      </div>

      <h2 className="mt-8 font-display text-lg font-semibold text-ink-700">Services dans cette catégorie</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {catServices.length > 0 ? catServices.map((s) => (
          <button
            key={s.id}
            onClick={() => navigate(`/recherche?q=${encodeURIComponent(s.name)}`)}
            className="card group flex items-center justify-between p-4 text-left hover:shadow-card-hover transition-all"
          >
            <span className="text-sm font-medium text-ink-700 group-hover:text-primary-600">{s.name}</span>
            <ArrowRight className="h-4 w-4 text-ink-300 group-hover:text-primary-500" />
          </button>
        )) : (
          <p className="text-sm text-ink-400">Aucun service répertorié pour le moment.</p>
        )}
      </div>

      <div className="mt-8">
        <button onClick={() => navigate(`/recherche?categorie=${category.id}`)} className="btn-primary">
          Voir les prestataires <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
