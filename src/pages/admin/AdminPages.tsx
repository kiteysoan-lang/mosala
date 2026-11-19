import { useState } from 'react';
import {
  Users, Wrench, BadgeCheck, FileText, FileCheck, Briefcase, Star, Flag,
  Bell, CreditCard, DollarSign, Megaphone, Settings, ScrollText, MapPin,
  Send, ShieldCheck, TrendingUp, Search, Plus,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/ClientLayout';
import { StatCard, Table, Tabs, EmptyState } from '@/components/shared';
import { StatusBadge, VerificationBadge } from '@/components/shared/Badges';
import {
  adminUsers, professionals, verificationRequests, categories, cities,
  clientRequests, clientQuotes, jobs, reviews, reports, notifications,
  payments, auditLogs, subscriptionPlans,
} from '@/data/mock';
import { formatPrice } from '@/data/mock';

export function AdminDashboard() {
  return <div><PageHeader title="Tableau de bord" subtitle="Vue générale de la plateforme MOSALA."/><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Utilisateurs" value="300" icon={Users}/><StatCard label="Prestataires" value="100" icon={Wrench} color="accent"/><StatCard label="Demandes ce mois" value="248" icon={FileText} color="warning"/><StatCard label="Revenus abonnements" value="1 650 $" icon={DollarSign} color="accent"/></div><div className="mt-6 grid gap-6 xl:grid-cols-3"><div className="xl:col-span-2 card p-5"><h2 className="font-semibold text-ink-700">Activité récente</h2><div className="mt-4"><Table headers={['Utilisateur','Action','Date']} rows={[['Marie Kabenga','Vérification approuvée','Aujourd’hui 14:22'],['Patrick Ndombe','Compte suspendu','Hier 09:10'],['Samuel K.','Signalement résolu','Hier 16:45'],['Jean-Pierre M.','Paiement validé','17 nov.']]} /></div></div><div className="card p-5"><h2 className="font-semibold text-ink-700">À traiter</h2><div className="mt-4 space-y-3">{[{n:'Vérifications',v:'2',i:BadgeCheck},{n:'Signalements',v:'3',i:Flag},{n:'Paiements',v:'3',i:CreditCard},{n:'Demandes disputées',v:'1',i:FileText}].map(x=><div key={x.n} className="flex items-center gap-3 rounded-xl border border-ink-100 p-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary-600"><x.i className="h-4 w-4"/></div><p className="flex-1 text-sm font-medium text-ink-700">{x.n}</p><span className="badge-warning">{x.v}</span></div>)}</div></div></div></div>;
}

export function AdminUsers() {
  const [query,setQuery]=useState('');
  const filtered=adminUsers.filter(u=>`${u.name} ${u.email}`.toLowerCase().includes(query.toLowerCase()));
  return <div><PageHeader title="Utilisateurs" subtitle="Gestion des comptes MOSALA." action={<button className="btn-primary"><Plus className="h-4 w-4"/>Ajouter</button>}/><div className="relative mb-4 max-w-md"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"/><input value={query} onChange={e=>setQuery(e.target.value)} className="input pl-9" placeholder="Rechercher un utilisateur"/></div><Table headers={['Nom','Email','Rôle','Statut','Inscription']} rows={filtered.map(u=>[u.name,u.email,u.role,<span key={u.id} className={u.status==='active'?'badge-success':'badge-error'}>{u.status==='active'?'Actif':'Suspendu'}</span>,u.joinedAt])}/></div>;
}

export function AdminProviders() {
  return <div><PageHeader title="Prestataires" subtitle="Profils professionnels enregistrés."/><Table headers={['Prestataire','Métier','Ville','Vérification','Plan']} rows={professionals.map(p=>[p.displayName,p.profession,'Matadi',<VerificationBadge key={p.id} status={p.verification}/>,p.plan])}/></div>;
}

export function AdminVerifications() {
  const [active,setActive]=useState('PENDING');
  const list=verificationRequests.filter(v=>active==='all'||v.status===active);
  return <div><PageHeader title="Vérifications" subtitle="Validez l'identité des prestataires."/><Tabs tabs={[{id:'PENDING',label:'En attente',count:2},{id:'VERIFIED',label:'Validées'},{id:'all',label:'Toutes'}]} active={active} onChange={setActive}/><div className="mt-5"><Table headers={['Prestataire','Métier','Soumis','Documents','Statut','Actions']} rows={list.map(v=>[v.provider,v.profession,v.submittedAt,String(v.documents),<StatusBadge key={v.id} status={v.status}/>,<div key={v.id} className="flex gap-2"><button className="btn-accent px-3 py-1.5">Valider</button><button className="btn-outline px-3 py-1.5">Examiner</button></div>])}/></div></div>;
}

export function AdminCategories() {
  return <div><PageHeader title="Catégories" subtitle="Catégories et sous-catégories publiques." action={<button className="btn-primary"><Plus className="h-4 w-4"/>Ajouter</button>}/><Table headers={['Catégorie','Description','Services']} rows={categories.map(c=>[c.name,c.description,String(c.servicesCount)])}/></div>;
}

export function AdminLocations() {
  return <div><PageHeader title="Localités" subtitle="Géographie administrable."/><div className="grid gap-6 lg:grid-cols-2"><AdminList title="Villes" items={cities.map(c=>({name:c.name,detail:`${c.province} • ${c.country}`}))}/><AdminList title="Quartiers" items={[{name:'Centre-ville',detail:'Matadi'},{name:'Nzanza',detail:'Matadi'},{name:'Salongo',detail:'Matadi'},{name:'Likuala',detail:'Matadi'}]}/></div></div>;
}

export function AdminRequests(){return <AdminMockTable title="Demandes" subtitle="Toutes les demandes de la plateforme." headers={['Référence','Titre','Ville','Statut','Réponses']} rows={clientRequests.map(r=>[r.reference,r.title,r.cityName,<StatusBadge key={r.id} status={r.status}/>,String(r.responsesCount)])}/>}
export function AdminDistribution(){return <div><PageHeader title="Distribution" subtitle="Configuration et suivi de la distribution automatique."/><div className="grid gap-4 lg:grid-cols-3"><StatCard label="Demandes distribuées" value="248" icon={Send}/><StatCard label="Moyenne par demande" value="4.6" icon={Users} color="accent"/><StatCard label="Distribution échouée" value="3" icon={Flag} color="warning"/></div><div className="mt-6 card p-6"><h2 className="font-semibold text-ink-700">Paramètres</h2><div className="mt-4 grid max-w-xl gap-4 sm:grid-cols-2"><Field label="Nombre maximum de prestataires" value="5"/><Field label="Rayon de recherche (km)" value="25"/></div><button className="btn-primary mt-5">Enregistrer</button></div></div>}
export function AdminQuotes(){return <AdminMockTable title="Devis" subtitle="Toutes les propositions commerciales." headers={['Référence','Demande','Prestataire','Montant','Statut']} rows={clientQuotes.map(q=>[q.reference,q.requestTitle,q.providerName,formatPrice(q.total,q.currency),<StatusBadge key={q.id} status={q.status}/>])}/>}
export function AdminJobs(){return <AdminMockTable title="Prestations" subtitle="Suivi des prestations." headers={['Référence','Titre','Prestataire','Client','Montant','Statut']} rows={jobs.map(j=>[j.reference,j.title,j.providerName,j.clientName,formatPrice(j.amount,j.currency),<StatusBadge key={j.id} status={j.status}/>])}/>}
export function AdminReviews(){return <div><PageHeader title="Avis" subtitle="Modération des avis clients."/><Table headers={['Auteur','Prestation','Note','Commentaire','Statut']} rows={reviews.map((r,i)=>[r.authorName,r.jobTitle,String(r.rating),r.comment,<span key={i} className="badge-success">Publié</span>])}/></div>}
export function AdminReports(){return <div><PageHeader title="Signalements" subtitle="Traitement des incidents."/><Table headers={['Auteur','Objet','Motif','Date','Statut','Actions']} rows={reports.map(r=>[r.reporter,r.subject,r.reason,r.date,<StatusBadge key={r.id} status={r.status}/>,<button key={r.id} className="btn-outline px-3 py-1.5">Examiner</button>])}/></div>}
export function AdminNotifications(){return <div><PageHeader title="Notifications" subtitle="Modèles et historique des notifications."/><Table headers={['Titre','Contenu','Type','Lu']} rows={notifications.map(n=>[n.title,n.content,n.type,n.read?'Oui':'Non'])}/></div>}
export function AdminSubscriptions(){return <div><PageHeader title="Abonnements" subtitle="Formules commerciales MOSALA."/><Table headers={['Formule','Prix','Période','Fonctionnalités']} rows={subscriptionPlans.map(p=>[p.tier,p.price===0?'Gratuit':formatPrice(p.price,'USD'),p.period,p.features.join(', ')])}/></div>}
export function AdminPayments(){return <div><PageHeader title="Paiements" subtitle="Validation des paiements manuels."/><Table headers={['Référence','Utilisateur','Formule','Montant','Méthode','Date','Statut','Actions']} rows={payments.map(p=>[p.reference,p.user,p.plan,formatPrice(p.amount,p.currency),p.method,p.date,<StatusBadge key={p.id} status={p.status}/>,<button key={p.id} className="btn-outline px-3 py-1.5">{p.status==='PENDING'?'Examiner':'Détails'}</button>])}/></div>}
export function AdminSponsored(){return <div><PageHeader title="Annonces sponsorisées" subtitle="Gestion de la visibilité commerciale."/><Table headers={['Prestataire','Plan','Position','Début','Fin','Statut']} rows={[['Express Transport SARL','SPONSORISÉ','Accueil','2025-11-01','2025-11-30',<span key="s1" className="badge-success">Actif</span>],['Jean-Pierre Mvula','BUSINESS','Recherche','2025-10-15','2025-12-15',<span key="s2" className="badge-success">Actif</span>]]}/></div>}
export function AdminSettings(){return <div><PageHeader title="Paramètres généraux" subtitle="Configuration de la plateforme."/><div className="card max-w-2xl p-6"><Field label="Nom de la plateforme" value="MOSALA"/><div className="mt-4"><Field label="Email de support" value="support@mosala.cd"/></div><div className="mt-4"><Field label="Ville pilote" value="Matadi"/></div><div className="mt-4 flex items-center justify-between rounded-xl border border-ink-100 p-4"><div><p className="font-medium text-ink-700">Inscriptions ouvertes</p><p className="text-sm text-ink-400">Autoriser les nouvelles inscriptions.</p></div><span className="badge-success">Activé</span></div><button className="btn-primary mt-6">Enregistrer les paramètres</button></div></div>}
export function AdminAudit(){return <div><PageHeader title="Journaux d'audit" subtitle="Historique des opérations administratives."/><Table headers={['Acteur','Action','Cible','Horodatage','IP']} rows={auditLogs.map(a=>[a.actor,a.action,a.target,a.timestamp,a.ip])}/></div>}

function AdminMockTable({title,subtitle,headers,rows}:{title:string;subtitle:string;headers:string[];rows:React.ReactNode[][]}){return <div><PageHeader title={title} subtitle={subtitle}/><Table headers={headers} rows={rows}/></div>}
function AdminList({title,items}:{title:string;items:{name:string;detail:string}[]}){return <div className="card p-5"><div className="flex items-center justify-between"><h2 className="font-semibold text-ink-700">{title}</h2><button className="btn-ghost px-2 text-primary-600"><Plus className="h-4 w-4"/></button></div><div className="mt-4 space-y-2">{items.map((item,i)=><div key={i} className="flex items-center gap-3 rounded-xl border border-ink-100 p-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary-600"><MapPin className="h-4 w-4"/></div><div><p className="text-sm font-semibold text-ink-700">{item.name}</p><p className="text-xs text-ink-400">{item.detail}</p></div></div>)}</div></div>}
function Field({label,value}:{label:string;value:string}){return <div><label className="label">{label}</label><input className="input" defaultValue={value}/></div>}
