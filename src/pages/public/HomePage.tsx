import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  Search, MapPin, ArrowRight, ShieldCheck, Users, FileCheck, Star,
  Wrench, Building2, Zap, Droplets, Laptop, Sparkles, Truck, Brush, LocateFixed,
  Camera, GraduationCap, PartyPopper, Briefcase, BadgeCheck, Clock, MessageSquare, CheckCircle2, Handshake, PartyPopper as Party
} from 'lucide-react';
import { ProfessionalCard } from '@/components/professionals/ProfessionalCard';
import { usePublicCatalog } from '@/lib/usePublicCatalog';
import { RemoteStatus } from '@/lib/useRemoteData';
import { approximateCoordinates, locateDevice } from '@/lib/geolocation';

const iconMap: Record<string, typeof Wrench> = {
  Building2, Zap, Droplets, Laptop, Sparkles, Truck, Brush, Camera, GraduationCap, PartyPopper, Wrench, Briefcase,
};

export function HomePage() {
  const navigate = useNavigate();
  const [service, setService] = useState('');
  const [cityId, setCityId] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [locationError, setLocationError] = useState<string | null>(null);
  const { data: catalog, loading, error } = usePublicCatalog();
  const categories = catalog?.categories ?? [];
  const services = catalog?.services ?? [];
  const cities = catalog?.cities ?? [];
  const professionals = catalog?.professionals ?? [];
  const sponsoredAds = catalog?.sponsoredAds ?? [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    const selectedService = services.find((item) => item.id === service);
    if (selectedService) {
      params.set('service', selectedService.id);
      params.set('q', selectedService.name);
    }
    if (cityId) params.set('ville', cityId);
    if (neighborhood) params.set('quartier', neighborhood);
    navigate(`/recherche?${params.toString()}`);
  };

  const handleNearbySearch = async () => {
    setLocationError(null);
    try {
      const coordinates = approximateCoordinates(await locateDevice());
      const params = new URLSearchParams();
      const selectedService = services.find((item) => item.id === service);
      if (selectedService) {
        params.set('service', selectedService.id);
        params.set('q', selectedService.name);
      }
      if (neighborhood) params.set('quartier', neighborhood);
      navigate(`/recherche?${params.toString()}`, { state: { nearbyCoordinates: coordinates } });
    } catch (error: unknown) {
      setLocationError(error instanceof Error ? error.message : 'Impossible de récupérer votre position.');
    }
  };

  const recommended = professionals.filter((p) => p.verification === 'VERIFIED').slice(0, 4);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary-700 text-white">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1800&q=88"
            alt=""
            className="h-full w-full object-cover object-[68%_42%]"
          />
          <div className="absolute inset-0 bg-primary-700/65" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary-700 via-primary-700/92 to-primary-700/25" />
          <div className="absolute inset-y-0 left-0 w-full bg-primary-700/20 sm:w-3/5" />
        </div>
        <div className="section relative py-12 sm:py-16 lg:py-20">
          <div className="mx-auto w-full max-w-5xl text-center">
            <h1 className="mx-auto max-w-3xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white drop-shadow-[0_2px_8px_rgba(10,26,48,0.55)] sm:text-5xl">
              Trouvez le professionnel qu'il vous faut.
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base text-white drop-shadow-[0_1px_5px_rgba(10,26,48,0.65)] sm:text-lg">
              Artisans, experts et services de qualité partout en République démocratique du Congo.
            </p>

            {/* Search bar */}
            <form onSubmit={handleSearch} className="mx-auto mt-8 w-full max-w-5xl rounded-3xl border border-white/70 bg-white p-2.5 text-ink-700 shadow-[0_24px_70px_rgba(9,24,44,0.3)] sm:p-3">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[1.2fr_.8fr_.9fr_auto] lg:items-center">
                <div className="flex h-14 min-w-0 items-center gap-3 rounded-2xl bg-ink-50 px-4 transition-colors focus-within:bg-white focus-within:ring-2 focus-within:ring-primary-200">
                  <Search className="h-5 w-5 shrink-0 text-primary-600" />
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    aria-label="Choisir un service"
                    className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-ink-700 shadow-none placeholder:text-ink-400 focus:ring-0"
                  >
                    <option value="">Tous les services</option>
                    {categories.map((category) => {
                      const categoryServices = services.filter((item) => item.categoryId === category.id);
                      return categoryServices.length ? (
                        <optgroup key={category.id} label={category.name}>
                          {categoryServices.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                        </optgroup>
                      ) : null;
                    })}
                  </select>
                </div>
                <div className="flex h-14 min-w-0 items-center gap-3 rounded-2xl bg-ink-50 px-4 transition-colors focus-within:bg-white focus-within:ring-2 focus-within:ring-primary-200">
                  <MapPin className="h-5 w-5 shrink-0 text-primary-600" />
                  <select
                    value={cityId}
                    onChange={(e) => setCityId(e.target.value)}
                    aria-label="Choisir une ville"
                    className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-ink-700 shadow-none placeholder:text-ink-400 focus:ring-0"
                  >
                    <option value="">Toutes les villes</option>
                    {cities.map((item) => <option key={item.id} value={item.id}>{item.name}{item.province ? ` · ${item.province}` : ''}</option>)}
                  </select>
                  <button type="button" onClick={() => void handleNearbySearch()} className="rounded-lg p-2 text-primary-600 hover:bg-primary-50" aria-label="Rechercher autour de moi" title="Rechercher autour de moi">
                    <LocateFixed className="h-5 w-5" />
                  </button>
                </div>
                <div className="flex h-14 min-w-0 items-center rounded-2xl bg-ink-50 px-4 transition-colors focus-within:bg-white focus-within:ring-2 focus-within:ring-primary-200">
                  <input
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    placeholder="Quartier (facultatif)"
                    aria-label="Quartier (facultatif)"
                    className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-ink-700 shadow-none placeholder:text-ink-400 focus:ring-0"
                  />
                </div>
                <button type="submit" className="btn-primary h-14 justify-center rounded-2xl px-6">
                  <Search className="h-4 w-4" /> Rechercher
                </button>
              </div>
            </form>
            {locationError && <p className="mx-auto mt-2 max-w-3xl text-left text-sm text-red-100" role="alert">{locationError}</p>}

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-primary-100">
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4" /> Prestataires vérifiés</span>
              <span className="flex items-center gap-1.5"><Users className="h-4 w-4" /> Compte unique client & prestataire</span>
              <span className="flex items-center gap-1.5"><FileCheck className="h-4 w-4" /> Devis encadrés</span>
            </div>
          </div>
        </div>
      </section>

      {/* Catégories populaires */}
      <section className="section py-10">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="border-l-4 border-accent-500 pl-3 font-display text-xl font-bold text-ink-700">Catégories populaires</h2>
          </div>
          <RemoteStatus loading={loading} error={error} />
          <button onClick={() => navigate('/categories')} className="text-sm font-semibold text-primary-600">Voir toutes les catégories →</button>
        </div>
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
          {categories.slice(0, 8).map((cat) => {
            const Icon = iconMap[cat.icon] ?? Wrench;
            return (
              <button
                key={cat.id}
                onClick={() => navigate(`/categories/${cat.slug}`)}
                className="group flex min-w-0 flex-col items-center text-center transition-all"
              >
                <div className="flex h-14 w-14 items-center justify-center text-primary-600 transition-transform group-hover:-translate-y-1">
                  <Icon className="h-8 w-8" />
                </div>
                <h3 className="mt-1 text-[11px] font-semibold text-ink-700 sm:text-xs">
                  {cat.name === 'Informatique et technologie' ? 'Informatique' :
                    cat.name === 'Beauté et bien-être' ? 'Beauté' :
                    cat.name === 'Transport et logistique' ? 'Transport' :
                    cat.name === 'Ménage et entretien' ? 'Ménage' :
                    cat.name.replace('Bâtiment et construction', 'Bâtiment')}
                </h3>
              </button>
            );
          })}
        </div>
      </section>

      {sponsoredAds.length > 0 && (
        <section className="section pb-10" aria-label="Annonces partenaires">
          <div className="grid gap-4 md:grid-cols-2">
            {sponsoredAds.slice(0, 2).map((ad) => {
              const content = (
                <div className="card relative h-44 overflow-hidden bg-primary-700 text-white">
                  {ad.imageUrl && <img src={ad.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />}
                  <div className="absolute inset-0 bg-gradient-to-r from-primary-800/95 via-primary-700/75 to-primary-700/20" />
                  <div className="relative flex h-full flex-col justify-end p-6">
                    {ad.advertiserName && <p className="text-xs font-semibold uppercase tracking-wide text-accent-200">{ad.advertiserName}</p>}
                    <h2 className="mt-1 max-w-md text-xl font-bold text-white">{ad.title}</h2>
                  </div>
                </div>
              );
              return ad.destinationUrl
                ? <a key={ad.id} href={ad.destinationUrl} target="_blank" rel="noreferrer">{content}</a>
                : <div key={ad.id}>{content}</div>;
            })}
          </div>
        </section>
      )}

      {/* Prestataires recommandés */}
      <section className="section py-8">
        <div className="flex items-end justify-between mb-5">
          <h2 className="border-l-4 border-accent-500 pl-3 font-display text-xl font-bold text-ink-700">Prestataires recommandés</h2>
          <button onClick={() => navigate('/recherche')} className="text-sm font-semibold text-primary-600">Voir plus →</button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {recommended.map((p) => (
            <ProfessionalCard key={p.id} profile={p} />
          ))}
          {!loading && !error && recommended.length === 0 && (
            <p className="col-span-full text-sm text-ink-500">Aucun prestataire publié pour le moment.</p>
          )}
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="bg-white py-14">
        <div className="section">
          <div className="text-center mb-10">
            <h2 className="font-display text-2xl font-bold text-ink-700">Comment fonctionne MOSALA ?</h2>
            <p className="mt-2 text-sm text-ink-500 max-w-xl mx-auto">Trois étapes simples pour trouver le bon professionnel.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <StepCard
              icon={Search} step="01"
              title="Décrivez votre besoin"
              text="Indiquez le service, la ville et les détails de votre demande. C'est gratuit et sans engagement."
            />
            <StepCard
              icon={Users} step="02"
              title="Recevez des réponses"
              text="Votre demande est transmise à plusieurs prestataires qualifiés. Comparez les devis reçus."
            />
            <StepCard
              icon={Handshake} step="03"
              title="Choisissez & évaluez"
              text="Sélectionnez le professionnel qui vous convient. Après la prestation, partagez votre avis."
            />
          </div>
        </div>
      </section>

      {/* Devenir prestataire */}
      <section className="section py-14">
        <div className="card overflow-hidden bg-gradient-to-br from-accent-500 to-accent-600 text-white p-8 sm:p-12">
          <div className="grid gap-6 md:grid-cols-2 md:items-center">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">Vous êtes un professionnel ?</h2>
              <p className="mt-3 text-accent-50 text-lg">
                Développez votre clientèle partout en RD Congo. Créez votre profil gratuitement et recevez des demandes de prospection.
              </p>
              <ul className="mt-6 space-y-2.5">
                {['Profil public gratuit', 'Recevez des demandes qualifiées', 'Envoyez des devis professionnels', 'Développez votre visibilité'].map((f) => (
                  <li key={f} className="flex items-center gap-2 text-accent-50">
                    <CheckCircle2 className="h-5 w-5 text-white" /> {f}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex gap-3">
                <button onClick={() => navigate('/devenir-prestataire')} className="btn bg-white text-accent-600 hover:bg-accent-50">
                  Devenir prestataire <ArrowRight className="h-4 w-4" />
                </button>
                <button onClick={() => navigate('/abonnements')} className="btn border border-white/30 text-white hover:bg-white/10">
                  Voir les offres
                </button>
              </div>
            </div>
            <div className="hidden md:flex justify-end">
              <div className="grid grid-cols-2 gap-4">
                {[BadgeCheck, Clock, MessageSquare, Star].map((Icon, i) => (
                  <div key={i} className="flex h-28 w-28 items-center justify-center rounded-2xl bg-white/10 backdrop-blur">
                    <Icon className="h-12 w-12 text-white" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Entreprises & partenaires */}
      <section className="bg-white py-14">
        <div className="section text-center">
          <h2 className="font-display text-2xl font-bold text-ink-700">Entreprises & partenaires</h2>
          <p className="mt-2 text-sm text-ink-500 max-w-xl mx-auto">
            MOSALA accompagne les organisations qui recherchent des compétences spécifiques pour leurs projets.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { icon: Building2, title: 'Visibilité renforcée', text: 'Profils entreprise avec multi-utilisateurs.' },
              { icon: FileCheck, title: 'Gestion centralisée', text: 'Suivez toutes vos demandes et prestations.' },
              { icon: Party, title: 'Sponsoring', text: 'Mettez en avant vos services auprès des clients.' },
            ].map((f) => (
              <div key={f.title} className="card p-6 text-left">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold text-ink-700">{f.title}</h3>
                <p className="mt-1 text-sm text-ink-500">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function StepCard({ icon: Icon, step, title, text }: {
  icon: typeof Search; step: string; title: string; text: string;
}) {
  return (
    <div className="relative card p-6">
      <span className="absolute right-4 top-3 font-display text-4xl font-bold text-ink-50">{step}</span>
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-50 text-accent-600">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-semibold text-ink-700">{title}</h3>
      <p className="mt-2 text-sm text-ink-500">{text}</p>
    </div>
  );
}
