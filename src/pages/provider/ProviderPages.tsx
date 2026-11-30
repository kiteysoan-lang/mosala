import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  FileText, FileCheck, Briefcase, Star, Eye, Users, TrendingUp, User,
  Plus, MapPin, Upload, MessageSquare, CheckCircle2, Send, Trash2,
  LocateFixed,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/ClientLayout';
import { StatCard, Tabs } from '@/components/shared';
import { StatusBadge, VerificationBadge } from '@/components/shared/Badges';
import { useAuth } from '@/lib/auth';
import { usePublicCatalog } from '@/lib/usePublicCatalog';
import { RemoteStatus, useRemoteData } from '@/lib/useRemoteData';
import {
  addPortfolioItem, confirmJob, createOrUpdateQuote, deletePortfolioItem,
  loadProviderPortfolio, loadProviderProfile, loadProviderQuotes, loadProviderRequests,
  loadProviderLocationSharing, loadProviderServiceCities, loadProviderServices, loadProviderSubscription, loadReviewsForProvider,
  loadUserJobs, loadClientConversations, replyToReview, requestSubscription,
  saveProviderProfile, saveProviderRates, saveProviderServices, setProviderLocationSharing, sendMessage, startConversation,
  submitCategorySuggestion,
} from '@/lib/platformData';
import { approximateCoordinates, locateDevice } from '@/lib/geolocation';
import { formatPrice } from '@/lib/utils';
import { uploadCompressedImage } from '@/lib/imageUpload';
import type { Currency, ProfessionalProfile } from '@/types';
import type { ReactNode } from 'react';

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : 'Une erreur inattendue est survenue.';
}

