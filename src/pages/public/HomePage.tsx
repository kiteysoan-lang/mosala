import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  Search, MapPin, ArrowRight, ShieldCheck, Users, FileCheck, Star,
  Wrench, Building2, Zap, Droplets, Laptop, Sparkles, Truck, Brush,
  Camera, GraduationCap, PartyPopper, Briefcase, BadgeCheck, Clock, MessageSquare, CheckCircle2, Handshake, PartyPopper as Party
} from 'lucide-react';
import { ProfessionalCard } from '@/components/professionals/ProfessionalCard';
import { categories, professionals } from '@/data/mock';

const iconMap: Record<string, typeof Wrench> = {
  Building2, Zap, Droplets, Laptop, Sparkles, Truck, Brush, Camera, GraduationCap, PartyPopper, Wrench, Briefcase,
};

export function HomePage() {
  const navigate = useNavigate();
  const [service, setService] = useState('');
  const [city, setCity] = useState('Matadi');
  const [neighborhood, setNeighborhood] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (service) params.set('q', service);
    if (city) params.set('ville', city);
    if (neighborhood) params.set('quartier', neighborhood);
    navigate(`/recherche?${params.toString()}`);
  };

  const recommended = professionals.filter((p) => p.verification === 'VERIFIED').slice(0, 4);
  const sponsored = professionals.find((p) => p.plan === 'SPONSORISÉ');

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-500 via-primary-600 to-primary-700 text-white">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'radial-gradient(circle at 20% 30%, white 1px, transparent 1px), radial-gradient(circle at 70% 60%, white 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }} />
        <div className="section relative py-16 sm:py-24">
          <div className="max-w-3xl">
            <span className="badge bg-white/10 text-white backdrop-blur">
              <MapPin className="h-3.5 w-3.5" /> Pilote à Matadi — Kongo-Central
            </span>
            <h1 className="mt-4 font-display text-4xl sm:text-5xl font-extrabold leading-tight tracking-tight">
              Trouvez le professionnel qu'il vous faut.
            </h1>
            <p className="mt-4 text-lg text-primary-100 max-w-2xl">
              Artisans, experts et services de qualité à Matadi et partout au Kongo-Central.
            </p>

            {/* Search bar */}
            <form onSubmit={handleSearch} className="mt-8 card p-2 sm:p-3 bg-white text-ink-700 shadow-card-hover">
              <div className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                  <input
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    placeholder="Service recherché"
                    className="input border-0 shadow-none pl-9 focus:ring-0"
                  />
                </div>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ville (obligatoire)"
                    className="input border-0 shadow-none pl-9 focus:ring-0"
                    required
                  />
                </div>
                <input
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  placeholder="Quartier (facultatif)"
                  className="input border-0 shadow-none focus:ring-0"
                />
                <button type="submit" className="btn-primary sm:px-6">
                  <Search className="h-4 w-4" /> Rechercher
                </button>
              </div>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-primary-100">
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4" /> Prestataires vérifiés</span>
              <span className="flex items-center gap-1.5"><Users className="h-4 w-4" /> Compte unique client & prestataire</span>
              <span className="flex items-center gap-1.5"><FileCheck className="h-4 w-4" /> Devis encadrés</span>
            </div>
          </div>
        </div>
      </section>

      {/* Catégories populaires */}
      <section className="section py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink-700">Catégories populaires</h2>
            <p className="mt-1 text-sm text-ink-500">Explorez les métiers disponibles sur MOSALA.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.slice(0, 8).map((cat) => {
            const Icon = iconMap[cat.icon] ?? Wrench;
            return (
              <button
                key={cat.id}
                onClick={() => navigate(`/categories/${cat.slug}`)}
                className="card group flex items-center gap-4 p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600 transition-colors group-hover:bg-primary-500 group-hover:text-white">
                  <Icon className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-ink-700 truncate">{cat.name}</h3>
                  <p className="text-xs text-ink-400">{cat.servicesCount} services</p>
                </div>
              </button>
            );
          })}
        </div>
        <div className="mt-6 text-center">
          <button onClick={() => navigate('/categories')} className="btn-outline">
            Voir toutes les catégories <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Prestataires recommandés */}
      <section className="section py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink-700">Prestataires recommandés</h2>
            <p className="mt-1 text-sm text-ink-500">Des professionnels vérifiés à Matadi.</p>
          </div>
        </div>
        {sponsored && (
          <div className="mb-4">
            <ProfessionalCard profile={sponsored} sponsored />
          </div>
        )}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {recommended.map((p) => (
            <ProfessionalCard key={p.id} profile={p} />
          ))}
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
                Développez votre clientèle à Matadi. Créez votre profil gratuitement et recevez des demandes de prospection.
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
