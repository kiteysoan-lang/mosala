import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Users, Wrench, BadgeCheck, FileText, Flag, CreditCard, DollarSign,
  Settings, Search, Plus, Check, X, ArrowLeft, Upload,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/ClientLayout';
import { StatCard, Table, Tabs } from '@/components/shared';
import { StatusBadge, VerificationBadge } from '@/components/shared/Badges';
import {
  createAdminCategory, createAdminCity, createAdminNeighborhood, loadAdminAuditLogs,
  loadAdminCategorySuggestions, loadAdminDistributionStats, loadAdminJobs, loadAdminLocations, loadAdminNotifications, loadContactMessages,
  loadAdminDisputesForUser, loadAdminProviderDetail, loadAdminProviders, loadAdminQuotes, loadAdminReports, loadAdminRequests, loadAdminReviews,
  loadAdminUserDetail,
  loadAdminSettings, loadAdminSubscriptionPlans, loadAdminUsers, loadAdminVerifications,
  loadPayments, loadPublicCatalog, loadAdminSponsored, createAdminSponsoredListing, reviewPayment, reviewVerification,
  resolveAdminDispute, reviewCategorySuggestion, saveAdminProviderDetail, saveAdminSetting, saveAdminUserDetail,
  setAdminSubscriptionPlanActive, setProviderPublished, setProviderVerification, setSponsoredListingActive,
  updateAdminCityCoordinates, updateAdminSubscriptionPlan, updateContactMessageStatus, updateReport,
} from '@/lib/platformData';
import { formatPrice } from '@/lib/utils';
import { uploadCompressedImage } from '@/lib/imageUpload';
import { RemoteStatus, useRemoteData } from '@/lib/useRemoteData';

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : 'Une erreur inattendue est survenue.';
}

export function AdminDashboard() {
  const load = useCallback(async () => {
    const [users, providers, requests, payments, verifications, reports, audit] = await Promise.all([
      loadAdminUsers(), loadAdminProviders(), loadAdminRequests(), loadPayments(),
      loadAdminVerifications(), loadAdminReports(), loadAdminAuditLogs(),
    ]);
    return { users, providers, requests, payments, verifications, reports, audit };
  }, []);
  const { data, loading, error } = useRemoteData(load);
  const month = new Date().toISOString().slice(0, 7);
  const requestsThisMonth = data?.requests.filter((request) => request.createdAt.startsWith(month)).length ?? 0;
  const pendingPayments = data?.payments.filter((payment) => payment.status === 'PENDING').length ?? 0;
  return <div className="space-y-7">
    <div>
      <PageHeader title="Tableau de bord" subtitle="Vue générale de la plateforme MOSALA." />
      <RemoteStatus loading={loading} error={error} />
    </div>
    <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-4">
      <StatCard label="Utilisateurs" value={data?.users.length ?? 0} icon={Users} />
      <StatCard label="Prestataires" value={data?.providers.length ?? 0} icon={Wrench} color="accent" />
      <StatCard label="Demandes ce mois" value={requestsThisMonth} icon={FileText} color="warning" />
      <StatCard label="Paiements à valider" value={pendingPayments} icon={DollarSign} color="error" />
    </div>
    <div className="grid gap-6 2xl:grid-cols-[minmax(0,2fr)_minmax(20rem,1fr)]">
      <div className="card min-w-0 p-6">
        <h2 className="font-semibold text-ink-700">Activité récente</h2>
        <div className="mt-5">
          <Table headers={['Acteur', 'Action', 'Cible', 'Date']} rows={(data?.audit ?? []).slice(0, 6).map((entry) => [entry.actor, entry.action, entry.target, entry.created_at.slice(0, 16).replace('T', ' ')])} />
        </div>
        {!loading && !error && !data?.audit.length && <p className="mt-4 text-sm text-ink-500">Aucune activité enregistrée.</p>}
      </div>
      <div className="card p-6">
        <h2 className="font-semibold text-ink-700">À traiter</h2>
        <div className="mt-5 space-y-4">
          <QueueItem icon={BadgeCheck} label="Vérifications" value={data?.verifications.filter((item) => item.status === 'PENDING').length ?? 0} />
          <QueueItem icon={Flag} label="Signalements ouverts" value={data?.reports.filter((item) => ['OPEN', 'IN_REVIEW'].includes(item.status)).length ?? 0} />
          <QueueItem icon={CreditCard} label="Paiements" value={pendingPayments} />
          <QueueItem icon={FileText} label="Demandes contestées" value={data?.requests.filter((item) => item.status === 'DISPUTED').length ?? 0} />
        </div>
      </div>
    </div>
  </div>;
}

export function AdminUsers() {
  const [query, setQuery] = useState('');
  const load = useCallback(() => loadAdminUsers(), []);
  const { data: users, loading, error } = useRemoteData(load);
  const filtered = (users ?? []).filter((user) => `${user.name} ${user.email}`.toLowerCase().includes(query.toLowerCase()));
  return <div><PageHeader title="Utilisateurs" subtitle="Consultez et modifiez les fiches des clients et des prestataires." /><RemoteStatus loading={loading} error={error} /><div className="relative mb-4 max-w-md"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} className="input pl-9" placeholder="Rechercher un utilisateur" /></div><Table headers={['Nom', 'Email', 'Rôle', 'Statut', 'Inscription', 'Fiche']} rows={filtered.map((user) => [user.name, user.email, user.role, <span key={user.id} className={user.status === 'active' ? 'badge-success' : 'badge-error'}>{user.status === 'active' ? 'Actif' : 'Suspendu'}</span>, user.joinedAt, <Link key={user.id} to={`/admin/users/${user.id}`} className="btn-outline px-3 py-1.5">Ouvrir la fiche</Link>])} />{!loading && !error && !filtered.length && <p className="mt-4 text-sm text-ink-500">Aucun utilisateur trouvé.</p>}</div>;
}