function providerSlug(name: string) {
  return name.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function ProviderDashboard() {
  const { user } = useAuth();
  const load = useCallback(async () => {
    if (!user) return { requests: [], quotes: [], jobs: [], profile: null };
    const [requests, quotes, jobs, profile] = await Promise.all([
      loadProviderRequests(user.id), loadProviderQuotes(user.id), loadUserJobs(user.id), loadProviderProfile(user.id),
    ]);
    return { requests, quotes, jobs, profile };
  }, [user]);
  const { data, loading, error } = useRemoteData(load);
  const requests = data?.requests ?? [];
  const jobs = data?.jobs ?? [];
  return <div><PageHeader title="Tableau de bord prestataire" subtitle="Bienvenue dans votre activité MOSALA." /><RemoteStatus loading={loading} error={error} />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Demandes reçues" value={String(requests.length)} icon={FileText} /><StatCard label="Demandes en attente" value={String(requests.filter((request) => ['SENT', 'VIEWED'].includes(request.status)).length)} icon={Users} color="warning" /><StatCard label="Devis acceptés" value={String(data?.quotes.filter((quote) => quote.status === 'ACCEPTED').length ?? 0)} icon={FileCheck} color="accent" /><StatCard label="Prestations en cours" value={String(jobs.filter((job) => ['PENDING', 'IN_PROGRESS', 'COMPLETION_PENDING'].includes(job.status)).length)} icon={Briefcase} color="primary" /></div>
    {!data?.profile && !loading && <div className="mt-5 rounded-xl bg-warning/10 p-4 text-sm text-ink-700">Complétez votre profil professionnel avant de recevoir des demandes. <Link className="font-semibold text-primary-600" to="/provider/profile">Créer mon profil</Link></div>}
    <div className="mt-6 grid gap-6 xl:grid-cols-3"><div className="xl:col-span-2 card p-5"><div className="flex items-center justify-between"><h2 className="font-semibold text-ink-700">Dernières demandes</h2><Link to="/provider/requests" className="text-sm text-primary-600">Voir tout</Link></div><div className="mt-4 space-y-3">{requests.slice(0, 5).map((request) => <Link key={request.id} to={`/provider/requests/${request.id}`} className="flex items-center gap-3 rounded-xl border border-ink-100 p-3 hover:bg-ink-50"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600"><FileText className="h-5 w-5" /></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-ink-700">{request.title}</p><p className="mt-1 text-xs text-ink-500">{request.cityName}</p></div><StatusBadge status={request.status} /></Link>)}{!loading && !error && requests.length === 0 && <p className="text-sm text-ink-500">Aucune demande ne vous a encore été distribuée.</p>}</div></div><div className="card p-5"><h2 className="font-semibold text-ink-700">Performance</h2><div className="mt-5 space-y-4"><Metric label="Note moyenne" value={`${Number(data?.profile?.rating ?? 0).toFixed(1)} / 5`} icon={Star} /><Metric label="Vues du profil" value={String(data?.profile?.profile_views ?? 0)} icon={Eye} /><Metric label="Demandes reçues" value={String(requests.length)} icon={TrendingUp} /></div><Link to="/provider/stats" className="btn-outline mt-5 w-full">Voir les statistiques</Link></div></div>
  </div>;
}

export function ProviderProfile() {
  const { user } = useAuth();
  const { data: catalog } = usePublicCatalog();
  const load = useCallback(async () => {
    if (!user) return null;
    const [provider, locationSharingEnabled, serviceCityIds] = await Promise.all([
      loadProviderProfile(user.id),
      loadProviderLocationSharing(user.id),
      loadProviderServiceCities(user.id),
    ]);
    return provider ? {
      ...provider,
      location_sharing_enabled: locationSharingEnabled,
      service_city_ids: serviceCityIds,
    } : null;
  }, [user]);
  const { data: profile, loading, error, refresh } = useRemoteData(load);
  const [cityId, setCityId] = useState('');
  const [serviceCityIds, setServiceCityIds] = useState<string[]>([]);
  const [providerType, setProviderType] = useState<ProfessionalProfile['providerType']>('INDIVIDUAL');
  const [neighborhoodId, setNeighborhoodId] = useState('');
  const [primaryCategoryId, setPrimaryCategoryId] = useState('');
  const [showCategoryProposal, setShowCategoryProposal] = useState(false);
  const [categoryProposal, setCategoryProposal] = useState('');
  const [categoryDescription, setCategoryDescription] = useState('');
  const [proposalError, setProposalError] = useState<string | null>(null);
  const [proposalSent, setProposalSent] = useState(false);
  const [submittingProposal, setSubmittingProposal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [locationSaving, setLocationSaving] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationUpdated, setLocationUpdated] = useState<boolean | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const displayName = profile?.display_name || [user?.user_metadata.first_name, user?.user_metadata.last_name].filter(Boolean).join(' ');
  const locationSharingEnabled = locationUpdated ?? profile?.location_sharing_enabled ?? false;
  useEffect(() => {
    setCityId(profile?.city_id ?? '');
    setServiceCityIds((profile?.service_city_ids ?? []).filter((id: string) => id !== profile?.city_id));
    setProviderType(profile?.provider_type ?? 'INDIVIDUAL');
    setNeighborhoodId(profile?.neighborhood_id ?? '');
    setPhotoUrl(profile?.photo_url ?? null);
    const savedCategory = catalog?.categories.find((category) =>
      category.id === profile?.primary_category_id
      || category.name.toLocaleLowerCase() === profile?.profession?.toLocaleLowerCase()
    );
    setPrimaryCategoryId(savedCategory?.id ?? '');
  }, [profile, catalog?.categories]);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;
    const formData = new FormData(event.currentTarget);
    const selectedCategory = catalog?.categories.find((category) => category.id === primaryCategoryId);
    if (!selectedCategory) {
      setSaveError('Choisissez votre métier dans la liste des catégories.');
      return;
    }
    setSaving(true);
    setSaveError(null);
    setSaved(false);
    try {
      const name = String(formData.get('display_name'));
      await saveProviderProfile(user.id, {
        slug: profile?.slug || providerSlug(name),
        display_name: name,
        profession: selectedCategory.name,
        primary_category_id: selectedCategory.id,
        bio: String(formData.get('bio')),
        provider_type: providerType,
        city_id: String(formData.get('city_id')) || null,
        neighborhood_id: String(formData.get('neighborhood_id')) || null,
        years_experience: Number(formData.get('years_experience')) || 0,
        availability: profile?.availability ?? 'AVAILABLE',
        phone: String(formData.get('phone')) || null,
        whatsapp: String(formData.get('whatsapp')) || null,
        photo_url: photoUrl,
        service_city_ids: providerType === 'COMPANY'
          ? [String(formData.get('city_id') || ''), ...serviceCityIds].filter(Boolean)
          : [String(formData.get('city_id') || '')].filter(Boolean),
      });
      setSaved(true);
      refresh();
    } catch (error: unknown) {
      setSaveError(messageOf(error));
    } finally {
      setSaving(false);
    }
  };
  const proposeCategory = async () => {
    if (!user) return;
    setSubmittingProposal(true);
    setProposalError(null);
    setProposalSent(false);
    try {
      await submitCategorySuggestion(user.id, categoryProposal, categoryDescription);
      setCategoryProposal('');
      setCategoryDescription('');
      setShowCategoryProposal(false);
      setProposalSent(true);
    } catch (error: unknown) {
      setProposalError(messageOf(error));
    } finally {
      setSubmittingProposal(false);
    }
  };
  const toggleLocationSharing = async () => {
    if (!user || !profile) return;
    setLocationSaving(true);
    setLocationError(null);
    setLocationUpdated(null);
    try {
      const nextEnabled = !locationSharingEnabled;
      if (!nextEnabled) {
        await setProviderLocationSharing(user.id, null);
      } else {
        const coordinates = approximateCoordinates(await locateDevice());
        await setProviderLocationSharing(user.id, coordinates);
      }
      setLocationUpdated(nextEnabled);
      refresh();
    } catch (error: unknown) {
      setLocationError(messageOf(error));
    } finally {
      setLocationSaving(false);
    }
  };
  const uploadPhoto = async (file: File | undefined) => {
    if (!user || !file) return;
    setPhotoUploading(true);
    setSaveError(null);
    try {
      const url = await uploadCompressedImage('mosala-provider-photos', user.id, file, 1200);
      setPhotoUrl(url);
    } catch (uploadError: unknown) {
      setSaveError(messageOf(uploadError));
    } finally {
      setPhotoUploading(false);
    }
  };
  return <div><PageHeader title="Mon profil professionnel" subtitle="Informations visibles publiquement." /><RemoteStatus loading={loading} error={error} /><form key={profile?.id ?? 'new'} onSubmit={(event) => void submit(event)} className="grid gap-6 lg:grid-cols-3"><div className="lg:col-span-2 card p-6"><div className="flex items-center gap-4"><div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-primary-500">{photoUrl ? <img src={photoUrl} alt={displayName || 'Photo du prestataire'} className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-white">{displayName?.[0] ?? <User />}</div>}</div><div><h2 className="font-semibold text-ink-700">{displayName || 'Nouveau profil'}</h2><p className="text-sm text-ink-500">{profile?.profession || 'Ajoutez votre métier'}</p>{profile && <div className="mt-2"><VerificationBadge status={profile.verification_status} /></div>}<label className="btn-outline mt-3 inline-flex cursor-pointer px-3 py-2"><Upload className="h-4 w-4" />{photoUploading ? 'Compression…' : 'Changer la photo'}<input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={photoUploading} onChange={(event) => void uploadPhoto(event.target.files?.[0])} /></label><p className="mt-1 text-xs text-ink-400">JPEG, PNG ou WebP · compression automatique sous 240 Ko</p></div></div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2"><Field label="Nom professionnel" name="display_name" value={profile?.display_name ?? displayName} required /><div><label className="label" htmlFor="provider-category">Métier / catégorie</label><select id="provider-category" name="primary_category_id" value={primaryCategoryId} onChange={(event) => setPrimaryCategoryId(event.target.value)} required className="input"><option value="">Choisir un métier</option>{(catalog?.categories ?? []).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select><button type="button" onClick={() => { setShowCategoryProposal((shown) => !shown); setProposalError(null); setProposalSent(false); }} className="mt-2 text-left text-sm font-medium text-primary-600 hover:underline">Mon métier n’est pas dans la liste ?</button>{showCategoryProposal && <div className="mt-3 rounded-xl border border-ink-200 bg-ink-50 p-4"><label className="label" htmlFor="category-proposal">Métier à proposer</label><input id="category-proposal" value={categoryProposal} onChange={(event) => setCategoryProposal(event.target.value)} maxLength={100} className="input" placeholder="Ex. Réparateur de panneaux solaires" /><label className="label mt-3" htmlFor="category-description">Précision (facultative)</label><textarea id="category-description" value={categoryDescription} onChange={(event) => setCategoryDescription(event.target.value)} maxLength={500} className="input min-h-[80px]" placeholder="Décrivez brièvement cette activité" /><button type="button" onClick={() => void proposeCategory()} disabled={submittingProposal || categoryProposal.trim().length < 2} className="btn-outline mt-3">{submittingProposal ? 'Envoi…' : 'Envoyer à l’administration'}</button>{proposalError && <p className="mt-2 text-sm text-error" role="alert">{proposalError}</p>}</div>}{proposalSent && <p className="mt-2 text-sm text-accent-700" role="status">Proposition envoyée. L’administration la vérifiera avant de l’ajouter au catalogue.</p>}</div><div><label className="label" htmlFor="provider-city">Ville principale</label><select id="provider-city" name="city_id" value={cityId} onChange={(event) => { const nextCityId = event.target.value; setCityId(nextCityId); setNeighborhoodId(''); setServiceCityIds((current) => [...new Set([...current, ...(providerType === 'COMPANY' && cityId ? [cityId] : [])])].filter((id) => id !== nextCityId)); }} className="input"><option value="">Choisir une ville</option>{(catalog?.cities ?? []).map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}</select></div><div><label className="label" htmlFor="provider-neighborhood">Quartier</label><select id="provider-neighborhood" name="neighborhood_id" value={neighborhoodId} onChange={(event) => setNeighborhoodId(event.target.value)} className="input"><option value="">Tous les quartiers</option>{(catalog?.neighborhoods ?? []).filter((item) => item.cityId === cityId).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div><Field label="Expérience (années)" name="years_experience" value={String(profile?.years_experience ?? 0)} type="number" /><div><label className="label" htmlFor="provider-type">Type</label><select id="provider-type" name="provider_type" value={providerType} onChange={(event) => setProviderType(event.target.value as ProfessionalProfile['providerType'])} disabled={!!profile?.company_trial_started_at} className="input"><option value="INDIVIDUAL">Individuel</option><option value="COMPANY">Entreprise</option></select></div><Field label="Téléphone" name="phone" value={profile?.phone ?? ''} /><Field label="WhatsApp" name="whatsapp" value={profile?.whatsapp ?? ''} /></div>
      {providerType === 'COMPANY' && <div className="mt-5 rounded-xl border border-ink-100 p-4"><h3 className="font-semibold text-ink-700">Autres villes couvertes</h3><p className="mt-1 text-sm text-ink-500">Les entreprises peuvent sélectionner plusieurs villes pendant leur mois d’essai gratuit.</p><div className="mt-3 grid gap-2 sm:grid-cols-2">{(catalog?.cities ?? []).filter((city) => city.id !== cityId).map((city) => <label key={city.id} className="flex items-center gap-2 text-sm text-ink-700"><input type="checkbox" checked={serviceCityIds.includes(city.id)} onChange={(event) => setServiceCityIds((current) => event.target.checked ? [...current, city.id] : current.filter((id) => id !== city.id))} className="h-4 w-4 rounded text-primary-500" />{city.name}{city.province ? ` · ${city.province}` : ''}</label>)}</div></div>}
      <div className="mt-4"><label className="label" htmlFor="provider-bio">Présentation</label><textarea id="provider-bio" name="bio" className="input min-h-[120px]" defaultValue={profile?.bio ?? ''} /></div>
      {saveError && <p className="mt-4 text-sm text-error" role="alert">{saveError}</p>}{saved && <p className="mt-4 text-sm text-accent-700" role="status">Profil enregistré. Sa publication nécessite une validation administrateur.</p>}
      <button disabled={saving} className="btn-primary mt-6">{saving ? 'Enregistrement…' : 'Enregistrer'}</button>
    </div><div className="card h-fit p-5"><h3 className="font-semibold text-ink-700">État du profil</h3><div className="mt-4 space-y-3 text-sm"><Info label="Publication" value={profile?.published ? 'Publié' : 'En attente de publication'} /><Info label="Vérification" value={profile?.verification_status ?? 'NOT_SUBMITTED'} /><Info label="Services" value={<Link to="/provider/services" className="text-primary-600">Gérer mes services</Link>} /></div><div className="mt-5 border-t border-ink-100 pt-4"><h4 className="flex items-center gap-2 font-semibold text-ink-700"><LocateFixed className="h-4 w-4 text-primary-600" />Recherche de proximité</h4><p className="mt-2 text-sm text-ink-500">Partagez une position approximative (précision d’environ 1 km). Les coordonnées ne sont pas visibles publiquement et servent uniquement au classement. Seuls les profils vérifiés, publiés et disponibles apparaissent.</p><button type="button" disabled={!profile || locationSaving} onClick={() => void toggleLocationSharing()} className="btn-outline mt-3 w-full">{locationSaving ? 'Mise à jour…' : locationSharingEnabled ? 'Désactiver le partage' : 'Activer la proximité'}</button>{locationError && <p className="mt-2 text-sm text-error" role="alert">{locationError}</p>}{locationUpdated !== null && <p className="mt-2 text-sm text-accent-700" role="status">{locationUpdated ? 'Partage de position activé.' : 'Partage de position désactivé.'}</p>}{locationSharingEnabled && <p className="mt-2 text-xs text-accent-700">Votre position est partagée pour le classement de proximité.</p>}</div></div></form></div>;
}

