import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  FileText, FileCheck, Heart, MessageSquare, Star, User, Settings, Bell,
  CheckCircle2, Clock, Eye, ArrowRight, MapPin, Search, Send,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/ClientLayout';
import { StatCard, Table, Tabs, EmptyState } from '@/components/shared';
import { StatusBadge } from '@/components/shared/Badges';
import { clientRequests, clientQuotes, jobs, conversations, messages, professionals } from '@/data/mock';
import { formatPrice } from '@/data/mock';

export function ClientDashboard() {
  const navigate = useNavigate();
  return (
    <div>
      <PageHeader title="Bonjour, Jean" subtitle="Voici l'activité de votre espace client." action={
        <button onClick={() => navigate('/demande/nouvelle')} className="btn-primary"><FileText className="h-4 w-4" /> Nouvelle demande</button>
      } />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Demandes actives" value="3" icon={FileText} color="primary" />
        <StatCard label="Devis reçus" value="6" icon={FileCheck} color="accent" />
        <StatCard label="Prestations en cours" value="1" icon={Clock} color="warning" />
        <StatCard label="Avis publiés" value="2" icon={Star} color="accent" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 card p-5">
          <div className="flex items-center justify-between"><h2 className="font-semibold text-ink-700">Demandes récentes</h2><Link to="/client/demandes" className="text-sm text-primary-600">Voir tout</Link></div>
          <div className="mt-4 space-y-3">
            {clientRequests.map((r) => (
              <Link key={r.id} to={`/client/demandes/${r.id}`} className="flex items-center gap-3 rounded-xl border border-ink-100 p-3 hover:bg-ink-50">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600"><FileText className="h-5 w-5" /></div>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-ink-700">{r.title}</p><p className="mt-0.5 text-xs text-ink-400">{r.reference} • {r.responsesCount} réponses</p></div>
                <StatusBadge status={r.status} />
              </Link>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold text-ink-700">Prestataires recommandés</h2>
          <div className="mt-4 space-y-3">
            {professionals.slice(0, 3).map((p) => (
              <Link key={p.id} to={`/professionnels/${p.slug}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-ink-50">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-600">{p.displayName[0]}</div>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink-700">{p.displayName}</p><p className="text-xs text-ink-400">{p.profession} • {p.rating}/5</p></div>
                <ArrowRight className="h-4 w-4 text-ink-300" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ClientRequests() {
  const [active, setActive] = useState('all');
  const navigate = useNavigate();
  const filtered = active === 'all' ? clientRequests : clientRequests.filter((r) => r.status === active);
  return (
    <div>
      <PageHeader title="Mes demandes" subtitle="Suivez toutes vos demandes de prestation." action={
        <button onClick={() => navigate('/demande/nouvelle')} className="btn-primary"><FileText className="h-4 w-4" /> Nouvelle demande</button>
      } />
      <Tabs tabs={[{ id:'all', label:'Toutes', count:clientRequests.length }, { id:'SENT', label:'Envoyées' }, { id:'IN_PROGRESS', label:'En cours' }, { id:'COMPLETED', label:'Terminées' }]} active={active} onChange={setActive} />
      <div className="mt-5 grid gap-4">
        {filtered.map((r) => (
          <Link key={r.id} to={`/client/demandes/${r.id}`} className="card p-5 transition-shadow hover:shadow-card-hover">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-xs text-ink-400">{r.reference}</p><h3 className="mt-1 font-semibold text-ink-700">{r.title}</h3></div>
              <StatusBadge status={r.status} />
            </div>
            <p className="mt-3 line-clamp-2 text-sm text-ink-500">{r.description}</p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-ink-400"><span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {r.cityName}</span><span>{r.responsesCount} réponses</span><span>{r.createdAt}</span></div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function ClientRequestDetail() {
  const { id } = useParams();
  const r = clientRequests.find((x) => x.id === id) ?? clientRequests[0];
  return (
    <div>
      <PageHeader title={r.title} subtitle={`${r.reference} • Créée le ${r.createdAt}`} action={<Link to="/client/demandes" className="btn-outline">Toutes les demandes</Link>} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-5">
          <div className="card p-5"><h2 className="font-semibold text-ink-700">Description</h2><p className="mt-3 text-sm leading-relaxed text-ink-600">{r.description}</p></div>
          <div className="card p-5"><div className="flex items-center justify-between"><h2 className="font-semibold text-ink-700">Réponses des prestataires</h2><span className="badge-primary">{r.responsesCount} réponses</span></div>
            <div className="mt-4 space-y-3">
              {professionals.slice(0, r.responsesCount).map((p) => (
                <Link key={p.id} to={`/professionnels/${p.slug}`} className="flex items-center gap-3 rounded-xl border border-ink-100 p-3 hover:bg-ink-50"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-600">{p.displayName[0]}</div><div className="flex-1"><p className="text-sm font-semibold text-ink-700">{p.displayName}</p><p className="text-xs text-ink-400">{p.profession}</p></div><ArrowRight className="h-4 w-4 text-ink-300" /></Link>
              ))}
            </div>
          </div>
        </div>
        <div className="card h-fit p-5"><h2 className="font-semibold text-ink-700">Informations</h2><div className="mt-4 space-y-3 text-sm"><Detail label="Statut" value={<StatusBadge status={r.status} />} /><Detail label="Ville" value={r.cityName} /><Detail label="Quartier" value={r.neighborhoodName ?? 'Tous'} /><Detail label="Prestataires" value={`${r.recipientsCount} destinataires`} /><Detail label="Budget" value={r.budget ? `${r.budget.min ?? 0} — ${r.budget.max ?? 0} ${r.budget.currency}` : 'Non renseigné'} /></div></div>
      </div>
    </div>
  );
}

export function ClientQuotes() {
  return (
    <div><PageHeader title="Mes devis" subtitle="Comparez les propositions reçues." />
      <div className="grid gap-4">
        {clientQuotes.map((q) => (
          <Link key={q.id} to={`/client/devis/${q.id}`} className="card p-5 hover:shadow-card-hover">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs text-ink-400">{q.reference}</p><h3 className="mt-1 font-semibold text-ink-700">{q.requestTitle}</h3><p className="mt-1 text-sm text-ink-500">Prestataire : {q.providerName}</p></div><div className="text-right"><p className="font-display text-xl font-bold text-primary-600">{formatPrice(q.total, q.currency)}</p><StatusBadge status={q.status} /></div></div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function ClientQuoteDetail() {
  const { id } = useParams();
  const q = clientQuotes.find((x) => x.id === id) ?? clientQuotes[0];
  return <div><PageHeader title={`Devis ${q.reference}`} subtitle={`Pour : ${q.requestTitle}`} /><div className="grid gap-6 lg:grid-cols-3"><div className="lg:col-span-2 card p-5"><h2 className="font-semibold text-ink-700">Détail du devis</h2><Table headers={['Poste','Montant']} rows={[['Main-d’œuvre',formatPrice(q.labor,q.currency)],['Matériaux',formatPrice(q.materials,q.currency)],['Frais supplémentaires',formatPrice(q.extraFees ?? 0,q.currency)],['Total',formatPrice(q.total,q.currency)]]} /></div><div className="card h-fit p-5"><StatusBadge status={q.status}/><p className="mt-4 text-sm text-ink-500">Expire le {q.expiresAt}</p>{q.status === 'SENT' && <div className="mt-5 grid grid-cols-2 gap-2"><button className="btn-accent"><CheckCircle2 className="h-4 w-4"/>Accepter</button><button className="btn-outline">Refuser</button></div>}</div></div></div>;
}

export function ClientFavorites() {
  return <div><PageHeader title="Mes favoris" subtitle="Vos prestataires enregistrés." /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{professionals.slice(0,4).map((p)=><div key={p.id} className="card p-5"><div className="flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-600">{p.displayName[0]}</div><div><p className="font-semibold text-ink-700">{p.displayName}</p><p className="text-xs text-ink-400">{p.profession}</p></div><Heart className="ml-auto h-5 w-5 fill-error text-error"/></div><Link to={`/professionnels/${p.slug}`} className="btn-outline mt-4 w-full">Voir le profil</Link></div>)}</div></div>;
}

export function ClientMessages() {
  const [active, setActive] = useState(conversations[0].id);
  const conv = conversations.find((c)=>c.id===active) ?? conversations[0];
  const chat = messages.filter((m)=>m.conversationId===active);
  return <div><PageHeader title="Messagerie" subtitle="Échangez avec les professionnels."/><div className="card grid h-[520px] overflow-hidden md:grid-cols-[280px_1fr]"><aside className="border-r border-ink-100 p-3">{conversations.map((c)=><button key={c.id} onClick={()=>setActive(c.id)} className={`flex w-full items-center gap-3 rounded-xl p-3 text-left ${active===c.id?'bg-primary-50':'hover:bg-ink-50'}`}><div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-600">{c.participantName[0]}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-ink-700">{c.participantName}</p><p className="truncate text-xs text-ink-400">{c.lastMessage}</p></div>{c.unread>0&&<span className="badge-primary">{c.unread}</span>}</button>)}</aside><div className="flex flex-col"><div className="border-b border-ink-100 p-4 font-semibold text-ink-700">{conv.participantName}</div><div className="flex-1 space-y-3 overflow-y-auto p-4">{chat.map((m)=><div key={m.id} className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${m.sender==='me'?'ml-auto bg-primary-500 text-white':'bg-ink-100 text-ink-700'}`}>{m.text}<p className={`mt-1 text-[10px] ${m.sender==='me'?'text-primary-100':'text-ink-400'}`}>{m.sentAt}</p></div>)}</div><form className="flex gap-2 border-t border-ink-100 p-3" onSubmit={(e)=>e.preventDefault()}><input className="input flex-1" placeholder="Votre message..."/><button className="btn-primary px-3"><Send className="h-4 w-4"/></button></form></div></div></div>;
}

export function ClientReviews() {
  return <div><PageHeader title="Mes avis" subtitle="Avis publiés après vos prestations."/>{jobs.filter((j)=>j.status==='COMPLETED').map((j)=><div key={j.id} className="card mb-4 p-5"><div className="flex items-start justify-between"><div><p className="text-xs text-ink-400">{j.reference}</p><h3 className="mt-1 font-semibold text-ink-700">{j.title}</h3></div><div className="flex text-accent-500">{[1,2,3,4,5].map(i=><Star key={i} className="h-4 w-4 fill-accent-500"/>)}</div></div><p className="mt-3 text-sm text-ink-600">Travail terminé dans les délais. Prestataire professionnel.</p></div>)}</div>;
}

export function ClientProfile() {
  return <div><PageHeader title="Mon profil" subtitle="Gérez vos informations personnelles."/><div className="card max-w-2xl p-6"><div className="flex items-center gap-4"><div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-500 text-xl font-bold text-white">JK</div><div><h2 className="font-semibold text-ink-700">Jean Kabongo</h2><p className="text-sm text-ink-400">jean.k@gmail.com</p></div></div><div className="mt-6 grid gap-4 sm:grid-cols-2"><Field label="Prénom" value="Jean"/><Field label="Nom" value="Kabongo"/><Field label="Téléphone" value="+243 890 000 000"/><Field label="Ville" value="Matadi"/></div><button className="btn-primary mt-6">Enregistrer</button></div></div>;
}

export function ClientSettings() {
  return <div><PageHeader title="Paramètres" subtitle="Notifications, confidentialité et sécurité."/><div className="grid max-w-2xl gap-4"><Setting title="Notifications internes" text="Recevoir les notifications de demandes et devis."/><Setting title="Notifications par email" text="Recevoir les activités importantes par email."/><Setting title="Notifications WhatsApp" text="Recevoir les alertes prioritaires sur WhatsApp."/></div></div>;
}
export function ClientNotifications() {
  return <div><PageHeader title="Notifications" subtitle="Toutes vos activités récentes."/><div className="card divide-y divide-ink-100">{[{t:'Nouvelle réponse au devis',d:'Jean-Pierre Mvula a répondu à votre demande.',r:true},{t:'Devis accepté',d:'Votre demande de réparation est en cours.',r:false},{t:'Avis demandé',d:'Vous pouvez évaluer votre dernière prestation.',r:true}].map((n,i)=><div key={i} className="flex gap-3 p-4"><div className={`mt-1 h-2 w-2 rounded-full ${n.r?'bg-ink-200':'bg-accent-500'}`} /><div><p className="text-sm font-semibold text-ink-700">{n.t}</p><p className="mt-1 text-sm text-ink-500">{n.d}</p></div></div>)}</div></div>;
}
export function ClientHelp() {
  return <div><PageHeader title="Aide & assistance" subtitle="Questions fréquentes et support."/><div className="grid gap-4 lg:grid-cols-2">{['Comment envoyer une demande ?','Comment accepter un devis ?','Comment publier un avis ?','Comment protéger mes données ?'].map((q)=><div key={q} className="card p-5"><h3 className="font-semibold text-ink-700">{q}</h3><p className="mt-2 text-sm text-ink-500">Consultez notre centre d'aide ou contactez l'équipe MOSALA.</p><button className="btn-ghost mt-3 px-0 text-primary-600">En savoir plus <ArrowRight className="h-4 w-4"/></button></div>)}</div></div>;
}

function Detail({label,value}:{label:string;value:React.ReactNode}){return <div className="flex items-start justify-between gap-3"><span className="text-ink-400">{label}</span><span className="text-right font-medium text-ink-700">{value}</span></div>}
function Field({label,value}:{label:string;value:string}){return <div><label className="label">{label}</label><input className="input" defaultValue={value}/></div>}
function Setting({title,text}:{title:string;text:string}){const [on,setOn]=useState(true);return <div className="card flex items-center gap-4 p-5"><div className="flex-1"><h3 className="font-semibold text-ink-700">{title}</h3><p className="mt-1 text-sm text-ink-500">{text}</p></div><button onClick={()=>setOn(!on)} className={`relative h-6 w-11 rounded-full transition-colors ${on?'bg-accent-500':'bg-ink-200'}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform ${on?'left-6':'left-1'}`}/></button></div>}