export function AdminUserDetail() {
  const { id = '' } = useParams();
  const load = useCallback(() => loadAdminUserDetail(id), [id]);
  const { data: user, loading, error, refresh } = useRemoteData(load);
  const [actionError, setActionError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setSaving(true);
    setSaved(false);
    try {
      await saveAdminUserDetail(id, {
        first_name: String(values.get('first_name') ?? '').trim(),
        last_name: String(values.get('last_name') ?? '').trim(),
        phone: String(values.get('phone') ?? '').trim(),
      });
      setActionError(null);
      setSaved(true);
      refresh();
    } catch (saveError: unknown) {
      setActionError(messageOf(saveError));
    } finally {
      setSaving(false);
    }
  };
  return <div>
    <PageHeader title={user ? `Fiche de ${[user.first_name, user.last_name].filter(Boolean).join(' ') || user.email || 'l’utilisateur'}` : 'Fiche utilisateur'} subtitle="Coordonnées et historique des litiges associés." action={<Link to="/admin/users" className="btn-outline"><ArrowLeft className="h-4 w-4" />Retour aux utilisateurs</Link>} />
    <RemoteStatus loading={loading} error={error} />
    {user && <>
      {actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}
      <div className="grid gap-5 xl:grid-cols-2">
        <form onSubmit={(event) => void submit(event)} className="card space-y-4 p-5">
          <div><h2 className="font-semibold text-ink-700">Coordonnées du compte</h2><p className="mt-1 text-sm text-ink-500">Les modifications sont enregistrées sur le profil utilisateur.</p></div>
          <AdminField label="Prénom" name="first_name" value={user.first_name ?? ''} required />
          <AdminField label="Nom" name="last_name" value={user.last_name ?? ''} />
          <AdminField label="Téléphone" name="phone" value={user.phone ?? ''} />
          <div><span className="label">Adresse e-mail</span><p className="input flex items-center bg-ink-50">{user.email ?? 'Non renseignée'}</p></div>
          <div className="flex flex-wrap items-center gap-3"><button disabled={saving} className="btn-primary">{saving ? 'Enregistrement…' : 'Enregistrer les modifications'}</button>{saved && <span className="text-sm text-accent-700" role="status">Fiche mise à jour.</span>}</div>
        </form>
        <div className="card p-5">
          <h2 className="font-semibold text-ink-700">Compte MOSALA</h2>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <DetailValue label="Rôle(s)" value={user.roles.join(', ') || 'USER'} />
            <DetailValue label="Inscription" value={user.created_at.slice(0, 10)} />
            <DetailValue label="Statut du compte" value={user.is_active ? 'Actif' : 'Inactif'} />
            <DetailValue label="Prestataire lié" value={user.provider?.display_name ?? 'Aucun'} />
          </dl>
          {user.provider && <Link to={`/admin/providers/${user.provider.id}`} className="btn-outline mt-5"><Wrench className="h-4 w-4" />Ouvrir la fiche prestataire</Link>}
        </div>
      </div>
      <AdminDisputesPanel userId={user.id} />
    </>}
    {!loading && !error && !user && <p className="card p-5 text-sm text-ink-500">Ce compte n’existe pas ou n’est pas accessible.</p>}
  </div>;
}

export function AdminProviders() {
  const load = useCallback(() => loadAdminProviders(), []);
  const { data: providers, loading, error, refresh } = useRemoteData(load);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);
  const togglePublished = async (id: string, published: boolean) => {
    setActingId(id);
    try {
      await setProviderPublished(id, !published);
      setActionError(null);
      refresh();
    } catch (error: unknown) {
      setActionError(messageOf(error));
    } finally {
      setActingId(null);
    }
  };
  const updateVerification = async (id: string, status: 'VERIFIED' | 'REJECTED') => {
    setActingId(id);
    try {
      await setProviderVerification(id, status);
      setActionError(null);
      refresh();
    } catch (error: unknown) {
      setActionError(messageOf(error));
    } finally {
      setActingId(null);
    }
  };
  return <div><PageHeader title="Prestataires" subtitle="Consultez les profils, traitez les litiges puis vérifiez et publiez les prestataires." /><RemoteStatus loading={loading} error={error} />{actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}<Table headers={['Prestataire', 'Métier', 'Ville', 'Vérification', 'Publication', 'Plan', 'Actions']} rows={(providers ?? []).map((provider) => [provider.display_name, provider.profession, provider.cityName, <VerificationBadge key={provider.id} status={provider.verification_status} />, provider.published ? 'Publié' : 'Non publié', provider.plan_tier, <div key={provider.id} className="flex min-w-56 flex-wrap gap-2"><Link to={`/admin/providers/${provider.id}`} className="btn-outline px-3 py-1.5">Fiche</Link><button disabled={actingId === provider.id || provider.verification_status === 'VERIFIED'} onClick={() => void updateVerification(provider.id, 'VERIFIED')} className="btn-accent px-3 py-1.5">{actingId === provider.id ? 'Traitement…' : provider.verification_status === 'VERIFIED' ? 'Vérifié' : 'Vérifier'}</button>{provider.verification_status !== 'REJECTED' && <button disabled={actingId === provider.id} onClick={() => void updateVerification(provider.id, 'REJECTED')} className="btn-outline px-3 py-1.5">{provider.verification_status === 'VERIFIED' ? 'Révoquer' : 'Refuser'}</button>}<button disabled={actingId === provider.id || provider.verification_status !== 'VERIFIED'} title={provider.verification_status !== 'VERIFIED' ? 'Le profil doit être vérifié avant publication.' : undefined} onClick={() => void togglePublished(provider.id, provider.published)} className="btn-outline px-3 py-1.5">{provider.published ? 'Dépublier' : 'Publier'}</button></div>])} />{!loading && !error && !providers?.length && <p className="mt-4 text-sm text-ink-500">Aucun profil professionnel enregistré.</p>}</div>;
}