export function ProviderServices() {
  const { user } = useAuth();
  const { data: catalog } = usePublicCatalog();
  const load = useCallback(() => user ? loadProviderServices(user.id) : Promise.resolve({ profileId: null, services: [], selectedIds: [] }), [user]);
  const { data, loading, error, refresh } = useRemoteData(load);
  const [selected, setSelected] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => { if (data) setSelected(data.selectedIds); }, [data]);
  const toggle = (id: string) => setSelected((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  const save = async () => {
    if (!data?.profileId) return;
    setSaving(true);
    setSaveError(null);
    setSaved(false);
    try {
      await saveProviderServices(data.profileId, selected);
      setSaved(true);
      refresh();
    } catch (error: unknown) {
      setSaveError(messageOf(error));
    } finally {
      setSaving(false);
    }
  };
  return <div><PageHeader title="Mes services" subtitle="Choisissez les services que vous proposez." action={<button onClick={() => void save()} disabled={saving || !data?.profileId} className="btn-primary"><Plus className="h-4 w-4" />{saving ? 'Enregistrement…' : 'Enregistrer'}</button>} /><RemoteStatus loading={loading} error={error} />{!data?.profileId && !loading && !error && <p className="text-sm text-error">Créez d’abord votre profil professionnel.</p>}{saveError && <p className="mb-3 text-sm text-error" role="alert">{saveError}</p>}{saved && <p className="mb-3 text-sm text-accent-700" role="status">Services enregistrés.</p>}<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{(data?.services ?? []).map((service) => { const category = catalog?.categories.find((item) => item.id === service.category_id); return <label key={service.id} className="card flex cursor-pointer items-start gap-3 p-5"><input type="checkbox" checked={selected.includes(service.id)} onChange={() => toggle(service.id)} className="mt-1 h-4 w-4 rounded text-primary-500" /><div><h3 className="font-semibold text-ink-700">{service.name}</h3><p className="mt-1 text-sm text-ink-500">{category?.name ?? 'Service'}</p></div></label>; })}</div>{!loading && !error && data?.services.length === 0 && <p className="text-sm text-ink-500">Aucun service n’est encore configuré dans le catalogue.</p>}</div>;
}

export function ProviderRates() {
  const { user } = useAuth();
  const load = useCallback(() => user ? loadProviderProfile(user.id) : Promise.resolve(null), [user]);
  const { data: profile, loading, error, refresh } = useRemoteData(load);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !profile) return;
    const data = new FormData(event.currentTarget);
    try {
      const price = String(data.get('starting_price')).trim();
      await saveProviderRates(user.id, price ? Number(price) : null, String(data.get('currency')) as Currency);
      setSaveError(null);
      setSaved(true);
      refresh();
    } catch (error: unknown) {
      setSaveError(messageOf(error));
    }
  };
  return <div><PageHeader title="Mes tarifs" subtitle="Définissez votre prix indicatif de départ." /><RemoteStatus loading={loading} error={error} />{!profile && !loading && !error ? <p className="text-sm text-error">Créez d’abord votre profil professionnel.</p> : profile && <form onSubmit={(event) => void save(event)} className="card max-w-3xl p-6"><div className="grid gap-4 sm:grid-cols-2"><Field label="Tarif de départ" name="starting_price" type="number" value={String(profile.starting_price ?? '')} /><div><label className="label" htmlFor="price-currency">Devise</label><select id="price-currency" name="currency" defaultValue={profile.starting_currency ?? 'CDF'} className="input"><option value="CDF">CDF</option><option value="USD">USD</option></select></div></div><p className="mt-5 text-sm text-ink-500">Le prix affiché est indicatif ; le montant final se définit dans chaque devis.</p>{saveError && <p className="mt-3 text-sm text-error" role="alert">{saveError}</p>}{saved && <p className="mt-3 text-sm text-accent-700" role="status">Tarif enregistré.</p>}<button className="btn-primary mt-5">Enregistrer</button><div className="mt-6"><h2 className="font-semibold text-ink-700">Services associés</h2><p className="mt-1 text-sm text-ink-500">Configurez les services proposés dans <Link to="/provider/services" className="text-primary-600">Mes services</Link>.</p></div></form>}</div>;
}

