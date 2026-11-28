import { useCallback, useEffect, useState } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  MapPin, Star, Phone, MessageSquare, Clock, ChevronRight,
  Camera, MapPinned, Heart, Share2, FileText
} from 'lucide-react';
import { VerificationBadge, AvailabilityBadge, RatingStars } from '@/components/shared/Badges';
import { formatPrice } from '@/lib/utils';
import { usePublicCatalog } from '@/lib/usePublicCatalog';
import { loadFavoriteStatus, loadReviews, toggleFavorite } from '@/lib/platformData';
import { RemoteStatus, useRemoteData } from '@/lib/useRemoteData';
import { useAuth } from '@/lib/auth';

export function ProfessionalProfilePage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteBusy, setFavoriteBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [shared, setShared] = useState(false);
  const { data: catalog, loading, error } = usePublicCatalog();
  const professionals = catalog?.professionals ?? [];
  const categories = catalog?.categories ?? [];
  const profile = professionals.find((p) => p.slug === slug);
  const profileId = profile?.id;
  const loadProfileReviews = useCallback(
    () => profileId ? loadReviews(profileId) : Promise.resolve([]),
    [profileId]
  );
  const { data: liveReviews, loading: reviewsLoading, error: reviewsError } = useRemoteData(loadProfileReviews);

  useEffect(() => {
    let active = true;
    if (!user || !profileId) {
      setIsFavorite(false);
      return;
    }
    loadFavoriteStatus(user.id, profileId).then((favorite) => {
      if (active) setIsFavorite(favorite);
    }).catch((error: unknown) => {
      if (active) setActionError(error instanceof Error ? error.message : 'Impossible de charger le favori.');
    });
    return () => {
      active = false;
    };
  }, [user, profileId]);

  const toggleCurrentFavorite = async () => {
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    if (!profileId) return;
    setFavoriteBusy(true);
    setActionError(null);
    try {
      await toggleFavorite(user.id, profileId, isFavorite);
      setIsFavorite((current) => !current);
    } catch (error: unknown) {
      setActionError(error instanceof Error ? error.message : 'Impossible de mettre à jour le favori.');
    } finally {
      setFavoriteBusy(false);
    }
  };

  const shareProfile = async () => {
    setActionError(null);
    try {
      if (navigator.share) await navigator.share({ title: profile?.displayName, url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        setShared(true);
        window.setTimeout(() => setShared(false), 2000);
      }
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') return;
      setActionError(error instanceof Error ? error.message : 'Impossible de partager ce profil.');
    }
  };

  if (!profile) {
    if (loading || error) return <div className="section py-8"><RemoteStatus loading={loading} error={error} /></div>;
    return (
      <div className="section py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-ink-700">Profil introuvable</h1>
        <Link to="/recherche" className="btn-primary mt-4">Retour à la recherche</Link>
      </div>
    );
  }

  const profileReviews = liveReviews ?? [];
  const profileCategories = categories.filter((c) => profile.categoryIds.includes(c.id));

  return (
    <div className="section py-6">
      <nav className="flex items-center gap-1 text-sm text-ink-400 mb-4 overflow-x-auto scrollbar-none">
        <Link to="/" className="hover:text-primary-600 whitespace-nowrap">Accueil</Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" />
        <Link to="/recherche" className="hover:text-primary-600 whitespace-nowrap">Professionnels</Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" />
        <span className="text-ink-600 whitespace-nowrap">{profile.displayName}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header card */}
          <div className="card overflow-hidden">
            <div className="h-32 bg-gradient-to-br from-primary-500 to-primary-700" />
            <div className="px-6 pb-6">
              <div className="flex items-end justify-between -mt-12">
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white ring-4 ring-white shadow-soft overflow-hidden">
                  {profile.photo ? (
                    <img src={profile.photo} alt={profile.displayName} className="h-full w-full object-cover" />
                  ) : (
                    <span className="font-display text-3xl font-bold text-primary-500">
                      {profile.displayName.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                    </span>
                  )}
                </div>
                <div className="flex gap-2 pb-2">
                  <button disabled={favoriteBusy} onClick={() => void toggleCurrentFavorite()} className="btn-ghost p-2.5" aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}><Heart className={`h-5 w-5 ${isFavorite ? 'fill-error text-error' : ''}`} /></button>
                  <button onClick={() => void shareProfile()} className="btn-ghost p-2.5" aria-label="Partager"><Share2 className="h-5 w-5" /></button>
                </div>
              </div>
              {actionError && <p className="mt-3 text-sm text-error" role="alert">{actionError}</p>}
              {shared && <p className="mt-3 text-sm text-accent-700" role="status">Lien copié.</p>}

              <div className="mt-4">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="font-display text-2xl font-bold text-ink-700">{profile.displayName}</h1>
                  <VerificationBadge status={profile.verification} />
                </div>
                <p className="mt-1 text-ink-500">{profile.profession}</p>

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-500">
                  <span className="flex items-center gap-1.5"><Star className="h-4 w-4 fill-accent-500 text-accent-500" /> {profile.rating.toFixed(1)} ({profile.reviewsCount} avis)</span>
                  <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {profile.cityName ?? 'Localisation non renseignée'}{profile.neighborhoodName ? `, ${profile.neighborhoodName}` : ''}</span>
                  <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {profile.yearsExperience} ans d'expérience</span>
                  <AvailabilityBadge status={profile.availability} />
                </div>
              </div>
            </div>
          </div>

          {/* About */}
          <div className="card p-6">
            <h2 className="font-display text-lg font-semibold text-ink-700">À propos</h2>
            <p className="mt-3 text-ink-600 leading-relaxed">{profile.bio}</p>
          </div>

          {/* Skills */}
          <div className="card p-6">
            <h2 className="font-display text-lg font-semibold text-ink-700">Compétences</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {profile.skills.map((s) => (
                <span key={s} className="badge-primary">{s}</span>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div className="card p-6">
            <h2 className="font-display text-lg font-semibold text-ink-700">Catégories</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {profileCategories.map((c) => (
                <Link key={c.id} to={`/categories/${c.slug}`} className="badge-neutral hover:bg-primary-50 hover:text-primary-600 transition-colors">{c.name}</Link>
              ))}
            </div>
          </div>

          {/* Service areas */}
          <div className="card p-6">
            <h2 className="font-display text-lg font-semibold text-ink-700 flex items-center gap-2"><MapPinned className="h-5 w-5 text-primary-500" /> Zones d'intervention</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {profile.serviceAreas.map((a) => (
                <span key={a} className="badge-neutral"><MapPin className="h-3.5 w-3.5" /> {a}</span>
              ))}
            </div>
          </div>

          {/* Portfolio */}
          {profile.portfolio.length > 0 && (
            <div className="card p-6">
              <h2 className="font-display text-lg font-semibold text-ink-700 flex items-center gap-2"><Camera className="h-5 w-5 text-primary-500" /> Portfolio</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {profile.portfolio.map((item) => (
                  <div key={item.id} className="group relative overflow-hidden rounded-xl">
                    <img src={item.imageUrl} alt={item.title} className="aspect-[4/3] w-full object-cover transition-transform group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <p className="absolute bottom-3 left-3 text-sm font-medium text-white">{item.title}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink-700">Avis clients</h2>
              <span className="flex items-center gap-1.5 rounded-lg bg-accent-50 px-3 py-1.5 text-sm font-semibold text-accent-700">
                <Star className="h-4 w-4 fill-accent-500 text-accent-500" /> {profile.rating.toFixed(1)}
              </span>
            </div>
            <div className="mt-4 space-y-4">
              {reviewsLoading && <p className="text-sm text-ink-500">Chargement des avis…</p>}
              {reviewsError && <p className="text-sm text-error" role="alert">Impossible de charger les avis : {reviewsError}</p>}
              {profileReviews.map((rv) => (
                <div key={rv.id} className="border-b border-ink-50 last:border-0 pb-4 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-ink-700">Client MOSALA</p>
                      <div className="mt-1 flex items-center gap-2">
                        <RatingStars rating={rv.rating} />
                        <span className="text-xs text-ink-400">{rv.created_at.slice(0, 10)}</span>
                      </div>
                    </div>
                    <span className="badge-neutral text-xs">Prestation vérifiée</span>
                  </div>
                  {rv.comment && <p className="mt-2 text-sm text-ink-600">{rv.comment}</p>}
                  {rv.reply && (
                    <div className="mt-3 rounded-xl bg-ink-50 p-3">
                      <p className="text-xs font-medium text-ink-500">Réponse du prestataire</p>
                      <p className="mt-1 text-sm text-ink-600">{rv.reply}</p>
                    </div>
                  )}
                </div>
              ))}
              {!reviewsLoading && !reviewsError && profileReviews.length === 0 && (
                <p className="text-sm text-ink-500">Aucun avis publié pour le moment.</p>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card p-6 sticky top-20">
            <h3 className="font-display text-base font-semibold text-ink-700">Contacter ce prestataire</h3>

            {profile.startingPrice && (
              <div className="mt-3 rounded-xl bg-ink-50 p-3">
                <p className="text-xs text-ink-400">Tarif à partir de</p>
                <p className="font-display text-xl font-bold text-primary-600">{formatPrice(profile.startingPrice.amount, profile.startingPrice.currency)}</p>
              </div>
            )}

            <div className="mt-4 space-y-2">
              <button onClick={() => navigate('/demande/nouvelle')} className="btn-primary w-full">
                <FileText className="h-4 w-4" /> Demander un devis
              </button>
              {profile.whatsapp && (
                <a href={`https://wa.me/${profile.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="btn w-full bg-accent-500 text-white hover:bg-accent-600">
                  <MessageSquare className="h-4 w-4" /> WhatsApp
                </a>
              )}
              {profile.phone && (
                <a href={`tel:${profile.phone}`} className="btn-outline w-full">
                  <Phone className="h-4 w-4" /> Appeler
                </a>
              )}
            </div>

            <div className="mt-5 border-t border-ink-100 pt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-ink-400">Vues du profil</span>
                <span className="font-medium text-ink-700">{profile.profileViews}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-400">Membre depuis</span>
                <span className="font-medium text-ink-700">{profile.joinedAt}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-400">Type</span>
                <span className="font-medium text-ink-700">{profile.providerType === 'COMPANY' ? 'Entreprise' : 'Individuel'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
