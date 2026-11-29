import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import {
  Users, Wrench, BadgeCheck, FileText, Flag, CreditCard, DollarSign,
  Settings, Search, Plus, Check, X,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/ClientLayout';
import { StatCard, Table, Tabs } from '@/components/shared';
import { StatusBadge, VerificationBadge } from '@/components/shared/Badges';
import {
  createAdminCategory, createAdminCity, createAdminNeighborhood, loadAdminAuditLogs,
  loadAdminCategorySuggestions, loadAdminDistributionStats, loadAdminJobs, loadAdminLocations, loadAdminNotifications, loadContactMessages,
  loadAdminProviders, loadAdminQuotes, loadAdminReports, loadAdminRequests, loadAdminReviews,
  loadAdminSettings, loadAdminSubscriptionPlans, loadAdminUsers, loadAdminVerifications,
  loadPayments, loadPublicCatalog, loadAdminSponsored, reviewPayment, reviewVerification,
  reviewCategorySuggestion, saveAdminSetting, setAdminSubscriptionPlanActive, setProviderPublished,
  setProviderVerification, setSponsoredListingActive, updateContactMessageStatus, updateReport,
} from '@/lib/platformData';
import { formatPrice } from '@/lib/utils';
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
  return <div><PageHeader title="Tableau de bord" subtitle="Vue générale de la plateforme MOSALA." /><RemoteStatus loading={loading} error={error} />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Utilisateurs" value={data?.users.length ?? 0} icon={Users} /><StatCard label="Prestataires" value={data?.providers.length ?? 0} icon={Wrench} color="accent" /><StatCard label="Demandes ce mois" value={requestsThisMonth} icon={FileText} color="warning" /><StatCard label="Paiements à valider" value={pendingPayments} icon={DollarSign} color="error" /></div>
    <div className="mt-6 grid gap-6 xl:grid-cols-3"><div className="xl:col-span-2 card p-5"><h2 className="font-semibold text-ink-700">Activité récente</h2><div className="mt-4"><Table headers={['Acteur', 'Action', 'Cible', 'Date']} rows={(data?.audit ?? []).slice(0, 6).map((entry) => [entry.actor, entry.action, entry.target, entry.created_at.slice(0, 16).replace('T', ' ')])} /></div>{!loading && !error && !data?.audit.length && <p className="mt-4 text-sm text-ink-500">Aucune activité enregistrée.</p>}</div><div className="card p-5"><h2 className="font-semibold text-ink-700">À traiter</h2><div className="mt-4 space-y-3"><QueueItem icon={BadgeCheck} label="Vérifications" value={data?.verifications.filter((item) => item.status === 'PENDING').length ?? 0} /><QueueItem icon={Flag} label="Signalements ouverts" value={data?.reports.filter((item) => ['OPEN', 'IN_REVIEW'].includes(item.status)).length ?? 0} /><QueueItem icon={CreditCard} label="Paiements" value={pendingPayments} /><QueueItem icon={FileText} label="Demandes contestées" value={data?.requests.filter((item) => item.status === 'DISPUTED').length ?? 0} /></div></div></div>
  </div>;
}