export function AdminProviderDetail() {
  const { id = '' } = useParams();
  const load = useCallback(() => loadAdminProviderDetail(id), [id]);
  const { data: provider, loading, error, refresh } = useRemoteData(load);
  const [actionError, setActionError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [acting, setActing] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setSaving(true);
    setSaved(false);
    try {
      await saveAdminProviderDetail(id, {
        display_name: String(values.get('display_name') ?? '').trim(),
        profession: String(values.get('profession') ?? '').trim(),
        bio: String(values.get('bio') ?? '').trim(),
        phone: String(values.get('provider_phone') ?? '').trim(),
        whatsapp: String(values.get('whatsapp') ?? '').trim(),
      });
      setActionError(null);
      setSaved(true);
      refresh();
    } catch (saveError: unknown) {
      setActionError(messageOf(saveError));
    } finally {
      setSaving(false);
    }
  };
  const updateVerification = async (status: 'VERIFIED' | 'REJECTED') => {
    setActing(true);
    try {
      await setProviderVerification(id, status);
      setActionError(null);
      refresh();
    } catch (actionError: unknown) {
      setActionError(messageOf(actionError));
    } finally {
      setActing(false);
    }
  };
  const togglePublished = async () => {
    if (!provider) return;
    setActing(true);
    try {
      await setProviderPublished(id, !provider.published);
      setActionError(null);
      refresh();
    } catch (actionError: unknown) {
      setActionError(messageOf(actionError));
    } finally {
      setActing(false);
    }
  };
  return <div>
    <PageHeader title={provider?.display_name ?? 'Fiche prestataire'} subtitle="Coordonnées, profil professionnel et litiges associés." action={<Link to="/admin/providers" className="btn-outline"><ArrowLeft className="h-4 w-4" />Retour aux prestataires</Link>} />
    <RemoteStatus loading={loading} error={error} />
    {provider && <>
      {actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}
      <div className="grid gap-5 xl:grid-cols-2">
        <form onSubmit={(event) => void submit(event)} className="card space-y-4 p-5">
          <div><h2 className="font-semibold text-ink-700">Profil professionnel</h2><p className="mt-1 text-sm text-ink-500">Modifiez les informations visibles sur la plateforme.</p></div>
          <AdminField label="Nom affiché" name="display_name" value={provider.display_name} required />
          <AdminField label="Métier" name="profession" value={provider.profession} required />
          <div><label className="label" htmlFor="admin-provider-bio">Présentation</label><textarea id="admin-provider-bio" name="bio" defaultValue={provider.bio ?? ''} rows={5} className="input min-h-28" /></div>
          <AdminField label="Téléphone professionnel" name="provider_phone" value={provider.phone ?? ''} />
          <AdminField label="WhatsApp" name="whatsapp" value={provider.whatsapp ?? ''} />
          <div className="flex flex-wrap items-center gap-3"><button disabled={saving} className="btn-primary">{saving ? 'Enregistrement…' : 'Enregistrer les modifications'}</button>{saved && <span className="text-sm text-accent-700" role="status">Fiche mise à jour.</span>}</div>
        </form>
        <div className="card p-5">
          <h2 className="font-semibold text-ink-700">État du compte professionnel</h2>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <DetailValue label="Ville" value={provider.cityName} />
            <DetailValue label="Type" value={provider.provider_type === 'COMPANY' ? 'Entreprise' : 'Indépendant'} />
            <DetailValue label="Disponibilité" value={provider.availability} />
            <DetailValue label="Expérience" value={`${provider.years_experience} an(s)`} />
            <DetailValue label="Plan" value={provider.plan_tier} />
            <DetailValue label="Inscription" value={provider.created_at.slice(0, 10)} />
            <DetailValue label="Vérification" value={provider.verification_status} />
            <DetailValue label="Publication" value={provider.published ? 'Publié' : 'Non publié'} />
          </dl>
          <div className="mt-5 flex flex-wrap gap-2">
            {provider.account && <Link to={`/admin/users/${provider.user_id}`} className="btn-outline"><Users className="h-4 w-4" />Fiche du compte</Link>}
            <button disabled={acting || provider.verification_status === 'VERIFIED'} onClick={() => void updateVerification('VERIFIED')} className="btn-accent">{acting ? 'Traitement…' : 'Vérifier'}</button>
            {provider.verification_status !== 'REJECTED' && <button disabled={acting} onClick={() => void updateVerification('REJECTED')} className="btn-outline">{provider.verification_status === 'VERIFIED' ? 'Révoquer la vérification' : 'Refuser'}</button>}
            <button disabled={acting || (provider.verification_status !== 'VERIFIED' && !provider.published)} onClick={() => void togglePublished()} className="btn-outline">{provider.published ? 'Dépublier' : 'Publier'}</button>
          </div>
          {provider.account && <p className="mt-4 text-sm text-ink-500">{[provider.account.first_name, provider.account.last_name].filter(Boolean).join(' ') || provider.account.email} · {provider.account.email ?? 'E-mail inconnu'} · {provider.account.phone ?? 'Téléphone non renseigné'}</p>}
        </div>
      </div>
      <AdminDisputesPanel userId={provider.user_id} />
    </>}
    {!loading && !error && !provider && <p className="card p-5 text-sm text-ink-500">Ce profil professionnel n’existe pas ou n’est pas accessible.</p>}
  </div>;
}

export function AdminVerifications() {
  const [active, setActive] = useState('PENDING');
  const load = useCallback(() => loadAdminVerifications(), []);
  const { data: records, loading, error, refresh } = useRemoteData(load);
  const [actionError, setActionError] = useState<string | null>(null);
  const list = (records ?? []).filter((record) => active === 'all' || record.status === active);
  const decide = async (id: string, status: 'VERIFIED' | 'REJECTED') => {
    try {
      await reviewVerification(id, status);
      setActionError(null);
      refresh();
    } catch (error: unknown) {
      setActionError(messageOf(error));
    }
  };
  return <div><PageHeader title="Vérifications" subtitle="Validez les demandes; publiez ensuite les profils validés depuis Prestataires." /><RemoteStatus loading={loading} error={error} /><Tabs tabs={[{ id: 'PENDING', label: 'En attente', count: records?.filter((item) => item.status === 'PENDING').length ?? 0 }, { id: 'VERIFIED', label: 'Validées' }, { id: 'REJECTED', label: 'Refusées' }, { id: 'all', label: 'Toutes' }]} active={active} onChange={setActive} />{actionError && <p className="my-3 text-sm text-error" role="alert">{actionError}</p>}<div className="mt-5"><Table headers={['Prestataire', 'Métier', 'Soumis', 'Documents', 'Statut', 'Actions']} rows={list.map((record) => [record.provider, record.profession, record.submitted_at.slice(0, 10), String(record.documentCount), <StatusBadge key={record.id} status={record.status} />, record.status === 'PENDING' ? <div key={record.id} className="flex gap-2"><button onClick={() => void decide(record.id, 'VERIFIED')} className="btn-accent px-3 py-1.5"><Check className="h-4 w-4" />Valider</button><button onClick={() => void decide(record.id, 'REJECTED')} className="btn-outline px-3 py-1.5"><X className="h-4 w-4" />Refuser</button></div> : '—'])} /></div>{!loading && !error && !list.length && <p className="mt-4 text-sm text-ink-500">Aucune demande dans cette catégorie.</p>}</div>;
}