export function ProviderRequests() {
  const [active, setActive] = useState('all');
  const { user } = useAuth();
  const load = useCallback(() => user ? loadProviderRequests(user.id) : Promise.resolve([]), [user]);
  const { data: requests, loading, error } = useRemoteData(load);
  const allRequests = requests ?? [];
  const filtered = active === 'all' ? allRequests : allRequests.filter((request) => request.status === active);
  return <div><PageHeader title="Demandes reçues" subtitle="Demandes distribuées selon vos compétences." /><RemoteStatus loading={loading} error={error} /><Tabs tabs={[{ id: 'all', label: 'Toutes', count: allRequests.length }, { id: 'SENT', label: 'Nouvelles' }, { id: 'VIEWED', label: 'Consultées' }, { id: 'ACCEPTED', label: 'Acceptées' }]} active={active} onChange={setActive} /><div className="mt-5 grid gap-4">{filtered.map((request) => <Link key={request.id} to={`/provider/requests/${request.id}`} className="card p-5 hover:shadow-card-hover"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs text-ink-500">{request.reference}</p><h3 className="mt-1 font-semibold text-ink-700">{request.title}</h3></div><StatusBadge status={request.status} /></div><p className="mt-3 line-clamp-2 text-sm text-ink-500">{request.description}</p><div className="mt-4 flex flex-wrap gap-4 text-xs text-ink-500"><span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{request.cityName}</span><span>{request.createdAt}</span></div></Link>)}{!loading && !error && allRequests.length === 0 && <p className="text-sm text-ink-500">Aucune demande ne vous a été distribuée.</p>}</div></div>;
}

export function ProviderRequestDetail() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [startingConversation, setStartingConversation] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const load = useCallback(async () => {
    if (!user) return null;
    const requests = await loadProviderRequests(user.id);
    return requests.find((request) => request.id === id) ?? null;
  }, [user, id]);
  const { data: request, loading, error } = useRemoteData(load);
  const messageClient = async () => {
    if (!request) return;
    setStartingConversation(true);
    setActionError(null);
    try {
      await startConversation(request.id);
      navigate('/provider/messages');
    } catch (error: unknown) {
      setActionError(messageOf(error));
    } finally {
      setStartingConversation(false);
    }
  };
  if (!request) return <div><RemoteStatus loading={loading} error={error} />{!loading && !error && <p className="text-sm text-ink-500">Demande introuvable.</p>}</div>;
  return <div><PageHeader title={request.title} subtitle={`${request.reference} • ${request.createdAt}`} action={<div className="flex gap-2"><button onClick={() => void messageClient()} disabled={startingConversation} className="btn-outline">{startingConversation ? 'Ouverture…' : 'Contacter le client'}</button><button onClick={() => navigate(`/provider/quotes/new/${request.id}`)} disabled={!['SENT', 'VIEWED'].includes(request.status)} className="btn-primary"><FileCheck className="h-4 w-4" />Créer un devis</button></div>} /><RemoteStatus loading={loading} error={error} />{actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}<div className="grid gap-6 lg:grid-cols-3"><div className="lg:col-span-2 space-y-5"><div className="card p-5"><h2 className="font-semibold text-ink-700">Besoin du client</h2><p className="mt-3 text-sm leading-relaxed text-ink-600">{request.description}</p></div><div className="card p-5"><h2 className="font-semibold text-ink-700">Informations utiles</h2><div className="mt-4 grid gap-3 sm:grid-cols-2"><Info label="Catégorie" value={request.categoryName} /><Info label="Service" value={request.serviceName} /><Info label="Localisation" value={`${request.cityName}${request.neighborhoodName ? `, ${request.neighborhoodName}` : ''}`} /><Info label="Date souhaitée" value={request.desiredDate ?? 'Non précisée'} /></div></div></div><div className="card h-fit p-5"><h2 className="font-semibold text-ink-700">Demande</h2><div className="mt-4 space-y-3"><Info label="Statut" value={<StatusBadge status={request.status} />} /><Info label="Budget" value={request.budget ? `${request.budget.min ?? 0} — ${request.budget.max ?? 0} ${request.budget.currency}` : 'Non renseigné'} /></div></div></div></div>;
}

export function ProviderQuotes() {
  const [active, setActive] = useState('all');
  const { user } = useAuth();
  const navigate = useNavigate();
  const load = useCallback(() => user ? loadProviderQuotes(user.id) : Promise.resolve([]), [user]);
  const { data: quotes, loading, error } = useRemoteData(load);
  const allQuotes = quotes ?? [];
  const filtered = active === 'all' ? allQuotes : allQuotes.filter((quote) => quote.status === active);
  return <div><PageHeader title="Mes devis" subtitle="Créez et suivez vos propositions." /><RemoteStatus loading={loading} error={error} /><Tabs tabs={[{ id: 'all', label: 'Tous', count: allQuotes.length }, { id: 'SENT', label: 'Envoyés' }, { id: 'ACCEPTED', label: 'Acceptés' }, { id: 'REVISION_REQUESTED', label: 'À réviser' }]} active={active} onChange={setActive} /><div className="mt-5 grid gap-4">{filtered.map((quote) => <button key={quote.id} onClick={() => navigate(`/provider/quotes/${quote.id}/edit`)} className="card p-5 text-left hover:shadow-card-hover"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs text-ink-500">{quote.reference}</p><h3 className="mt-1 font-semibold text-ink-700">{quote.requestTitle}</h3><p className="mt-1 text-sm text-ink-500">Client MOSALA</p></div><div className="text-right"><p className="font-display text-xl font-bold text-primary-600">{formatPrice(quote.total, quote.currency)}</p><StatusBadge status={quote.status} /></div></div></button>)}{!loading && !error && filtered.length === 0 && <p className="text-sm text-ink-500">Aucun devis dans cette catégorie.</p>}</div></div>;
}

export function ProviderQuoteEditor() {
  const { requestId, id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [labor, setLabor] = useState('');
  const [materials, setMaterials] = useState('');
  const [extra, setExtra] = useState('0');
  const [currency, setCurrency] = useState<Currency>('USD');
  const [conditions, setConditions] = useState('');
  const [expiresAt, setExpiresAt] = useState(() => new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const load = useCallback(async () => {
    if (!user) return { requests: [], quotes: [] };
    const [requests, quotes] = await Promise.all([loadProviderRequests(user.id), loadProviderQuotes(user.id)]);
    return { requests, quotes };
  }, [user]);
  const { data, loading, error } = useRemoteData(load);
  const quote = data?.quotes.find((item) => item.id === id);
  const request = data?.requests.find((item) => item.id === (requestId ?? quote?.requestId));
  useEffect(() => {
    if (!quote) return;
    setLabor(String(quote.labor));
    setMaterials(String(quote.materials));
    setExtra(String(quote.extraFees ?? 0));
    setCurrency(quote.currency);
    setConditions(quote.conditions ?? '');
    setExpiresAt(quote.expiresAt || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  }, [quote]);
  const total = (Number(labor) || 0) + (Number(materials) || 0) + (Number(extra) || 0);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !request || !data) return;
    const profile = await loadProviderProfile(user.id);
    if (!profile) {
      setSaveError('Créez votre profil professionnel avant de rédiger un devis.');
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      await createOrUpdateQuote({
        quoteId: quote?.id,
        requestId: request.id,
        professionalProfileId: profile.id,
        labor: Number(labor),
        materials: Number(materials),
        extraFees: Number(extra),
        currency,
        conditions,
        expiresAt,
      });
      navigate('/provider/quotes');
    } catch (error: unknown) {
      setSaveError(messageOf(error));
    } finally {
      setSaving(false);
    }
  };
  return <div><PageHeader title={id ? 'Modifier le devis' : 'Créer un devis'} subtitle={request ? `Demande : ${request.reference}` : 'Détail commercial de la proposition.'} /><RemoteStatus loading={loading} error={error} />{!loading && !request && <p className="text-sm text-error">Demande introuvable ou non attribuée à votre profil.</p>}{request && <form onSubmit={(event) => void submit(event)} className="grid gap-6 lg:grid-cols-3"><div className="lg:col-span-2 card p-6"><div className="grid gap-4 sm:grid-cols-3"><Field label="Main-d’œuvre" name="labor" type="number" value={labor} onChange={setLabor} /><Field label="Matériaux" name="materials" type="number" value={materials} onChange={setMaterials} /><Field label="Frais supplémentaires" name="extra" type="number" value={extra} onChange={setExtra} /></div><div className="mt-4"><label className="label" htmlFor="quote-conditions">Conditions du devis</label><textarea id="quote-conditions" value={conditions} onChange={(event) => setConditions(event.target.value)} className="input min-h-[100px]" /></div><div className="mt-4 grid gap-4 sm:grid-cols-2"><div><label className="label" htmlFor="quote-expiry">Date d’expiration</label><input id="quote-expiry" type="date" value={expiresAt} onChange={(event) => setExpiresAt(event.target.value)} className="input" /></div><div><label className="label" htmlFor="quote-currency">Devise</label><select id="quote-currency" value={currency} onChange={(event) => setCurrency(event.target.value as Currency)} className="input"><option value="CDF">CDF</option><option value="USD">USD</option></select></div></div></div><div className="card h-fit p-5"><h3 className="font-semibold text-ink-700">Récapitulatif</h3><div className="mt-4 space-y-3 text-sm"><Info label="Main-d’œuvre" value={formatPrice(Number(labor) || 0, currency)} /><Info label="Matériaux" value={formatPrice(Number(materials) || 0, currency)} /><Info label="Total" value={<strong className="text-primary-600">{formatPrice(total, currency)}</strong>} /></div>{saveError && <p className="mt-4 text-sm text-error" role="alert">{saveError}</p>}<button disabled={saving || total <= 0} className="btn-primary mt-6 w-full"><Send className="h-4 w-4" />{saving ? 'Envoi…' : 'Envoyer le devis'}</button></div></form>}</div>;
}

export function ProviderJobs() {
  const { user } = useAuth();
  const load = useCallback(() => user ? loadUserJobs(user.id) : Promise.resolve([]), [user]);
  const { data: jobs, loading, error, refresh } = useRemoteData(load);
  const [actionError, setActionError] = useState<string | null>(null);
  const confirm = async (jobId: string) => {
    try {
      await confirmJob(jobId);
      setActionError(null);
      refresh();
    } catch (error: unknown) {
      setActionError(messageOf(error));
    }
  };
  return <div><PageHeader title="Mes prestations" subtitle="Suivez les chantiers et interventions." /><RemoteStatus loading={loading} error={error} />{actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}<div className="grid gap-4">{(jobs ?? []).map((job) => <div key={job.id} className="card p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs text-ink-500">{job.reference}</p><h3 className="mt-1 font-semibold text-ink-700">{job.title}</h3><p className="mt-1 text-sm text-ink-500">Client MOSALA</p></div><div className="text-right"><StatusBadge status={job.status} /><p className="mt-2 font-semibold text-primary-600">{formatPrice(job.amount, job.currency)}</p></div></div><div className="mt-4 flex flex-wrap items-center gap-2 text-xs"><span className={`badge ${job.providerConfirmed ? 'badge-success' : 'badge-neutral'}`}>{job.providerConfirmed ? 'Votre confirmation' : 'Confirmation requise'}</span><span className={`badge ${job.clientConfirmed ? 'badge-success' : 'badge-neutral'}`}>{job.clientConfirmed ? 'Client confirmé' : 'Attente client'}</span>{job.status !== 'COMPLETED' && job.status !== 'CANCELLED' && <button onClick={() => void confirm(job.id)} className="btn-outline ml-auto px-3 py-1.5">Confirmer la fin</button>}</div></div>)}</div>{!loading && !error && jobs?.length === 0 && <p className="mt-4 text-sm text-ink-500">Aucune prestation.</p>}</div>;
}

export function ProviderPortfolio() {
  const { user } = useAuth();
  const load = useCallback(() => user ? loadProviderPortfolio(user.id) : Promise.resolve([]), [user]);
  const { data: items, loading, error, refresh } = useRemoteData(load);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;
    const form = new FormData(event.currentTarget);
    setSaving(true);
    setSaveError(null);
    try {
      await addPortfolioItem(user.id, { title: String(form.get('title')), imageUrl: String(form.get('image_url')) });
      event.currentTarget.reset();
      refresh();
    } catch (error: unknown) {
      setSaveError(messageOf(error));
    } finally {
      setSaving(false);
    }
  };
  const remove = async (id: string, profileId: string) => {
    try {
      await deletePortfolioItem(profileId, id);
      refresh();
    } catch (error: unknown) {
      setSaveError(messageOf(error));
    }
  };
  return <div><PageHeader title="Mon portfolio" subtitle="Présentez vos réalisations." /><RemoteStatus loading={loading} error={error} /><form onSubmit={(event) => void submit(event)} className="card mb-5 grid gap-3 p-5 sm:grid-cols-[1fr_1fr_auto]"><Field label="Titre" name="title" value="" required /><Field label="URL de l’image" name="image_url" type="url" value="" required /><button disabled={saving} className="btn-primary self-end"><Upload className="h-4 w-4" />Ajouter</button></form>{saveError && <p className="mb-4 text-sm text-error" role="alert">{saveError}</p>}<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{(items ?? []).map((item) => <div key={item.id} className="card overflow-hidden"><img src={item.image_url} alt={item.title} className="aspect-[4/3] w-full object-cover" /><div className="flex items-center justify-between p-4"><h3 className="font-semibold text-ink-700">{item.title}</h3><button onClick={() => user && void remove(item.id, user.id)} aria-label="Supprimer la réalisation" className="text-error"><Trash2 className="h-4 w-4" /></button></div></div>)}</div>{!loading && !error && items?.length === 0 && <p className="text-sm text-ink-500">Votre portfolio est vide.</p>}</div>;
}

export function ProviderReviews() {
  const { user } = useAuth();
  const load = useCallback(() => user ? loadReviewsForProvider(user.id) : Promise.resolve([]), [user]);
  const { data: reviews, loading, error, refresh } = useRemoteData(load);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [replying, setReplying] = useState<string | null>(null);
  const reply = async (event: FormEvent<HTMLFormElement>, reviewId: string) => {
    event.preventDefault();
    const text = new FormData(event.currentTarget).get('reply');
    setReplying(reviewId);
    setReplyError(null);
    try {
      await replyToReview(reviewId, String(text));
      refresh();
    } catch (error: unknown) {
      setReplyError(messageOf(error));
    } finally {
      setReplying(null);
    }
  };
  const average = reviews?.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0;
  return <div><PageHeader title="Mes avis" subtitle="Votre réputation auprès des clients." /><RemoteStatus loading={loading} error={error} /><div className="card mb-5 p-5"><div className="flex items-center gap-4"><div><p className="font-display text-3xl font-bold text-ink-700">{average.toFixed(1)}</p><p className="text-sm text-ink-500">{reviews?.length ?? 0} avis</p></div><div className="flex">{[1, 2, 3, 4, 5].map((star) => <Star key={star} className={`h-5 w-5 ${star <= Math.round(average) ? 'fill-accent-500 text-accent-500' : 'text-ink-200'}`} />)}</div></div></div>{replyError && <p className="mb-3 text-sm text-error" role="alert">{replyError}</p>}<div className="grid gap-4">{(reviews ?? []).map((review) => <div key={review.id} className="card p-5"><div className="flex justify-between"><div><p className="font-semibold text-ink-700">Client MOSALA</p><p className="mt-1 text-xs text-ink-500">{review.created_at.slice(0, 10)}</p></div><div className="flex">{[1, 2, 3, 4, 5].map((star) => <Star key={star} className={`h-4 w-4 ${star <= review.rating ? 'fill-accent-500 text-accent-500' : 'text-ink-200'}`} />)}</div></div>{review.comment && <p className="mt-3 text-sm text-ink-600">{review.comment}</p>}{review.reply ? <p className="mt-3 rounded-xl bg-ink-50 p-3 text-sm text-ink-600"><strong>Votre réponse :</strong> {review.reply}</p> : <form onSubmit={(event) => void reply(event, review.id)} className="mt-3 flex gap-2"><input name="reply" required maxLength={2000} className="input" placeholder="Répondre à cet avis" /><button disabled={replying === review.id} className="btn-outline">Répondre</button></form>}</div>)}</div>{!loading && !error && reviews?.length === 0 && <p className="text-sm text-ink-500">Aucun avis pour le moment.</p>}</div>;
}

export function ProviderMessages() {
  const { user } = useAuth();
  const [active, setActive] = useState('');
  const [draft, setDraft] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const load = useCallback(() => user ? loadClientConversations(user.id) : Promise.resolve({ conversations: [], messages: [] }), [user]);
  const { data, loading, error, refresh } = useRemoteData(load);
  const conversations = data?.conversations ?? [];
  const messages = data?.messages ?? [];
  const conversation = conversations.find((item) => item.id === active) ?? conversations[0];
  const chat = conversation ? messages.filter((message) => message.conversationId === conversation.id) : [];
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !conversation || !draft.trim()) return;
    try {
      await sendMessage(conversation.id, user.id, draft);
      setDraft('');
      setActionError(null);
      refresh();
    } catch (error: unknown) {
      setActionError(messageOf(error));
    }
  };
  return <div><PageHeader title="Messagerie" subtitle="Échangez avec vos clients." /><RemoteStatus loading={loading} error={error} />{actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}<div className="card grid min-h-[520px] overflow-hidden md:grid-cols-[280px_1fr]"><aside className="border-r border-ink-100 p-3">{conversations.map((item) => <button key={item.id} onClick={() => setActive(item.id)} className={`flex w-full items-center gap-3 rounded-xl p-3 text-left ${conversation?.id === item.id ? 'bg-primary-50' : 'hover:bg-ink-50'}`}><div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-600">{item.participantName[0]}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-ink-700">{item.participantName}</p><p className="truncate text-xs text-ink-500">{item.lastMessage}</p></div></button>)}</aside>{conversation ? <div className="flex min-h-[480px] flex-col"><div className="border-b border-ink-100 p-4 font-semibold text-ink-700">{conversation.participantName}</div><div className="flex-1 space-y-3 overflow-y-auto p-4">{chat.map((message) => <div key={message.id} className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${message.sender === 'me' ? 'ml-auto bg-primary-500 text-white' : 'bg-ink-100 text-ink-700'}`}>{message.text}</div>)}</div><form onSubmit={(event) => void submit(event)} className="flex gap-2 border-t border-ink-100 p-3"><input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={5000} className="input flex-1" placeholder="Votre message..." /><button disabled={!draft.trim()} className="btn-primary px-3"><Send className="h-4 w-4" /></button></form></div> : <div className="flex items-center justify-center p-8 text-sm text-ink-500">Aucune conversation pour le moment.</div>}</div></div>;
}

export function ProviderSubscription() {
  const { user } = useAuth();
  const [paymentMethod, setPaymentMethod] = useState('M-Pesa');
  const [paymentDetails, setPaymentDetails] = useState('');
  const load = useCallback(async (): Promise<Awaited<ReturnType<typeof loadProviderSubscription>>> => user
    ? loadProviderSubscription(user.id)
    : {
      current: null,
      plans: [],
      currentPlan: null,
      providerType: 'INDIVIDUAL',
      companyTrialStartedAt: null,
      companyTrialEndsAt: null,
    }, [user]);
  const { data, loading, error, refresh } = useRemoteData(load);
  const [actionError, setActionError] = useState<string | null>(null);
  const trialDaysLeft = data?.companyTrialEndsAt
    ? Math.max(0, Math.ceil((new Date(data.companyTrialEndsAt).getTime() - Date.now()) / 86400000))
    : 0;
  const companyTrialActive = data?.providerType === 'COMPANY' && trialDaysLeft > 0;
  const request = async (planId: string, requiresPayment: boolean) => {
    if (!user) return;
    if (requiresPayment && !paymentDetails.trim()) {
      setActionError('Saisissez la référence de transaction Mobile Money ou de paiement.');
      return;
    }
    try {
      await requestSubscription(planId, requiresPayment ? paymentMethod : undefined, requiresPayment ? paymentDetails : undefined);
      setActionError(null);
      setPaymentDetails('');
      refresh();
    } catch (error: unknown) {
      setActionError(messageOf(error));
    }
  };
  const hasPaidPlan = (data?.plans ?? []).some((plan) => plan.price > 0 && !plan.selected && !plan.pending);
  return <div><PageHeader title="Abonnements" subtitle="Gérez votre formule MOSALA." /><RemoteStatus loading={loading} error={error} />
    {data?.providerType === 'COMPANY' && <div className={`card mb-5 p-5 ${companyTrialActive ? 'border-accent-200 bg-accent-50' : 'border-warning/30 bg-warning/10'}`}><h2 className="font-semibold text-ink-700">{companyTrialActive ? 'Essai Entreprise gratuit en cours' : 'Période d’essai Entreprise terminée'}</h2><p className="mt-1 text-sm text-ink-600">{companyTrialActive ? `Votre essai d’un mois prend fin dans ${trialDaysLeft} jour(s), le ${new Date(data.companyTrialEndsAt!).toLocaleDateString('fr-CD')}.` : 'Pour continuer à apparaître dans les résultats avec plusieurs villes et services, choisissez l’abonnement Entreprise ci-dessous.'}</p></div>}
    {hasPaidPlan && <div className="card mb-5 p-5"><h2 className="font-semibold text-ink-700">Référence du paiement</h2><p className="mt-1 text-sm text-ink-500">Après le paiement manuel, indiquez la méthode et la référence reçue. L’administration vérifiera le paiement avant d’activer l’offre.</p><div className="mt-4 grid gap-4 sm:grid-cols-2"><div><label className="label" htmlFor="subscription-method">Méthode</label><select id="subscription-method" value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className="input"><option>M-Pesa</option><option>Orange Money</option><option>Airtel Money</option><option>Virement bancaire</option><option>Autre</option></select></div><div><label className="label" htmlFor="subscription-reference">Référence de transaction</label><input id="subscription-reference" value={paymentDetails} onChange={(event) => setPaymentDetails(event.target.value)} maxLength={1000} className="input" placeholder="Référence reçue après paiement" /></div></div></div>}
    {actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}
    {(data?.plans ?? []).map((plan) => <div key={plan.id} className={`card mb-4 p-5 ${plan.popular ? 'ring-2 ring-accent-400' : ''}`}><div className="flex flex-wrap items-center justify-between gap-4"><div><h3 className="font-semibold text-ink-700">{plan.name}</h3><p className="mt-1 text-sm text-ink-500">{plan.features.join(' • ')}</p></div><div className="text-right"><p className="font-display text-xl font-bold text-primary-600">{plan.price === 0 ? 'Gratuit' : `${formatPrice(plan.price, plan.currency)} / ${plan.period === 'month' ? 'mois' : plan.period}`}</p>{plan.selected ? <span className="badge-success">Formule active</span> : plan.pending ? <span className="badge-warning">Demande en attente</span> : <button onClick={() => void request(plan.id, plan.price > 0)} className="btn-outline mt-2">{plan.price === 0 ? 'Choisir' : 'Déclarer mon paiement'}</button>}</div></div></div>)}
    {data?.providerType === 'COMPANY' && !loading && data.plans.length === 0 && <p className="card p-5 text-sm text-ink-500">L’offre Entreprise est en cours de configuration. Contactez l’administration pour votre abonnement.</p>}
  </div>;
}

export function ProviderStats() {
  const { user } = useAuth();
  const load = useCallback(async () => {
    if (!user) return { requests: [], quotes: [], profile: null, jobs: [] };
    const [requests, quotes, profile, jobs] = await Promise.all([
      loadProviderRequests(user.id), loadProviderQuotes(user.id), loadProviderProfile(user.id), loadUserJobs(user.id),
    ]);
    return { requests, quotes, profile, jobs };
  }, [user]);
  const { data, loading, error } = useRemoteData(load);
  const quoteRate = data?.quotes.length ? Math.round((data.quotes.filter((quote) => quote.status === 'ACCEPTED').length / data.quotes.length) * 100) : 0;
  return <div><PageHeader title="Statistiques" subtitle="Performance de votre profil." /><RemoteStatus loading={loading} error={error} /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Vues du profil" value={String(data?.profile?.profile_views ?? 0)} icon={Eye} /><StatCard label="Demandes reçues" value={String(data?.requests.length ?? 0)} icon={FileText} color="accent" /><StatCard label="Taux de réponse" value={`${data?.requests.length ? Math.round((data.quotes.length / data.requests.length) * 100) : 0} %`} icon={MessageSquare} color="warning" /><StatCard label="Devis acceptés" value={`${quoteRate} %`} icon={CheckCircle2} color="accent" /></div><div className="mt-6 card p-6"><h2 className="font-semibold text-ink-700">Prestations terminées</h2><p className="mt-2 text-sm text-ink-500">{data?.jobs.filter((job) => job.status === 'COMPLETED').length ?? 0} prestations confirmées par les deux parties.</p></div></div>;
}

export function ProviderSettings() {
  const { user } = useAuth();
  const { data: catalog } = usePublicCatalog();
  const load = useCallback(() => user ? loadProviderProfile(user.id) : Promise.resolve(null), [user]);
  const { data: profile, loading, error, refresh } = useRemoteData(load);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !profile) return;
    const form = new FormData(event.currentTarget);
    try {
      await saveProviderProfile(user.id, {
        slug: profile.slug, display_name: profile.display_name, profession: profile.profession,
        primary_category_id: profile.primary_category_id ?? null,
        bio: profile.bio ?? '', provider_type: profile.provider_type,
        city_id: String(form.get('city_id')) || null,
        neighborhood_id: String(form.get('neighborhood_id')) || null,
        years_experience: profile.years_experience,
        availability: String(form.get('availability')) as ProfessionalProfile['availability'],
        phone: profile.phone, whatsapp: profile.whatsapp,
        photo_url: profile.photo_url ?? null,
      });
      setSaved(true);
      setSaveError(null);
      refresh();
    } catch (error: unknown) {
      setSaveError(messageOf(error));
    }
  };
  return <div><PageHeader title="Paramètres professionnels" subtitle="Disponibilité et zones d’intervention." /><RemoteStatus loading={loading} error={error} />{profile && <form onSubmit={(event) => void save(event)} className="card max-w-2xl p-6"><label className="label" htmlFor="availability">Disponibilité</label><select id="availability" name="availability" defaultValue={profile.availability} className="input"><option value="AVAILABLE">Disponible</option><option value="BUSY">Occupé</option><option value="UNAVAILABLE">Indisponible</option></select><label className="label mt-5" htmlFor="provider-settings-city">Ville principale</label><select id="provider-settings-city" name="city_id" defaultValue={profile.city_id ?? ''} className="input"><option value="">Non renseignée</option>{(catalog?.cities ?? []).map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}</select><label className="label mt-5" htmlFor="provider-settings-neighborhood">Quartier</label><select id="provider-settings-neighborhood" name="neighborhood_id" defaultValue={profile.neighborhood_id ?? ''} className="input"><option value="">Tous les quartiers</option>{(catalog?.neighborhoods ?? []).filter((item) => item.cityId === profile.city_id).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>{saveError && <p className="mt-4 text-sm text-error" role="alert">{saveError}</p>}{saved && <p className="mt-4 text-sm text-accent-700" role="status">Paramètres enregistrés.</p>}<button className="btn-primary mt-6">Enregistrer</button></form>}{!profile && !loading && !error && <p className="text-sm text-ink-500">Créez d’abord votre profil professionnel.</p>}</div>;
}

function Metric({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Eye }) {
  return <div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary-600"><Icon className="h-4 w-4" /></div><div className="flex-1"><p className="text-xs text-ink-500">{label}</p><p className="font-semibold text-ink-700">{value}</p></div></div>;
}
function Field({ label, name, value, onChange, type = 'text', required = false }: { label: string; name: string; value: string; onChange?: (value: string) => void; type?: string; required?: boolean }) {
  return <div><label className="label" htmlFor={name}>{label}</label><input id={name} name={name} type={type} required={required} min={type === 'number' ? 0 : undefined} value={onChange ? value : undefined} defaultValue={onChange ? undefined : value} onChange={onChange ? (event) => onChange(event.target.value) : undefined} className="input" /></div>;
}
function Info({ label, value }: { label: string; value: ReactNode }) {
  return <div className="flex items-start justify-between gap-3 text-sm"><span className="text-ink-500">{label}</span><span className="text-right font-medium text-ink-700">{value}</span></div>;
}
