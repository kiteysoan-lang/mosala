import { useCallback, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  FileText, FileCheck, Heart, Star, CheckCircle2, Clock,
  ArrowRight, MapPin, Send,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/ClientLayout';
import { StatCard, Table, Tabs } from '@/components/shared';
import { StatusBadge } from '@/components/shared/Badges';
import { useAuth } from '@/lib/auth';
import { usePublicCatalog } from '@/lib/usePublicCatalog';
import { RemoteStatus, useRemoteData } from '@/lib/useRemoteData';
import {
  loadClientRequests, loadClientQuotes, loadUserJobs, loadFavorites,
  toggleFavorite, loadClientConversations, sendMessage, loadUserProfile,
  saveUserProfile, loadNotificationPreferences, saveNotificationPreferences,
  loadUserNotifications, markNotificationRead, loadReviewsByAuthor, respondToQuote,
  createReviewForJob, loadCompletedJobsNeedingReview, startConversation,
} from '@/lib/platformData';
import { formatPrice } from '@/lib/utils';

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : 'Une erreur inattendue est survenue.';
}

export function ClientDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: catalog } = usePublicCatalog();
  const load = useCallback(async () => {
    if (!user) return { requests: [], quotes: [], jobs: [], reviews: [] };
    const [requests, quotes, jobs, reviews] = await Promise.all([
      loadClientRequests(user.id), loadClientQuotes(user.id), loadUserJobs(user.id), loadReviewsByAuthor(user.id),
    ]);
    return { requests, quotes, jobs, reviews };
  }, [user]);
  const { data, loading, error } = useRemoteData(load);
  const requests = data?.requests ?? [];
  const jobs = data?.jobs ?? [];
  return (
    <div>
      <PageHeader title={`Bonjour, ${user?.user_metadata.first_name || user?.email || 'bienvenue'}`} subtitle="Voici l'activité de votre espace client." action={
        <button onClick={() => navigate('/demande/nouvelle')} className="btn-primary"><FileText className="h-4 w-4" /> Nouvelle demande</button>
      } />
      <RemoteStatus loading={loading} error={error} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Demandes actives" value={String(requests.filter((item) => !['COMPLETED', 'CANCELLED', 'EXPIRED'].includes(item.status)).length)} icon={FileText} color="primary" />
        <StatCard label="Devis reçus" value={String(data?.quotes.length ?? 0)} icon={FileCheck} color="accent" />
        <StatCard label="Prestations en cours" value={String(jobs.filter((job) => ['PENDING', 'IN_PROGRESS', 'COMPLETION_PENDING'].includes(job.status)).length)} icon={Clock} color="warning" />
        <StatCard label="Avis publiés" value={String(data?.reviews.length ?? 0)} icon={Star} color="accent" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 card p-5">
          <div className="flex items-center justify-between"><h2 className="font-semibold text-ink-700">Demandes récentes</h2><Link to="/client/demandes" className="text-sm text-primary-600">Voir tout</Link></div>
          <div className="mt-4 space-y-3">
            {requests.slice(0, 4).map((request) => (
              <Link key={request.id} to={`/client/demandes/${request.id}`} className="flex items-center gap-3 rounded-xl border border-ink-100 p-3 hover:bg-ink-50">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600"><FileText className="h-5 w-5" /></div>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-ink-700">{request.title}</p><p className="mt-0.5 text-xs text-ink-500">{request.reference} • {request.responsesCount} réponses</p></div>
                <StatusBadge status={request.status} />
              </Link>
            ))}
            {!loading && !error && requests.length === 0 && <p className="text-sm text-ink-500">Vous n’avez pas encore envoyé de demande.</p>}
          </div>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold text-ink-700">Prestataires recommandés</h2>
          <div className="mt-4 space-y-3">
            {(catalog?.professionals ?? []).slice(0, 3).map((professional) => (
              <Link key={professional.id} to={`/professionnels/${professional.slug}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-ink-50">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-600">{professional.displayName[0]}</div>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink-700">{professional.displayName}</p><p className="text-xs text-ink-500">{professional.profession} • {professional.rating}/5</p></div>
                <ArrowRight className="h-4 w-4 text-ink-300" />
              </Link>
            ))}
            {catalog?.professionals.length === 0 && <p className="text-sm text-ink-500">Aucun prestataire publié pour le moment.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ClientRequests() {
  const [active, setActive] = useState('all');
  const navigate = useNavigate();
  const { user } = useAuth();
  const load = useCallback(() => user ? loadClientRequests(user.id) : Promise.resolve([]), [user]);
  const { data: requests, loading, error } = useRemoteData(load);
  const allRequests = requests ?? [];
  const filtered = active === 'all' ? allRequests : allRequests.filter((request) => request.status === active);
  return (
    <div>
      <PageHeader title="Mes demandes" subtitle="Suivez toutes vos demandes de prestation." action={
        <button onClick={() => navigate('/demande/nouvelle')} className="btn-primary"><FileText className="h-4 w-4" /> Nouvelle demande</button>
      } />
      <RemoteStatus loading={loading} error={error} />
      <Tabs tabs={[{ id: 'all', label: 'Toutes', count: allRequests.length }, { id: 'SENT', label: 'Envoyées' }, { id: 'IN_PROGRESS', label: 'En cours' }, { id: 'COMPLETED', label: 'Terminées' }]} active={active} onChange={setActive} />
      <div className="mt-5 grid gap-4">
        {filtered.map((request) => (
          <Link key={request.id} to={`/client/demandes/${request.id}`} className="card p-5 transition-shadow hover:shadow-card-hover">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs text-ink-500">{request.reference}</p><h3 className="mt-1 font-semibold text-ink-700">{request.title}</h3></div><StatusBadge status={request.status} /></div>
            <p className="mt-3 line-clamp-2 text-sm text-ink-500">{request.description}</p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-ink-500"><span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {request.cityName}</span><span>{request.responsesCount} réponses</span><span>{request.createdAt}</span></div>
          </Link>
        ))}
        {!loading && !error && filtered.length === 0 && <p className="text-sm text-ink-500">Aucune demande dans cette catégorie.</p>}
      </div>
    </div>
  );
}

export function ClientRequestDetail() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const load = useCallback(async () => {
    if (!user) return null;
    const requests = await loadClientRequests(user.id);
    return requests.find((request) => request.id === id) ?? null;
  }, [user, id]);
  const { data: request, loading, error } = useRemoteData(load);
  if (!request) return <div><RemoteStatus loading={loading} error={error} />{!loading && !error && <p className="text-sm text-ink-500">Demande introuvable.</p>}</div>;
  return (
    <div>
      <PageHeader title={request.title} subtitle={`${request.reference} • Créée le ${request.createdAt}`} action={<Link to="/client/demandes" className="btn-outline">Toutes les demandes</Link>} />
      <RemoteStatus loading={loading} error={error} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-5">
          <div className="card p-5"><h2 className="font-semibold text-ink-700">Description</h2><p className="mt-3 text-sm leading-relaxed text-ink-600">{request.description}</p></div>
          <div className="card p-5"><div className="flex items-center justify-between"><h2 className="font-semibold text-ink-700">Réponses des prestataires</h2><span className="badge-primary">{request.responsesCount} réponses</span></div><p className="mt-4 text-sm text-ink-500">Les devis reçus apparaîtront dans votre espace.</p></div>
        </div>
        <div className="card h-fit p-5"><h2 className="font-semibold text-ink-700">Informations</h2><div className="mt-4 space-y-3 text-sm"><Detail label="Statut" value={<StatusBadge status={request.status} />} /><Detail label="Ville" value={request.cityName} /><Detail label="Quartier" value={request.neighborhoodName ?? 'Tous'} /><Detail label="Prestataires" value={`${request.recipientsCount} destinataires`} /><Detail label="Budget" value={request.budget ? `${request.budget.min ?? 0} — ${request.budget.max ?? 0} ${request.budget.currency}` : 'Non renseigné'} /></div></div>
      </div>
    </div>
  );
}

export function ClientQuotes() {
  const { user } = useAuth();
  const load = useCallback(() => user ? loadClientQuotes(user.id) : Promise.resolve([]), [user]);
  const { data: quotes, loading, error } = useRemoteData(load);
  return (
    <div><PageHeader title="Mes devis" subtitle="Comparez les propositions reçues." /><RemoteStatus loading={loading} error={error} />
      <div className="grid gap-4">
        {(quotes ?? []).map((quote) => (
          <Link key={quote.id} to={`/client/devis/${quote.id}`} className="card p-5 hover:shadow-card-hover">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs text-ink-500">{quote.reference}</p><h3 className="mt-1 font-semibold text-ink-700">{quote.requestTitle}</h3><p className="mt-1 text-sm text-ink-500">Prestataire : {quote.providerName}</p></div><div className="text-right"><p className="font-display text-xl font-bold text-primary-600">{formatPrice(quote.total, quote.currency)}</p><StatusBadge status={quote.status} /></div></div>
          </Link>
        ))}
        {!loading && !error && quotes?.length === 0 && <p className="text-sm text-ink-500">Vous n’avez pas encore reçu de devis.</p>}
      </div>
    </div>
  );
}

export function ClientQuoteDetail() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [actionError, setActionError] = useState<string | null>(null);
  const [acting, setActing] = useState(false);
  const [startingConversation, setStartingConversation] = useState(false);
  const load = useCallback(async () => {
    if (!user) return [];
    return loadClientQuotes(user.id);
  }, [user]);
  const { data: quotes, loading, error, refresh } = useRemoteData(load);
  const quote = quotes?.find((item) => item.id === id);
  const respond = async (status: 'ACCEPTED' | 'REJECTED') => {
    if (!quote) return;
    setActing(true);
    setActionError(null);
    try {
      await respondToQuote(quote.id, status);
      refresh();
    } catch (submitError: unknown) {
      setActionError(messageOf(submitError));
    } finally {
      setActing(false);
    }
  };
  const messageProvider = async () => {
    if (!quote) return;
    setStartingConversation(true);
    setActionError(null);
    try {
      await startConversation(quote.requestId, quote.id);
      navigate('/client/messages');
    } catch (error: unknown) {
      setActionError(messageOf(error));
    } finally {
      setStartingConversation(false);
    }
  };
  if (!quote) return <div><RemoteStatus loading={loading} error={error} />{!loading && !error && <p className="text-sm text-ink-500">Devis introuvable.</p>}</div>;
  return (
    <div><PageHeader title={`Devis ${quote.reference}`} subtitle={`Pour : ${quote.requestTitle}`} /><RemoteStatus loading={loading} error={error} />
      <div className="grid gap-6 lg:grid-cols-3"><div className="lg:col-span-2 card p-5"><h2 className="font-semibold text-ink-700">Détail du devis</h2><Table headers={['Poste', 'Montant']} rows={[[ 'Main-d’œuvre', formatPrice(quote.labor, quote.currency) ], [ 'Matériaux', formatPrice(quote.materials, quote.currency) ], [ 'Frais supplémentaires', formatPrice(quote.extraFees ?? 0, quote.currency) ], [ 'Total', formatPrice(quote.total, quote.currency) ]]} />{quote.conditions && <p className="mt-4 text-sm text-ink-600">{quote.conditions}</p>}</div>
        <div className="card h-fit p-5"><StatusBadge status={quote.status} /><p className="mt-4 text-sm text-ink-500">Expire le {quote.expiresAt || '—'}</p>{actionError && <p className="mt-4 text-sm text-error" role="alert">{actionError}</p>}{quote.status === 'SENT' && <div className="mt-5 grid gap-2"><div className="grid grid-cols-2 gap-2"><button disabled={acting} onClick={() => void respond('ACCEPTED')} className="btn-accent"><CheckCircle2 className="h-4 w-4" />Accepter</button><button disabled={acting} onClick={() => void respond('REJECTED')} className="btn-outline">Refuser</button></div><button disabled={startingConversation} onClick={() => void messageProvider()} className="btn-ghost w-full">{startingConversation ? 'Ouverture…' : 'Contacter le prestataire'}</button></div>}{quote.status === 'ACCEPTED' && <button disabled={startingConversation} onClick={() => void messageProvider()} className="btn-primary mt-5 w-full">{startingConversation ? 'Ouverture…' : 'Contacter le prestataire'}</button>}</div>
      </div>
    </div>
  );
}

export function ClientFavorites() {
  const { user } = useAuth();
  const load = useCallback(() => user ? loadFavorites(user.id) : Promise.resolve([]), [user]);
  const { data: favorites, loading, error, refresh } = useRemoteData(load);
  const [actionError, setActionError] = useState<string | null>(null);
  const remove = async (id: string) => {
    if (!user) return;
    try {
      await toggleFavorite(user.id, id, true);
      refresh();
    } catch (error: unknown) {
      setActionError(messageOf(error));
    }
  };
  return <div><PageHeader title="Mes favoris" subtitle="Vos prestataires enregistrés." /><RemoteStatus loading={loading} error={error} />{actionError && <p className="text-sm text-error" role="alert">{actionError}</p>}<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{(favorites ?? []).map((professional) => <div key={professional.id} className="card p-5"><div className="flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-600">{professional.displayName[0]}</div><div><p className="font-semibold text-ink-700">{professional.displayName}</p><p className="text-xs text-ink-500">{professional.profession}</p></div><button onClick={() => void remove(professional.id)} aria-label="Retirer des favoris" className="ml-auto"><Heart className="h-5 w-5 fill-error text-error" /></button></div><Link to={`/professionnels/${professional.slug}`} className="btn-outline mt-4 w-full">Voir le profil</Link></div>)}</div>{!loading && !error && favorites?.length === 0 && <p className="mt-4 text-sm text-ink-500">Aucun professionnel enregistré dans vos favoris.</p>}</div>;
}

export function ClientMessages() {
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
    setActionError(null);
    try {
      await sendMessage(conversation.id, user.id, draft);
      setDraft('');
      refresh();
    } catch (error: unknown) {
      setActionError(messageOf(error));
    }
  };
  return <div><PageHeader title="Messagerie" subtitle="Échangez avec les professionnels." /><RemoteStatus loading={loading} error={error} />{actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}<div className="card grid min-h-[520px] overflow-hidden md:grid-cols-[280px_1fr]"><aside className="border-r border-ink-100 p-3">{conversations.map((item) => <button key={item.id} onClick={() => setActive(item.id)} className={`flex w-full items-center gap-3 rounded-xl p-3 text-left ${conversation?.id === item.id ? 'bg-primary-50' : 'hover:bg-ink-50'}`}><div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-600">{item.participantName[0]}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-ink-700">{item.participantName}</p><p className="truncate text-xs text-ink-500">{item.lastMessage}</p></div></button>)}</aside>{conversation ? <div className="flex min-h-[480px] flex-col"><div className="border-b border-ink-100 p-4 font-semibold text-ink-700">{conversation.participantName}</div><div className="flex-1 space-y-3 overflow-y-auto p-4">{chat.map((message) => <div key={message.id} className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${message.sender === 'me' ? 'ml-auto bg-primary-500 text-white' : 'bg-ink-100 text-ink-700'}`}>{message.text}<p className={`mt-1 text-[10px] ${message.sender === 'me' ? 'text-primary-100' : 'text-ink-500'}`}>{new Date(message.sentAt).toLocaleString('fr-FR')}</p></div>)}</div><form className="flex gap-2 border-t border-ink-100 p-3" onSubmit={(event) => void submit(event)}><input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={5000} className="input flex-1" placeholder="Votre message..." /><button disabled={!draft.trim()} className="btn-primary px-3"><Send className="h-4 w-4" /></button></form></div> : <div className="flex items-center justify-center p-8 text-sm text-ink-500">Aucune conversation pour le moment.</div>}</div></div>;
}