export function AdminCategories() {
  const load = useCallback(async () => {
    const [catalog, suggestions] = await Promise.all([loadPublicCatalog(), loadAdminCategorySuggestions()]);
    return { catalog, suggestions };
  }, []);
  const { data, loading, error, refresh } = useRemoteData(load);
  const [actionError, setActionError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [correctedNames, setCorrectedNames] = useState<Record<string, string>>({});
  const decideSuggestion = async (suggestion: NonNullable<typeof data>['suggestions'][number], decision: 'APPROVED' | 'REJECTED') => {
    try {
      await reviewCategorySuggestion(
        suggestion,
        decision,
        correctedNames[suggestion.id] ?? suggestion.proposed_name,
      );
      setActionError(null);
      refresh();
    } catch (error: unknown) {
      setActionError(messageOf(error));
    }
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    try {
      await createAdminCategory({ name: String(values.get('name')), description: String(values.get('description')) });
      form.reset();
      setActionError(null);
      setSaved(true);
      refresh();
    } catch (error: unknown) {
      setSaved(false);
      setActionError(messageOf(error));
    }
  };
  return <div><PageHeader title="Catégories" subtitle="Gérez les catégories et les métiers proposés par les prestataires." /><RemoteStatus loading={loading} error={error} /><form onSubmit={(event) => void submit(event)} className="card mb-5 grid gap-3 p-5 sm:grid-cols-[1fr_2fr_auto]"><AdminField label="Nom" name="name" required /><AdminField label="Description" name="description" /><button className="btn-primary self-end"><Plus className="h-4 w-4" />Ajouter</button></form>{actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}{saved && <p className="mb-3 text-sm text-accent-700" role="status">Catégorie créée.</p>}<h2 className="mb-3 font-semibold text-ink-700">Métiers proposés</h2><Table headers={['Proposition', 'Description', 'Nom corrigé', 'Date', 'Statut', 'Actions']} rows={(data?.suggestions ?? []).map((suggestion) => [suggestion.proposed_name, suggestion.description || '—', suggestion.status === 'PENDING' ? <input key={suggestion.id} aria-label={`Nom corrigé pour ${suggestion.proposed_name}`} value={correctedNames[suggestion.id] ?? suggestion.proposed_name} onChange={(event) => setCorrectedNames((current) => ({ ...current, [suggestion.id]: event.target.value }))} maxLength={100} className="input min-w-48" /> : '—', suggestion.created_at.slice(0, 10), suggestion.status, suggestion.status === 'PENDING' ? <div key={suggestion.id} className="flex gap-2"><button onClick={() => void decideSuggestion(suggestion, 'APPROVED')} className="btn-accent px-3 py-1.5"><Check className="h-4 w-4" />Valider</button><button onClick={() => void decideSuggestion(suggestion, 'REJECTED')} className="btn-outline px-3 py-1.5"><X className="h-4 w-4" />Refuser</button></div> : '—'])} />{!loading && !error && !data?.suggestions.length && <p className="mt-3 text-sm text-ink-500">Aucune proposition de métier en attente.</p>}<h2 className="mb-3 mt-8 font-semibold text-ink-700">Catalogue des catégories</h2><Table headers={['Catégorie', 'Description', 'Services']} rows={(data?.catalog.categories ?? []).map((category) => [category.name, category.description, String(category.servicesCount)])} /></div>;
}

export function AdminLocations() {
  const load = useCallback(() => loadAdminLocations(), []);
  const { data, loading, error, refresh } = useRemoteData(load);
  const [actionError, setActionError] = useState<string | null>(null);
  const [citySaved, setCitySaved] = useState(false);
  const [neighborhoodSaved, setNeighborhoodSaved] = useState(false);
  const [coordinatesSaved, setCoordinatesSaved] = useState(false);
  const [coordinateCityId, setCoordinateCityId] = useState('');
  useEffect(() => {
    if (!coordinateCityId && data?.cities[0]) setCoordinateCityId(data.cities[0].id);
  }, [coordinateCityId, data?.cities]);
  const selectedCoordinateCity = data?.cities.find((city) => city.id === coordinateCityId);
  const submitCity = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    try {
      await createAdminCity(String(values.get('province_id')), String(values.get('city_name')));
      form.reset();
      setActionError(null);
      setCitySaved(true);
      refresh();
    } catch (error: unknown) {
      setCitySaved(false);
      setActionError(messageOf(error));
    }
  };
  const submitNeighborhood = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    try {
      await createAdminNeighborhood(String(values.get('city_id')), String(values.get('neighborhood_name')));
      form.reset();
      setActionError(null);
      setNeighborhoodSaved(true);
      refresh();
    } catch (error: unknown) {
      setNeighborhoodSaved(false);
      setActionError(messageOf(error));
    }
  };
  const submitCoordinates = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    try {
      await updateAdminCityCoordinates(
        String(values.get('city_id')),
        Number(values.get('latitude')),
        Number(values.get('longitude')),
      );
      setActionError(null);
      setCoordinatesSaved(true);
      refresh();
    } catch (error: unknown) {
      setCoordinatesSaved(false);
      setActionError(messageOf(error));
    }
  };
  return <div>
    <PageHeader title="Localités" subtitle="Villes, provinces et quartiers de la base MOSALA." />
    <RemoteStatus loading={loading} error={error} />
    {actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}
    <div className="grid gap-5 lg:grid-cols-2">
      <form onSubmit={(event) => void submitCity(event)} className="card p-5">
        <h2 className="font-semibold text-ink-700">Ajouter une ville</h2>
        <label className="label mt-4" htmlFor="location-province">Province</label>
        <select required name="province_id" id="location-province" className="input"><option value="">Choisir une province</option>{(data?.provinces ?? []).map((province) => <option key={province.id} value={province.id}>{province.name} • {province.countryName}</option>)}</select>
        <AdminField label="Nom de la ville" name="city_name" required />
        <button className="btn-primary mt-4"><Plus className="h-4 w-4" />Ajouter la ville</button>
        {citySaved && <p className="mt-3 text-sm text-accent-700">Ville enregistrée.</p>}
        <div className="mt-5"><Table headers={['Ville', 'Province', 'Coordonnées GPS']} rows={(data?.cities ?? []).map((city) => [city.name, city.provinceName, city.latitude !== null && city.longitude !== null ? `${city.latitude}, ${city.longitude}` : 'À renseigner'])} /></div>
      </form>
      <form onSubmit={(event) => void submitNeighborhood(event)} className="card p-5">
        <h2 className="font-semibold text-ink-700">Ajouter un quartier</h2>
        <label className="label mt-4" htmlFor="location-city">Ville</label>
        <select required name="city_id" id="location-city" className="input"><option value="">Choisir une ville</option>{(data?.cities ?? []).map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}</select>
        <AdminField label="Nom du quartier" name="neighborhood_name" required />
        <button className="btn-primary mt-4"><Plus className="h-4 w-4" />Ajouter le quartier</button>
        {neighborhoodSaved && <p className="mt-3 text-sm text-accent-700">Quartier enregistré.</p>}
        <div className="mt-5"><Table headers={['Quartier', 'Ville']} rows={(data?.neighborhoods ?? []).map((neighborhood) => [neighborhood.name, neighborhood.cityName])} /></div>
      </form>
      <form onSubmit={(event) => void submitCoordinates(event)} className="card p-5 lg:col-span-2">
        <h2 className="font-semibold text-ink-700">Coordonnées des villes</h2>
        <p className="mt-1 text-sm text-ink-500">Renseignez le centre approximatif de chaque ville pour la détection depuis la position du client.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div><label className="label" htmlFor="geo-city">Ville</label><select required name="city_id" id="geo-city" value={coordinateCityId} onChange={(event) => { setCoordinateCityId(event.target.value); setCoordinatesSaved(false); }} className="input"><option value="">Choisir une ville</option>{(data?.cities ?? []).map((city) => <option key={city.id} value={city.id}>{city.name} · {city.provinceName}</option>)}</select></div>
          <div><label className="label" htmlFor="geo-latitude">Latitude</label><input key={`geo-lat-${coordinateCityId}`} required name="latitude" id="geo-latitude" type="number" min="-90" max="90" step="any" defaultValue={selectedCoordinateCity?.latitude ?? ''} className="input" /></div>
          <div><label className="label" htmlFor="geo-longitude">Longitude</label><input key={`geo-lon-${coordinateCityId}`} required name="longitude" id="geo-longitude" type="number" min="-180" max="180" step="any" defaultValue={selectedCoordinateCity?.longitude ?? ''} className="input" /></div>
        </div>
        <button className="btn-primary mt-4">Enregistrer les coordonnées</button>
        {coordinatesSaved && <p className="mt-3 text-sm text-accent-700" role="status">Coordonnées enregistrées.</p>}
      </form>
    </div>
  </div>;
}

