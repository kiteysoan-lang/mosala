import { useSearchParams, Link } from 'react-router-dom';
import { useState, useMemo } from 'react';
import {
  Search, MapPin, SlidersHorizontal, X, Star, BadgeCheck, ChevronDown, ChevronUp,
  ChevronRight, Frown
} from 'lucide-react';
import type { City, ProfessionalProfile } from '@/types';
import { ProfessionalCard } from '@/components/professionals/ProfessionalCard';
import { usePublicCatalog } from '@/lib/usePublicCatalog';
import { RemoteStatus } from '@/lib/useRemoteData';
import { cn } from '@/lib/utils';

const EMPTY_PROFESSIONALS: ProfessionalProfile[] = [];
const EMPTY_CITIES: City[] = [];

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const { data: catalog, loading, error } = usePublicCatalog();
  const professionals = catalog?.professionals ?? EMPTY_PROFESSIONALS;
  const categories = catalog?.categories ?? [];
  const cities = catalog?.cities ?? EMPTY_CITIES;

  const q = params.get('q') ?? '';
  const city = params.get('ville') ?? '';
  const neighborhood = params.get('quartier') ?? '';
  const categoryId = params.get('categorie') ?? '';
  const minRating = Number(params.get('note') ?? '0');
  const verifiedOnly = params.get('verifie') === '1';
  const availableOnly = params.get('dispo') === '1';
  const sort = params.get('tri') ?? 'pertinence';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next);
  };

  const filtered = useMemo(() => {
    let list = [...professionals];
    if (q) {
      const ql = q.toLowerCase();
      list = list.filter((p) =>
        p.displayName.toLowerCase().includes(ql) ||
        p.profession.toLowerCase().includes(ql) ||
        p.skills.some((s) => s.toLowerCase().includes(ql))
      );
    }
    if (city) {
      const cityMatches = cities.filter((item) => item.name.toLowerCase().includes(city.toLowerCase()));
      const cityIds = new Set(cityMatches.map((item) => item.id));
      list = list.filter((professional) => cityIds.has(professional.cityId));
    }
    if (neighborhood) {
      const query = neighborhood.toLowerCase();
      list = list.filter((professional) => professional.neighborhoodName?.toLowerCase().includes(query));
    }
    if (categoryId) list = list.filter((p) => p.categoryIds.includes(categoryId));
    if (minRating > 0) list = list.filter((p) => p.rating >= minRating);
    if (verifiedOnly) list = list.filter((p) => p.verification === 'VERIFIED');
    if (availableOnly) list = list.filter((p) => p.availability === 'AVAILABLE');

    if (sort === 'notes') list.sort((a, b) => b.rating - a.rating);
    else if (sort === 'recents') list.sort((a, b) => b.joinedAt.localeCompare(a.joinedAt));
    else if (sort === 'prix-asc') list.sort((a, b) => (a.startingPrice?.amount ?? 0) - (b.startingPrice?.amount ?? 0));
    else if (sort === 'prix-desc') list.sort((a, b) => (b.startingPrice?.amount ?? 0) - (a.startingPrice?.amount ?? 0));

    const sponsored = list.filter((p) => p.sponsored);
    const rest = list.filter((p) => !p.sponsored);
    return [...sponsored, ...rest];
  }, [q, city, neighborhood, categoryId, minRating, verifiedOnly, availableOnly, sort, professionals, cities]);

  const activeFiltersCount = [categoryId, minRating > 0 ? '1' : '', verifiedOnly ? '1' : '', availableOnly ? '1' : '', neighborhood].filter(Boolean).length;

  return (
    <div className="section py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-ink-400 mb-4">
        <Link to="/" className="hover:text-primary-600">Accueil</Link>
        <ChevronRight className="h-3.5 w-3.5" /> <span className="text-ink-600">Recherche</span>
      </nav>

      <h1 className="font-display text-2xl font-bold text-ink-700">Résultats de recherche</h1>
      <p className="mt-1 text-sm text-ink-500">{filtered.length} professionnel{filtered.length > 1 ? 's' : ''} trouvé{filtered.length > 1 ? 's' : ''}{city ? ` à ${city}` : ''}.</p>
      <RemoteStatus loading={loading} error={error} />

      {/* Search bar */}
      <div className="mt-5 card p-3">
        <div className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
            <input value={q} onChange={(e) => updateParam('q', e.target.value)} placeholder="Service, métier, compétence" className="input border-0 shadow-none pl-9 focus:ring-0" />
          </div>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
            <input value={city} onChange={(e) => updateParam('ville', e.target.value)} placeholder="Ville (obligatoire)" className="input border-0 shadow-none pl-9 focus:ring-0" />
          </div>
          <input value={neighborhood} onChange={(e) => updateParam('quartier', e.target.value)} placeholder="Quartier" className="input border-0 shadow-none focus:ring-0" />
          <button onClick={() => setShowFilters(!showFilters)} className="btn-outline">
            <SlidersHorizontal className="h-4 w-4" /> Filtres
            {activeFiltersCount > 0 && <span className="badge-primary ml-1">{activeFiltersCount}</span>}
          </button>
        </div>
      </div>

      <div className="mt-5 flex gap-6">
        {/* Sidebar filters */}
        <aside className={cn(
          'w-64 shrink-0',
          showFilters ? 'block fixed inset-0 z-50 bg-black/40 lg:bg-transparent lg:static' : 'hidden lg:block'
        )}>
          <div className="w-64 bg-white rounded-2xl border border-ink-100 p-4 lg:p-5 max-h-[calc(100vh-2rem)] overflow-y-auto fixed right-0 top-4 bottom-4 lg:static lg:top-auto">
            <div className="flex items-center justify-between mb-4 lg:hidden">
              <h3 className="font-semibold">Filtres</h3>
              <button onClick={() => setShowFilters(false)} className="btn-ghost p-2"><X className="h-5 w-5" /></button>
            </div>

            <FilterGroup title="Catégorie">
              <select value={categoryId} onChange={(e) => updateParam('categorie', e.target.value)} className="input">
                <option value="">Toutes</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </FilterGroup>

            <FilterGroup title="Note minimale">
              <div className="flex gap-2">
                {[0, 3, 4, 4.5].map((r) => (
                  <button
                    key={r}
                    onClick={() => updateParam('note', r ? String(r) : '')}
                    className={cn('flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium', minRating === r ? 'border-primary-400 bg-primary-50 text-primary-600' : 'border-ink-200 text-ink-500 hover:border-primary-300')}
                  >
                    {r === 0 ? 'Toutes' : <><Star className="h-3 w-3 fill-accent-500 text-accent-500" /> {r}+</>}
                  </button>
                ))}
              </div>
            </FilterGroup>

            <FilterGroup title="Vérification">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={verifiedOnly} onChange={(e) => updateParam('verifie', e.target.checked ? '1' : '')} className="h-4 w-4 rounded text-primary-500 focus:ring-primary-300" />
                <span className="text-sm text-ink-600 flex items-center gap-1"><BadgeCheck className="h-4 w-4 text-accent-500" /> Vérifiés uniquement</span>
              </label>
            </FilterGroup>

            <FilterGroup title="Disponibilité">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={availableOnly} onChange={(e) => updateParam('dispo', e.target.checked ? '1' : '')} className="h-4 w-4 rounded text-primary-500 focus:ring-primary-300" />
                <span className="text-sm text-ink-600">Disponibles maintenant</span>
              </label>
            </FilterGroup>

            {activeFiltersCount > 0 && (
              <button onClick={() => setParams(new URLSearchParams())} className="btn-ghost w-full mt-2 text-sm">Réinitialiser les filtres</button>
            )}
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1 min-w-0">
          {/* Sort bar */}
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-sm text-ink-500">Trier par</p>
            <select value={sort} onChange={(e) => updateParam('tri', e.target.value)} className="input max-w-[200px]">
              <option value="pertinence">Pertinence</option>
              <option value="notes">Meilleures notes</option>
              <option value="recents">Plus récents</option>
              <option value="prix-asc">Prix croissant</option>
              <option value="prix-desc">Prix décroissant</option>
            </select>
          </div>

          {loading || error ? null : filtered.length === 0 ? (
            <div className="card flex flex-col items-center justify-center p-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink-100 text-ink-400">
                <Frown className="h-7 w-7" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-ink-700">Aucun résultat</h3>
              <p className="mt-1 text-sm text-ink-400 max-w-sm">Aucun prestataire ne correspond à votre recherche. Essayez d'élargir vos critères.</p>
              <button onClick={() => setParams(new URLSearchParams())} className="btn-outline mt-4">Réinitialiser</button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((p) => (
                <ProfessionalCard key={p.id} profile={p} sponsored={p.sponsored} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-b border-ink-100 py-3 last:border-0">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between text-sm font-semibold text-ink-700">
        {title}
        {open ? <ChevronUp className="h-4 w-4 text-ink-400" /> : <ChevronDown className="h-4 w-4 text-ink-400" />}
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}