export function ClientReviews() {
  const { user } = useAuth();
  const [actionError, setActionError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const load = useCallback(async () => {
    if (!user) return { reviews: [], pendingJobs: [] };
    const [reviews, pendingJobs] = await Promise.all([
      loadReviewsByAuthor(user.id), loadCompletedJobsNeedingReview(user.id),
    ]);
    return { reviews, pendingJobs };
  }, [user]);
  const { data, loading, error, refresh } = useRemoteData(load);
  const submitReview = async (event: FormEvent<HTMLFormElement>, jobId: string) => {
    event.preventDefault();
    if (!user) return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    setSubmitting(jobId);
    setActionError(null);
    try {
      await createReviewForJob(user.id, jobId, Number(formData.get('rating')), String(formData.get('comment')));
      refresh();
    } catch (error: unknown) {
      setActionError(messageOf(error));
    } finally {
      setSubmitting(null);
    }
  };
  return <div><PageHeader title="Mes avis" subtitle="Avis publiés après vos prestations." /><RemoteStatus loading={loading} error={error} />{actionError && <p className="mb-3 text-sm text-error" role="alert">{actionError}</p>}{(data?.pendingJobs ?? []).map((job) => <form key={job.id} onSubmit={(event) => void submitReview(event, job.id)} className="card mb-4 p-5"><h2 className="font-semibold text-ink-700">{job.title}</h2><p className="mt-1 text-sm text-ink-500">Prestataire : {job.providerName}</p><div className="mt-4 flex flex-wrap items-end gap-3"><div><label className="label" htmlFor={`rating-${job.id}`}>Votre note</label><select id={`rating-${job.id}`} name="rating" defaultValue="5" className="input"><option value="5">5 — Excellent</option><option value="4">4 — Très bien</option><option value="3">3 — Bien</option><option value="2">2 — Moyen</option><option value="1">1 — Insatisfaisant</option></select></div><button disabled={submitting === job.id} className="btn-primary">{submitting === job.id ? 'Publication…' : 'Publier mon avis'}</button></div><label className="label mt-3" htmlFor={`comment-${job.id}`}>Commentaire (facultatif)</label><textarea id={`comment-${job.id}`} name="comment" maxLength={3000} className="input min-h-[80px]" /></form>)}{(data?.reviews ?? []).map((review) => <div key={review.id} className="card mb-4 p-5"><div className="flex items-start justify-between"><div><p className="text-xs text-ink-500">{review.date}</p><h3 className="mt-1 font-semibold text-ink-700">{review.jobTitle}</h3></div><div className="flex text-accent-500">{[1, 2, 3, 4, 5].map((star) => <Star key={star} className={`h-4 w-4 ${star <= review.rating ? 'fill-accent-500' : ''}`} />)}</div></div><p className="mt-3 text-sm text-ink-600">{review.comment}</p>{review.reply && <p className="mt-3 rounded-xl bg-ink-50 p-3 text-sm text-ink-600"><strong>Réponse :</strong> {review.reply}</p>}</div>)}{!loading && !error && !data?.reviews.length && !data?.pendingJobs.length && <p className="text-sm text-ink-500">Aucun avis publié ou à rédiger.</p>}</div>;
}

export function ClientProfile() {
  const { user } = useAuth();
  const load = useCallback(() => user ? loadUserProfile(user.id) : Promise.resolve(null), [user]);
  const { data: profile, loading, error, refresh } = useRemoteData(load);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;
    const formData = new FormData(event.currentTarget);
    setSaving(true);
    setSaveError(null);
    setSaved(false);
    try {
      await saveUserProfile(user.id, {
        first_name: String(formData.get('first_name')),
        last_name: String(formData.get('last_name')),
        phone: String(formData.get('phone')),
      });
      setSaved(true);
      refresh();
    } catch (error: unknown) {
      setSaveError(messageOf(error));
    } finally {
      setSaving(false);
    }
  };
  return <div><PageHeader title="Mon profil" subtitle="Gérez vos informations personnelles." /><RemoteStatus loading={loading} error={error} />{profile && <form onSubmit={(event) => void save(event)} className="card max-w-2xl p-6"><div className="flex items-center gap-4"><div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-500 text-xl font-bold text-white">{profile.first_name?.[0]}{profile.last_name?.[0]}</div><div><h2 className="font-semibold text-ink-700">{profile.first_name} {profile.last_name}</h2><p className="text-sm text-ink-500">{profile.email}</p></div></div><div className="mt-6 grid gap-4 sm:grid-cols-2"><Field label="Prénom" name="first_name" value={profile.first_name ?? ''} /><Field label="Nom" name="last_name" value={profile.last_name ?? ''} /><Field label="Téléphone" name="phone" value={profile.phone ?? ''} /><Field label="Email" name="email" value={profile.email ?? ''} disabled /></div>{saveError && <p className="mt-4 text-sm text-error" role="alert">{saveError}</p>}{saved && <p className="mt-4 text-sm text-accent-700" role="status">Profil enregistré.</p>}<button disabled={saving} className="btn-primary mt-6">{saving ? 'Enregistrement…' : 'Enregistrer'}</button></form>}</div>;
}

export function ClientSettings() {
  const { user } = useAuth();
  const load = useCallback(() => user ? loadNotificationPreferences(user.id) : Promise.resolve(null), [user]);
  const { data: preferences, loading, error, refresh } = useRemoteData(load);
  const [saveError, setSaveError] = useState<string | null>(null);
  const toggle = async (key: 'internal_enabled' | 'email_enabled' | 'whatsapp_enabled') => {
    if (!user || !preferences) return;
    try {
      await saveNotificationPreferences(user.id, { ...preferences, [key]: !preferences[key] });
      setSaveError(null);
      refresh();
    } catch (error: unknown) {
      setSaveError(messageOf(error));
    }
  };
  return <div><PageHeader title="Paramètres" subtitle="Notifications, confidentialité et sécurité." /><RemoteStatus loading={loading} error={error} />{saveError && <p className="mb-3 text-sm text-error" role="alert">{saveError}</p>}<div className="grid max-w-2xl gap-4">{preferences && <><Setting title="Notifications internes" text="Recevoir les notifications de demandes et devis." checked={preferences.internal_enabled} onToggle={() => void toggle('internal_enabled')} /><Setting title="Notifications par email" text="Recevoir les activités importantes par email." checked={preferences.email_enabled} onToggle={() => void toggle('email_enabled')} /><Setting title="Notifications WhatsApp" text="Recevoir les alertes prioritaires sur WhatsApp." checked={preferences.whatsapp_enabled} onToggle={() => void toggle('whatsapp_enabled')} /></>}</div></div>;
}

export function ClientNotifications() {
  const { user } = useAuth();
  const load = useCallback(() => user ? loadUserNotifications(user.id) : Promise.resolve([]), [user]);
  const { data: notifications, loading, error, refresh } = useRemoteData(load);
  const markRead = async (id: string) => {
    if (!user) return;
    await markNotificationRead(id, user.id);
    refresh();
  };
  return <div><PageHeader title="Notifications" subtitle="Toutes vos activités récentes." /><RemoteStatus loading={loading} error={error} /><div className="card divide-y divide-ink-100">{(notifications ?? []).map((notification) => <button onClick={() => !notification.read && void markRead(notification.id)} key={notification.id} className="flex w-full gap-3 p-4 text-left"><div className={`mt-1 h-2 w-2 rounded-full ${notification.read ? 'bg-ink-200' : 'bg-accent-500'}`} /><div><p className="text-sm font-semibold text-ink-700">{notification.title}</p><p className="mt-1 text-sm text-ink-500">{notification.content}</p><p className="mt-1 text-xs text-ink-400">{new Date(notification.createdAt).toLocaleString('fr-FR')}</p></div></button>)}</div>{!loading && !error && notifications?.length === 0 && <p className="mt-4 text-sm text-ink-500">Aucune notification.</p>}</div>;
}

export function ClientHelp() {
  return <div><PageHeader title="Aide & assistance" subtitle="Questions fréquentes et support." /><div className="grid gap-4 lg:grid-cols-2">{['Comment envoyer une demande ?', 'Comment accepter un devis ?', 'Comment publier un avis ?', 'Comment protéger mes données ?'].map((question) => <div key={question} className="card p-5"><h3 className="font-semibold text-ink-700">{question}</h3><p className="mt-2 text-sm text-ink-500">Consultez notre centre d’aide ou envoyez-nous un message depuis la page Contact.</p><Link to="/contact" className="btn-ghost mt-3 px-0 text-primary-600">Contacter le support <ArrowRight className="h-4 w-4" /></Link></div>)}</div></div>;
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return <div className="flex items-start justify-between gap-3"><span className="text-ink-500">{label}</span><span className="text-right font-medium text-ink-700">{value}</span></div>;
}
function Field({ label, name, value, disabled = false }: { label: string; name: string; value: string; disabled?: boolean }) {
  return <div><label className="label" htmlFor={name}>{label}</label><input id={name} name={name} className="input" defaultValue={value} disabled={disabled} /></div>;
}
function Setting({ title, text, checked, onToggle }: { title: string; text: string; checked: boolean; onToggle: () => void }) {
  return <div className="card flex items-center gap-4 p-5"><div className="flex-1"><h3 className="font-semibold text-ink-700">{title}</h3><p className="mt-1 text-sm text-ink-500">{text}</p></div><button type="button" role="switch" aria-checked={checked} onClick={onToggle} className={`relative h-6 w-11 rounded-full transition-colors ${checked ? 'bg-accent-500' : 'bg-ink-200'}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform ${checked ? 'left-6' : 'left-1'}`} /></button></div>;
}