export function AdminRequests() {
  const load = useCallback(() => loadAdminRequests(), []);
  const { data, loading, error } = useRemoteData(load);
  return <AdminTablePage title="Demandes" subtitle="Toutes les demandes de la plateforme." loading={loading} error={error} headers={['Référence', 'Titre', 'Ville', 'Statut', 'Réponses']} rows={(data ?? []).map((request) => [request.reference, request.title, request.cityName, <StatusBadge key={request.id} status={request.status} />, String(request.responsesCount)])} />;
}

export function AdminDistribution() {
  const load = useCallback(() => loadAdminDistributionStats(), []);
  const { data, loading, error } = useRemoteData(load);
  return <div><PageHeader title="Distribution" subtitle="Suivi de l’attribution des demandes aux prestataires." /><RemoteStatus loading={loading} error={error} /><div className="grid gap-4 lg:grid-cols-3"><StatCard label="Demandes enregistrées" value={data?.requests ?? 0} icon={FileText} /><StatCard label="Prestataires attribués en moyenne" value={data?.averageRecipients ?? 0} icon={Users} color="accent" /><StatCard label="Sans prestataire attribué" value={data?.withoutRecipients ?? 0} icon={Flag} color="warning" /></div><div className="mt-6 card p-6"><h2 className="font-semibold text-ink-700">Règle actuelle</h2><p className="mt-2 text-sm text-ink-600">À la création d’une demande, la base la distribue automatiquement à un maximum de cinq prestataires publiés et disponibles, selon les catégories ou services associés.</p><p className="mt-2 text-sm text-ink-500">Le nombre maximal est actuellement défini par la fonction de distribution Supabase.</p></div></div>;
}

export function AdminQuotes() {
  const load = useCallback(() => loadAdminQuotes(), []);
  const { data, loading, error } = useRemoteData(load);
  return <AdminTablePage title="Devis" subtitle="Toutes les propositions commerciales." loading={loading} error={error} headers={['Référence', 'Demande', 'Prestataire', 'Montant', 'Statut']} rows={(data ?? []).map((quote) => [quote.reference, quote.requestTitle, quote.providerName, formatPrice(quote.total, quote.currency), <StatusBadge key={quote.id} status={quote.status} />])} />;
}

export function AdminJobs() {
  const load = useCallback(() => loadAdminJobs(), []);
  const { data, loading, error } = useRemoteData(load);
  return <AdminTablePage title="Prestations" subtitle="Suivi des prestations." loading={loading} error={error} headers={['Référence', 'Titre', 'Prestataire', 'Client', 'Montant', 'Statut']} rows={(data ?? []).map((job) => [job.reference, job.title, job.providerName, job.clientName, formatPrice(job.amount, job.currency), <StatusBadge key={job.id} status={job.status} />])} />;
}

export function AdminReviews() {
  const load = useCallback(() => loadAdminReviews(), []);
  const { data, loading, error } = useRemoteData(load);
  return <AdminTablePage title="Avis" subtitle="Avis clients enregistrés dans la base." loading={loading} error={error} headers={['Auteur', 'Prestataire', 'Prestation', 'Note', 'Commentaire', 'Date']} rows={(data ?? []).map((review) => [review.author, review.provider, review.jobTitle, String(review.rating), review.comment ?? '—', review.created_at.slice(0, 10)])} />;
}