export function AdminUsers() {
  const [query, setQuery] = useState('');
  const load = useCallback(() => loadAdminUsers(), []);
  const { data: users, loading, error } = useRemoteData(load);
  const filtered = (users ?? []).filter((user) => `${user.name} ${user.email}`.toLowerCase().includes(query.toLowerCase()));
  return <div><PageHeader title="Utilisateurs" subtitle="Comptes utilisateurs chargés depuis MOSALA." /><RemoteStatus loading={loading} error={error} /><div className="relative mb-4 max-w-md"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} className="input pl-9" placeholder="Rechercher un utilisateur" /></div><Table headers={['Nom', 'Email', 'Rôle', 'Statut', 'Inscription']} rows={filtered.map((user) => [user.name, user.email, user.role, <span key={user.id} className={user.status === 'active' ? 'badge-success' : 'badge-error'}>{user.status === 'active' ? 'Actif' : 'Suspendu'}</span>, user.joinedAt])} />{!loading && !error && !filtered.length && <p className="mt-4 text-sm text-ink-500">Aucun utilisateur trouvé.</p>}</div>;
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
  return <div><PageHeader title="Prestataires" subtitle="Vérifiez les profils puis publiez-les dans le catalogue public." /><RemoteStatus loading={loading} error={error} />{actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}<Table headers={['Prestataire', 'Métier', 'Ville', 'Vérification', 'Publication', 'Plan', 'Actions']} rows={(providers ?? []).map((provider) => [provider.display_name, provider.profession, provider.cityName, <VerificationBadge key={provider.id} status={provider.verification_status} />, provider.published ? 'Publié' : 'Non publié', provider.plan_tier, <div key={provider.id} className="flex min-w-56 flex-wrap gap-2"><button disabled={actingId === provider.id || provider.verification_status === 'VERIFIED'} onClick={() => void updateVerification(provider.id, 'VERIFIED')} className="btn-accent px-3 py-1.5">{actingId === provider.id ? 'Traitement…' : provider.verification_status === 'VERIFIED' ? 'Vérifié' : 'Vérifier'}</button>{provider.verification_status !== 'REJECTED' && <button disabled={actingId === provider.id} onClick={() => void updateVerification(provider.id, 'REJECTED')} className="btn-outline px-3 py-1.5">{provider.verification_status === 'VERIFIED' ? 'Révoquer' : 'Refuser'}</button>}<button disabled={actingId === provider.id || provider.verification_status !== 'VERIFIED'} title={provider.verification_status !== 'VERIFIED' ? 'Le profil doit être vérifié avant publication.' : undefined} onClick={() => void togglePublished(provider.id, provider.published)} className="btn-outline px-3 py-1.5">{provider.published ? 'Dépublier' : 'Publier'}</button></div>])} />{!loading && !error && !providers?.length && <p className="mt-4 text-sm text-ink-500">Aucun profil professionnel enregistré.</p>}</div>;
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
  return <div><PageHeader title="Localités" subtitle="Villes, provinces et quartiers de la base MOSALA." /><RemoteStatus loading={loading} error={error} />{actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}<div className="grid gap-5 lg:grid-cols-2"><form onSubmit={(event) => void submitCity(event)} className="card p-5"><h2 className="font-semibold text-ink-700">Ajouter une ville</h2><label className="label mt-4" htmlFor="location-province">Province</label><select required name="province_id" id="location-province" className="input"><option value="">Choisir une province</option>{(data?.provinces ?? []).map((province) => <option key={province.id} value={province.id}>{province.name} • {province.countryName}</option>)}</select><AdminField label="Nom de la ville" name="city_name" required /><button className="btn-primary mt-4"><Plus className="h-4 w-4" />Ajouter la ville</button>{citySaved && <p className="mt-3 text-sm text-accent-700">Ville enregistrée.</p>}<div className="mt-5"><Table headers={['Ville', 'Province']} rows={(data?.cities ?? []).map((city) => [city.name, city.provinceName])} /></div></form><form onSubmit={(event) => void submitNeighborhood(event)} className="card p-5"><h2 className="font-semibold text-ink-700">Ajouter un quartier</h2><label className="label mt-4" htmlFor="location-city">Ville</label><select required name="city_id" id="location-city" className="input"><option value="">Choisir une ville</option>{(data?.cities ?? []).map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}</select><AdminField label="Nom du quartier" name="neighborhood_name" required /><button className="btn-primary mt-4"><Plus className="h-4 w-4" />Ajouter le quartier</button>{neighborhoodSaved && <p className="mt-3 text-sm text-accent-700">Quartier enregistré.</p>}<div className="mt-5"><Table headers={['Quartier', 'Ville']} rows={(data?.neighborhoods ?? []).map((neighborhood) => [neighborhood.name, neighborhood.cityName])} /></div></form></div></div>;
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
  return <div><PageHeader title="Abonnements" subtitle="Gérez les formules commerciales disponibles dans MOSALA." /><RemoteStatus loading={loading} error={error} />{actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}<Table headers={['Formule', 'Prix', 'Période', 'Fonctionnalités', 'Statut', 'Action']} rows={(data ?? []).map((plan) => [plan.name, plan.price === 0 ? 'Gratuit' : formatPrice(Number(plan.price), plan.currency), plan.billing_period, (plan.features ?? []).join(', '), plan.is_active ? 'Active' : 'Inactive', <button key={plan.id} disabled={actingId === plan.id} onClick={() => void togglePlan(plan.id, plan.is_active)} className="btn-outline px-3 py-1.5">{actingId === plan.id ? 'Enregistrement…' : plan.is_active ? 'Désactiver' : 'Activer'}</button>])} /></div>;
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
  const load = useCallback(() => loadAdminSponsored(), []);
  const { data, loading, error, refresh } = useRemoteData(load);
  const [actionError, setActionError] = useState<string | null>(null);
  const toggle = async (id: string, active: boolean) => {
    try {
      await setSponsoredListingActive(id, !active);
      setActionError(null);
      refresh();
    } catch (error: unknown) {
      setActionError(messageOf(error));
    }
  };
  return <div><PageHeader title="Annonces sponsorisées" subtitle="Visibilité commerciale configurée dans MOSALA." /><RemoteStatus loading={loading} error={error} />{actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}<Table headers={['Prestataire', 'Plan', 'Position', 'Début', 'Fin', 'Statut', 'Action']} rows={(data ?? []).map((listing) => [listing.provider, listing.plan, listing.placement, listing.starts_at.slice(0, 10), listing.ends_at.slice(0, 10), listing.is_active ? 'Actif' : 'Inactif', <button key={listing.id} onClick={() => void toggle(listing.id, listing.is_active)} className="btn-outline px-3 py-1.5">{listing.is_active ? 'Désactiver' : 'Activer'}</button>])} /></div>;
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

function QueueItem({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: number }) {
  return <div className="flex items-center gap-3 rounded-xl border border-ink-100 p-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary-600"><Icon className="h-4 w-4" /></div><p className="flex-1 text-sm font-medium text-ink-700">{label}</p><span className="badge-warning">{value}</span></div>;
}

function AdminField({ label, name, value, onChange, type = 'text', required = false }: { label: string; name: string; value?: string; onChange?: (value: string) => void; type?: string; required?: boolean }) {
  return <div><label className="label" htmlFor={name}>{label}</label><input id={name} name={name} type={type} required={required} value={onChange ? value : undefined} defaultValue={onChange ? undefined : value} onChange={onChange ? (event) => onChange(event.target.value) : undefined} className="input" /></div>;
}