export function AdminReports() {
  const load = useCallback(() => loadAdminReports(), []);
  const { data, loading, error, refresh } = useRemoteData(load);
  const [actionError, setActionError] = useState<string | null>(null);
  const update = async (id: string, status: 'IN_REVIEW' | 'RESOLVED' | 'DISMISSED') => {
    try {
      await updateReport(id, status);
      setActionError(null);
      refresh();
    } catch (error: unknown) {
      setActionError(messageOf(error));
    }
  };
  return <div><PageHeader title="Signalements" subtitle="Traitement des incidents signalés." /><RemoteStatus loading={loading} error={error} />{actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}<Table headers={['Auteur', 'Objet', 'Motif', 'Date', 'Statut', 'Actions']} rows={(data ?? []).map((report) => [report.reporter, report.subject, report.reason, report.created_at.slice(0, 10), <StatusBadge key={report.id} status={report.status} />, ['OPEN', 'IN_REVIEW'].includes(report.status) ? <div key={report.id} className="flex gap-2"><button onClick={() => void update(report.id, 'IN_REVIEW')} className="btn-outline px-3 py-1.5">Examiner</button><button onClick={() => void update(report.id, 'RESOLVED')} className="btn-accent px-3 py-1.5">Résoudre</button><button onClick={() => void update(report.id, 'DISMISSED')} className="btn-ghost px-3 py-1.5">Classer</button></div> : report.resolution ?? '—'])} /></div>;
}

export function AdminNotifications() {
  const load = useCallback(() => loadAdminNotifications(), []);
  const { data, loading, error } = useRemoteData(load);
  return <AdminTablePage title="Notifications" subtitle="Historique des notifications utilisateurs (200 dernières)." loading={loading} error={error} headers={['Titre', 'Contenu', 'Type', 'Lu', 'Date']} rows={(data ?? []).map((notification) => [notification.title, notification.content ?? '', notification.type, notification.read ? 'Oui' : 'Non', notification.created_at.slice(0, 10)])} />;
}

export function AdminContactMessages() {
  const load = useCallback(() => loadContactMessages(), []);
  const { data, loading, error, refresh } = useRemoteData(load);
  const [actionError, setActionError] = useState<string | null>(null);
  const update = async (id: string, status: 'IN_REVIEW' | 'RESOLVED') => {
    try {
      await updateContactMessageStatus(id, status);
      setActionError(null);
      refresh();
    } catch (error: unknown) {
      setActionError(messageOf(error));
    }
  };
  return <div><PageHeader title="Messages de contact" subtitle="Messages envoyés depuis le formulaire public." /><RemoteStatus loading={loading} error={error} />{actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}<div className="grid gap-4">{(data ?? []).map((message) => <article key={message.id} className="card p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold text-ink-700">{message.subject}</h2><p className="mt-1 text-sm text-ink-500">{message.name} · <a className="text-primary-600" href={`mailto:${message.email}`}>{message.email}</a> · {message.created_at.slice(0, 10)}</p></div><StatusBadge status={message.status} /></div><p className="mt-4 whitespace-pre-wrap text-sm text-ink-600">{message.message}</p>{message.status !== 'RESOLVED' && <div className="mt-4 flex gap-2"><button onClick={() => void update(message.id, 'IN_REVIEW')} className="btn-outline px-3 py-1.5">En cours</button><button onClick={() => void update(message.id, 'RESOLVED')} className="btn-accent px-3 py-1.5">Résolu</button></div>}</article>)}</div>{!loading && !error && !data?.length && <p className="text-sm text-ink-500">Aucun message reçu.</p>}</div>;
}

export function AdminSubscriptions() {
  const load = useCallback(() => loadAdminSubscriptionPlans(), []);
  const { data, loading, error, refresh } = useRemoteData(load);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);
  const savePlan = async (event: FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setActingId(id);
    try {
      await updateAdminSubscriptionPlan(
        id,
        Number(values.get('price')),
        String(values.get('currency')) as 'USD' | 'CDF',
        String(values.get('billing_period')) as 'month' | 'year',
      );
      setActionError(null);
      refresh();
    } catch (error: unknown) {
      setActionError(messageOf(error));
    } finally {
      setActingId(null);
    }
  };
  const togglePlan = async (id: string, isActive: boolean) => {
    setActingId(id);
    try {
      await setAdminSubscriptionPlanActive(id, !isActive);
      setActionError(null);
      refresh();
    } catch (error: unknown) {
      setActionError(messageOf(error));
    } finally {
      setActingId(null);
    }
  };
  return <div><PageHeader title="Abonnements" subtitle="Configurez les tarifs individuels et entreprise. L’offre entreprise doit avoir un tarif avant activation." /><RemoteStatus loading={loading} error={error} />{actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}<Table headers={['Public', 'Formule et fonctionnalités', 'Tarif / période', 'Statut']} rows={(data ?? []).map((plan) => [plan.audience === 'COMPANY' ? 'Entreprise' : 'Individuel', <div key={plan.id}><strong>{plan.name}</strong><p className="mt-1 text-xs text-ink-500">{(plan.features ?? []).join(', ')}</p></div>, <form key={plan.id} onSubmit={(event) => void savePlan(event, plan.id)} className="flex min-w-64 items-center gap-2"><input name="price" type="number" min="0" step="0.01" required defaultValue={plan.price} className="input w-28" aria-label={`Tarif de ${plan.name}`} /><select name="currency" defaultValue={plan.currency} className="input w-24" aria-label={`Devise de ${plan.name}`}><option value="USD">USD</option><option value="CDF">CDF</option></select><select name="billing_period" defaultValue={plan.billing_period} className="input w-28" aria-label={`Période de ${plan.name}`}><option value="month">Mois</option><option value="year">Année</option></select><button disabled={actingId === plan.id} className="btn-outline px-3 py-2">{actingId === plan.id ? '…' : 'Enregistrer'}</button></form>, <div key={plan.id} className="flex items-center gap-2"><span>{plan.is_active ? 'Active' : 'Inactive'}</span><button key={plan.id} disabled={actingId === plan.id || (!plan.is_active && plan.audience === 'COMPANY' && Number(plan.price) <= 0)} title={!plan.is_active && plan.audience === 'COMPANY' && Number(plan.price) <= 0 ? 'Définissez un tarif supérieur à zéro avant activation.' : undefined} onClick={() => void togglePlan(plan.id, plan.is_active)} className="btn-outline px-3 py-1.5">{actingId === plan.id ? 'Enregistrement…' : plan.is_active ? 'Désactiver' : 'Activer'}</button></div>])} /></div>;
}

export function AdminPayments() {
  const load = useCallback(() => loadPayments(), []);
  const { data, loading, error, refresh } = useRemoteData(load);
  const [actionError, setActionError] = useState<string | null>(null);
  const decide = async (id: string, status: 'VALIDATED' | 'REJECTED') => {
    try {
      await reviewPayment(id, status);
      setActionError(null);
      refresh();
    } catch (error: unknown) {
      setActionError(messageOf(error));
    }
  };
  return <div><PageHeader title="Paiements" subtitle="Vérifiez les références déclarées avant d’activer les abonnements." /><RemoteStatus loading={loading} error={error} />{actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}<Table headers={['Référence', 'Utilisateur', 'Formule', 'Montant', 'Méthode', 'Référence utilisateur', 'Date', 'Statut', 'Actions']} rows={(data ?? []).map((payment) => [payment.reference, payment.user, payment.plan, formatPrice(payment.amount, payment.currency), payment.method, payment.details || '—', payment.date, <StatusBadge key={payment.id} status={payment.status} />, payment.status === 'PENDING' ? <div key={payment.id} className="flex gap-2"><button onClick={() => void decide(payment.id, 'VALIDATED')} className="btn-accent px-3 py-1.5">Valider</button><button onClick={() => void decide(payment.id, 'REJECTED')} className="btn-outline px-3 py-1.5">Refuser</button></div> : '—'])} /></div>;
}

export function AdminSponsored() {
  const load = useCallback(async () => {
    const [listings, providers] = await Promise.all([loadAdminSponsored(), loadAdminProviders()]);
    return { listings, providers };
  }, []);
  const { data, loading, error, refresh } = useRemoteData(load);
  const [actionError, setActionError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [bannerUrl, setBannerUrl] = useState('');
  const [bannerUploading, setBannerUploading] = useState(false);
  const toggle = async (id: string, active: boolean) => {
    try {
      await setSponsoredListingActive(id, !active);
      setActionError(null);
      refresh();
    } catch (error: unknown) {
      setActionError(messageOf(error));
    }
  };
  const uploadBanner = async (file: File | undefined) => {
    if (!file) return;
    setBannerUploading(true);
    setActionError(null);
    try {
      const url = await uploadCompressedImage('mosala-sponsored-banners', 'ads', file, 1800);
      setBannerUrl(url);
    } catch (uploadError: unknown) {
      setActionError(messageOf(uploadError));
    } finally {
      setBannerUploading(false);
    }
  };
  const createListing = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    try {
      await createAdminSponsoredListing({
        professional_profile_id: String(values.get('provider_id')),
        advertiser_name: String(values.get('advertiser_name') ?? ''),
        title: String(values.get('title') ?? ''),
        image_url: bannerUrl,
        destination_url: String(values.get('destination_url') ?? ''),
        starts_at: new Date(`${String(values.get('starts_at'))}T00:00:00Z`).toISOString(),
        ends_at: new Date(`${String(values.get('ends_at'))}T23:59:59Z`).toISOString(),
      });
      setActionError(null);
      setSaved(true);
      form.reset();
      setBannerUrl('');
      refresh();
    } catch (createError: unknown) {
      setSaved(false);
      setActionError(messageOf(createError));
    }
  };
  return <div><PageHeader title="Annonces sponsorisées" subtitle="Gérez les bannières publicitaires affichées sur la page d'accueil." /><RemoteStatus loading={loading} error={error} />{actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}<form onSubmit={(event) => void createListing(event)} className="card mb-6 grid gap-3 p-5 lg:grid-cols-3"><div><label className="label" htmlFor="ad-provider">Prestataire</label><select id="ad-provider" name="provider_id" required className="input"><option value="">Choisir…</option>{(data?.providers ?? []).map((provider) => <option key={provider.id} value={provider.id}>{provider.display_name}</option>)}</select></div><AdminField label="Annonceur" name="advertiser_name" /><AdminField label="Titre de l’annonce" name="title" required /><div><label className="label" htmlFor="sponsored-banner">Bannière publicitaire</label>{bannerUrl && <img src={bannerUrl} alt="Aperçu de la bannière" className="mb-2 h-28 w-full rounded-xl object-cover" />}<label className="btn-outline w-full cursor-pointer justify-center"><Upload className="h-4 w-4" />{bannerUploading ? 'Compression…' : 'Uploader la bannière'}<input id="sponsored-banner" type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={bannerUploading} onChange={(event) => void uploadBanner(event.target.files?.[0])} /></label><p className="mt-1 text-xs text-ink-400">JPEG, PNG ou WebP · compression automatique sous 240 Ko</p></div><AdminField label="Lien (URL)" name="destination_url" /><div className="grid grid-cols-2 gap-3"><AdminField label="Début" name="starts_at" type="date" required /><AdminField label="Fin" name="ends_at" type="date" required /></div><div className="lg:col-span-3 flex items-center gap-3"><button disabled={!bannerUrl || bannerUploading} className="btn-primary"><Plus className="h-4 w-4" />Ajouter l’annonce</button>{saved && <span className="text-sm text-accent-700" role="status">Annonce enregistrée.</span>}</div></form><Table headers={['Annonce', 'Prestataire', 'Plan', 'Position', 'Début', 'Fin', 'Statut', 'Action']} rows={(data?.listings ?? []).map((listing) => [listing.title ?? 'Annonce sponsorisée', listing.provider, listing.plan, listing.placement, listing.starts_at.slice(0, 10), listing.ends_at.slice(0, 10), listing.is_active ? 'Actif' : 'Inactif', <button key={listing.id} onClick={() => void toggle(listing.id, listing.is_active)} className="btn-outline px-3 py-1.5">{listing.is_active ? 'Désactiver' : 'Activer'}</button>])} /></div>;
}

export function AdminSettings() {
  const load = useCallback(() => loadAdminSettings(), []);
  const { data, loading, error, refresh } = useRemoteData(load);
  const [settings, setSettings] = useState({ platform_name: 'MOSALA', support_email: '', pilot_city: '', registrations_open: 'true' });
  const [actionError, setActionError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!data) return;
    setSettings((current) => {
      const next = { ...current };
      for (const setting of data) {
        if (setting.key in next) next[setting.key as keyof typeof next] = String(setting.value ?? '');
      }
      return next;
    });
  }, [data]);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await Promise.all(Object.entries(settings).map(([key, value]) => saveAdminSetting(key, value)));
      setActionError(null);
      setSaved(true);
      refresh();
    } catch (error: unknown) {
      setSaved(false);
      setActionError(messageOf(error));
    }
  };
  const change = (key: keyof typeof settings, value: string) => setSettings((current) => ({ ...current, [key]: value }));
  return <div><PageHeader title="Paramètres généraux" subtitle="Valeurs de configuration stockées dans Supabase." /><RemoteStatus loading={loading} error={error} /><form onSubmit={(event) => void submit(event)} className="card max-w-2xl p-6"><AdminField label="Nom de la plateforme" name="platform_name" value={settings.platform_name} onChange={(value) => change('platform_name', value)} /><div className="mt-4"><AdminField label="Email de support" name="support_email" type="email" value={settings.support_email} onChange={(value) => change('support_email', value)} /></div><div className="mt-4"><AdminField label="Ville pilote" name="pilot_city" value={settings.pilot_city} onChange={(value) => change('pilot_city', value)} /></div><label className="mt-4 flex items-center justify-between rounded-xl border border-ink-100 p-4"><span><span className="block font-medium text-ink-700">Inscriptions ouvertes</span><span className="text-sm text-ink-500">Valeur enregistrée dans les paramètres de la plateforme.</span></span><input type="checkbox" checked={settings.registrations_open === 'true'} onChange={(event) => change('registrations_open', String(event.target.checked))} className="h-4 w-4 rounded text-primary-500" /></label>{actionError && <p className="mt-4 text-sm text-error" role="alert">{actionError}</p>}{saved && <p className="mt-4 text-sm text-accent-700" role="status">Paramètres enregistrés.</p>}<button disabled={loading} className="btn-primary mt-6"><Settings className="h-4 w-4" />Enregistrer</button></form></div>;
}

export function AdminAudit() {
  const load = useCallback(() => loadAdminAuditLogs(), []);
  const { data, loading, error } = useRemoteData(load);
  return <AdminTablePage title="Journaux d’audit" subtitle="Historique administratif chargé depuis Supabase." loading={loading} error={error} headers={['Acteur', 'Action', 'Cible', 'Horodatage', 'IP']} rows={(data ?? []).map((entry) => [entry.actor, entry.action, entry.target, entry.created_at.slice(0, 19).replace('T', ' '), entry.ip])} />;
}

function AdminTablePage({ title, subtitle, headers, rows, loading, error }: { title: string; subtitle: string; headers: string[]; rows: ReactNode[][]; loading: boolean; error: string | null }) {
  return <div><PageHeader title={title} subtitle={subtitle} /><RemoteStatus loading={loading} error={error} /><Table headers={headers} rows={rows} />{!loading && !error && rows.length === 0 && <p className="mt-4 text-sm text-ink-500">Aucune donnée à afficher.</p>}</div>;
}

function AdminDisputesPanel({ userId }: { userId: string }) {
  const load = useCallback(() => loadAdminDisputesForUser(userId), [userId]);
  const { data: disputes, loading, error, refresh } = useRemoteData(load);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);
  const resolve = async (event: FormEvent<HTMLFormElement>, disputeId: string) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setActingId(disputeId);
    try {
      await resolveAdminDispute(disputeId, String(values.get('resolution') ?? ''));
      setActionError(null);
      refresh();
    } catch (resolveError: unknown) {
      setActionError(messageOf(resolveError));
    } finally {
      setActingId(null);
    }
  };
  return <section className="mt-6">
    <h2 className="mb-3 font-display text-xl font-bold text-ink-700">Litiges associés</h2>
    <RemoteStatus loading={loading} error={error} />
    {actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}
    <div className="space-y-4">
      {(disputes ?? []).map((dispute) => (
        <article key={dispute.id} className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-ink-700">{dispute.jobReference} · {dispute.requestTitle}</p>
              <p className="mt-1 text-xs text-ink-500">Ouvert le {dispute.created_at.slice(0, 10)} · Prestation : {dispute.jobStatus}</p>
            </div>
            <StatusBadge status={dispute.status} />
          </div>
          <p className="mt-3 whitespace-pre-wrap text-sm text-ink-600">{dispute.reason}</p>
          {dispute.resolution && <p className="mt-3 rounded-lg bg-accent-50 p-3 text-sm text-accent-800"><strong>Décision :</strong> {dispute.resolution}</p>}
          {dispute.status !== 'RESOLVED' && dispute.status !== 'DISMISSED' && (
            <form onSubmit={(event) => void resolve(event, dispute.id)} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1"><label className="label" htmlFor={`resolution-${dispute.id}`}>Décision administrative</label><textarea id={`resolution-${dispute.id}`} name="resolution" required minLength={5} rows={2} className="input" placeholder="Indiquez la décision et les suites données au litige." /></div>
              <button disabled={actingId === dispute.id} className="btn-primary shrink-0">{actingId === dispute.id ? 'Enregistrement…' : 'Résoudre le litige'}</button>
            </form>
          )}
        </article>
      ))}
    </div>
    {!loading && !error && !disputes?.length && <p className="card p-5 text-sm text-ink-500">Aucun litige associé à ce compte.</p>}
  </section>;
}

function DetailValue({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-xs font-medium uppercase tracking-wide text-ink-400">{label}</dt><dd className="mt-1 font-medium text-ink-700">{value}</dd></div>;
}

function QueueItem({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: number }) {
  return <div className="flex items-center gap-3 rounded-xl border border-ink-100 p-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary-600"><Icon className="h-4 w-4" /></div><p className="flex-1 text-sm font-medium text-ink-700">{label}</p><span className="badge-warning">{value}</span></div>;
}

function AdminField({ label, name, value, onChange, type = 'text', required = false }: { label: string; name: string; value?: string; onChange?: (value: string) => void; type?: string; required?: boolean }) {
  return <div><label className="label" htmlFor={name}>{label}</label><input id={name} name={name} type={type} required={required} value={onChange ? value : undefined} defaultValue={onChange ? undefined : value} onChange={onChange ? (event) => onChange(event.target.value) : undefined} className="input" /></div>;
}
