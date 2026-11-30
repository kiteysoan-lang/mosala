import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, Users, Handshake, ShieldCheck, FileCheck, Bell, Star,
  CheckCircle2, ArrowRight, BarChart3,
  Mail, Phone, MapPin, Send, UserPlus, Lock, RefreshCw
} from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { usePublicCatalog } from '@/lib/usePublicCatalog';
import { createContactMessage } from '@/lib/platformData';
import { RemoteStatus } from '@/lib/useRemoteData';

export function HowItWorksPage() {
  return (
    <div>
      <div className="bg-primary-500 text-white py-14">
        <div className="section text-center">
          <h1 className="font-display text-3xl font-bold text-white">Comment fonctionne MOSALA ?</h1>
          <p className="mt-3 text-primary-100 max-w-2xl mx-auto">Une plateforme simple et transparente pour trouver le bon professionnel ou développer votre clientèle.</p>
        </div>
      </div>

      <div className="section py-12">
        <h2 className="font-display text-2xl font-bold text-ink-700 text-center">Pour les clients</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            { icon: Search, title: '1. Décrivez votre besoin', text: 'Choisissez une catégorie, décrivez votre demande et indiquez votre localisation.' },
            { icon: Users, title: '2. Recevez des propositions', text: 'Votre demande est envoyée à plusieurs prestataires qualifiés. Comparez les devis.' },
            { icon: Handshake, title: '3. Choisissez votre pro', text: 'Acceptez le devis qui vous convient. La prestation débute. Évaluez à la fin.' },
          ].map((s) => <StepBlock key={s.title} {...s} />)}
        </div>

        <h2 className="mt-14 font-display text-2xl font-bold text-ink-700 text-center">Pour les prestataires</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            { icon: UserPlus, title: '1. Créez votre profil', text: "Inscrivez-vous gratuitement, ajoutez vos services, compétences et zones d'intervention." },
            { icon: Bell, title: '2. Recevez des demandes', text: 'MOSALA vous envoie des demandes correspondant à votre métier et votre ville.' },
            { icon: FileCheck, title: '3. Envoyez des devis', text: 'Répondez aux demandes, envoyez des devis professionnels et développez votre clientèle.' },
          ].map((s) => <StepBlock key={s.title} {...s} />)}
        </div>

        <div className="mt-14 card p-8 bg-gradient-to-br from-primary-50 to-white">
          <div className="grid gap-6 md:grid-cols-2 md:items-center">
            <div>
              <h3 className="font-display text-xl font-bold text-ink-700">Bon à savoir</h3>
              <ul className="mt-4 space-y-3">
                {[
                  { icon: ShieldCheck, text: 'Les prestataires vérifiés portent un badge vert.' },
                  { icon: FileCheck, text: "Chaque devis a une référence unique et une date d'expiration." },
                  { icon: RefreshCw, text: 'Une prestation se termine après double confirmation client & prestataire.' },
                  { icon: Star, text: 'Après la prestation, le client publie un avis pour aider la communauté.' },
                ].map((f, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-ink-600">
                    <f.icon className="h-5 w-5 text-accent-500 shrink-0 mt-0.5" /> {f.text}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex justify-end">
              <button className="btn-primary"><Link to="/devenir-prestataire" className="flex items-center gap-2">Commencer maintenant <ArrowRight className="h-4 w-4" /></Link></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BecomeProviderPage() {
  return (
    <div>
      <div className="bg-gradient-to-br from-accent-500 to-accent-600 text-white py-14">
        <div className="section text-center">
          <h1 className="font-display text-3xl font-bold text-white">Devenez prestataire sur MOSALA</h1>
          <p className="mt-3 text-accent-50 max-w-2xl mx-auto">Développez votre clientèle partout en République démocratique du Congo. L'inscription est gratuite.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/register" className="btn bg-white text-accent-600 hover:bg-accent-50">Créer mon compte <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/abonnements" className="btn border border-white/30 text-white hover:bg-white/10">Voir les offres</Link>
          </div>
        </div>
      </div>

      <div className="section py-12">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: UserPlus, title: 'Inscription gratuite', text: 'Créez votre compte en quelques minutes.' },
            { icon: FileCheck, title: 'Profil professionnel', text: 'Ajoutez services, tarifs, portfolio et zones.' },
            { icon: Bell, title: 'Demandes automatiques', text: 'Recevez des demandes ciblées selon votre métier.' },
            { icon: BarChart3, title: 'Statistiques', text: 'Suivez vos vues, demandes et prestations.' },
          ].map((f) => (
            <div key={f.title} className="card p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-50 text-accent-600">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-semibold text-ink-700">{f.title}</h3>
              <p className="mt-1 text-sm text-ink-500">{f.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 card p-8">
          <h2 className="font-display text-xl font-bold text-ink-700">Les étapes de la vérification</h2>
          <p className="mt-2 text-sm text-ink-500">La vérification est progressive. Vous pouvez publier votre profil avant d'être vérifié.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            {[
              { step: '1', title: 'Inscription', text: 'Créez votre compte gratuit.' },
              { step: '2', title: 'Profil', text: 'Complétez votre profil professionnel.' },
              { step: '3', title: 'Documents', text: 'Soumettez vos justificatifs (privés).' },
              { step: '4', title: 'Badge vert', text: 'Badge de vérification après approbation.' },
            ].map((s) => (
              <div key={s.step} className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500 text-white font-bold">{s.step}</div>
                <h3 className="mt-3 font-semibold text-ink-700">{s.title}</h3>
                <p className="mt-1 text-sm text-ink-500">{s.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 text-center">
          <Link to="/register" className="btn-accent">Créer mon compte prestataire <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
    </div>
  );
}

export function AboutPage() {
  return (
    <div>
      <div className="bg-primary-500 text-white py-14">
        <div className="section">
          <h1 className="font-display text-3xl font-bold text-white">À propos de MOSALA</h1>
          <p className="mt-3 text-primary-100 max-w-2xl">Les compétences trouvent leur marché.</p>
        </div>
      </div>
      <div className="section py-12 max-w-3xl">
        <div className="prose prose-ink max-w-none">
          <h2 className="font-display text-xl font-bold text-ink-700">Notre mission</h2>
          <p className="mt-3 text-ink-600 leading-relaxed">
            MOSALA est une marketplace locale qui met en relation les particuliers, les artisans, les professionnels et les entreprises prestataires. Nous croyons que les compétences doivent être accessibles à tous, partout en RDC.
          </p>

          <h2 className="mt-8 font-display text-xl font-bold text-ink-700">Notre histoire</h2>
          <p className="mt-3 text-ink-600 leading-relaxed">
            Lancé par Kongonect, MOSALA démarre avec des provinces pilotes comprenant Kinshasa, le Kongo-Central, le Katanga et le Lualaba. Notre objectif est de construire un écosystème de confiance entre clients et prestataires dans toute la RD Congo.
          </p>

          <h2 className="mt-8 font-display text-xl font-bold text-ink-700">Nos valeurs</h2>
          <ul className="mt-3 space-y-3">
            {[
              { icon: ShieldCheck, text: 'Confiance : vérification progressive et avis authentiques.' },
              { icon: Users, text: 'Inclusivité : compte unique pour client et prestataire.' },
              { icon: FileCheck, text: 'Transparence : devis encadrés et double confirmation.' },
              { icon: Handshake, text: 'Proximité : pensé pour les réalités du marché congolais.' },
            ].map((v, i) => (
              <li key={i} className="flex items-start gap-3 text-ink-600">
                <v.icon className="h-5 w-5 text-accent-500 shrink-0 mt-0.5" /> {v.text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    const formData = new FormData(event.currentTarget);
    try {
      await createContactMessage({
        name: String(formData.get('name')),
        email: String(formData.get('email')),
        subject: String(formData.get('subject')),
        message: String(formData.get('message')),
      });
      setSubmitted(true);
    } catch (submitError: unknown) {
      setError(submitError instanceof Error ? submitError.message : 'Impossible d’envoyer votre message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="bg-primary-500 text-white py-14">
        <div className="section">
          <h1 className="font-display text-3xl font-bold text-white">Contactez-nous</h1>
          <p className="mt-3 text-primary-100">Une question ? Notre équipe vous répond.</p>
        </div>
      </div>
      <div className="section py-12">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-xl font-bold text-ink-700">Envoyez-nous un message</h2>
            {submitted ? (
              <p className="mt-6 rounded-xl bg-accent-50 p-4 text-sm text-accent-800" role="status">Votre message a été transmis à notre équipe.</p>
            ) : <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="label">Nom complet</label>
                <input name="name" required maxLength={200} className="input" placeholder="Votre nom" />
              </div>
              <div>
                <label className="label">Email</label>
                <input name="email" type="email" required className="input" placeholder="vous@email.com" />
              </div>
              <div>
                <label className="label">Sujet</label>
                <select name="subject" className="input">
                  <option>Question générale</option>
                  <option>Devenir prestataire</option>
                  <option>Signaler un problème</option>
                  <option>Partenariat</option>
                </select>
              </div>
              <div>
                <label className="label">Message</label>
                <textarea name="message" required maxLength={10000} className="input min-h-[120px]" placeholder="Votre message..." />
              </div>
              {error && <p className="text-sm text-error" role="alert">{error}</p>}
              <button disabled={submitting} className="btn-primary w-full"><Send className="h-4 w-4" /> {submitting ? 'Envoi…' : 'Envoyer'}</button>
            </form>}
          </div>
          <div className="space-y-4">
            <div className="card p-6">
              <h3 className="font-semibold text-ink-700">Kongonect</h3>
              <ul className="mt-4 space-y-3 text-sm text-ink-600">
                <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary-500" /> contact@mosala.cd</li>
                <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary-500" /> +243 890 000 000</li>
                <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary-500" /> Matadi, Kongo-Central, RDC</li>
              </ul>
            </div>
            <div className="card p-6">
              <h3 className="font-semibold text-ink-700">Support prestataires</h3>
              <p className="mt-2 text-sm text-ink-500">Besoin d'aide avec votre profil ? Notre équipe support vous accompagne.</p>
              <p className="mt-2 text-sm font-medium text-primary-600">support@mosala.cd</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SubscriptionPlansPage() {
  const { data: catalog, loading, error } = usePublicCatalog();
  const subscriptionPlans = catalog?.plans ?? [];
  return (
    <div>
      <div className="bg-primary-500 text-white py-14">
        <div className="section text-center">
          <h1 className="font-display text-3xl font-bold text-white">Nos offres</h1>
          <p className="mt-3 text-primary-100 max-w-2xl mx-auto">Choisissez la formule adaptée à votre activité. Le compte de base est gratuit.</p>
        </div>
      </div>
      <div className="section py-12">
        <RemoteStatus loading={loading} error={error} />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {subscriptionPlans.map((plan) => (
            <div key={plan.id} className={cn(
              'card p-6 relative flex flex-col',
              plan.popular && 'ring-2 ring-accent-400'
            )}>
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 badge-accent">Le plus populaire</span>
              )}
              <span className="text-xs font-semibold uppercase tracking-wide text-primary-600">
                {plan.audience === 'COMPANY' ? 'Entreprise' : 'Prestataire individuel'}
              </span>
              <h3 className="font-display text-lg font-bold text-ink-700">{plan.tier}</h3>
              <div className="mt-2">
                <span className="font-display text-3xl font-bold text-ink-700">{plan.price === 0 ? 'Gratuit' : formatPrice(plan.price, plan.currency as 'USD')}</span>
                {plan.price > 0 && <span className="text-sm text-ink-400">/{plan.period}</span>}
              </div>
              <ul className="mt-5 space-y-2.5 flex-1">
                {plan.audience === 'COMPANY' && <li className="flex items-start gap-2 text-sm font-medium text-accent-700"><CheckCircle2 className="h-4 w-4 shrink-0" />1 mois d’essai gratuit</li>}
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-ink-600">
                    <CheckCircle2 className="h-4 w-4 text-accent-500 shrink-0 mt-0.5" /> {f}
                  </li>
                ))}
              </ul>
              <button className={cn('mt-6 w-full', plan.popular ? 'btn-accent' : 'btn-outline')}>
                {plan.price === 0 ? 'Commencer gratuitement' : 'Choisir cette offre'}
              </button>
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-ink-400">
          <Lock className="inline h-4 w-4 mr-1" /> Activation manuelle des abonnements payants après vérification du paiement. Mobile Money et cartes bancaires bientôt disponibles.
        </p>
      </div>
    </div>
  );
}

export function LegalPage({ type }: { type: 'cgu' | 'confidentialite' | 'mentions' }) {
  const content = {
    cgu: {
      title: "Conditions générales d'utilisation",
      sections: [
        { h: '1. Objet', p: "Les présentes conditions générales régissent l'utilisation de la plateforme MOSALA, éditée par Kongonect, qui met en relation clients et prestataires de services." },
        { h: '2. Compte unique', p: "Chaque utilisateur dispose d'un seul compte pouvant être utilisé comme client, prestataire, ou les deux simultanément." },
        { h: '3. Demandes et devis', p: "Les demandes sont distribuées à plusieurs prestataires. Les devis sont encadrés par une référence unique, une date d'expiration et un statut traçable." },
        { h: '4. Double confirmation', p: "Une prestation n'est considérée comme terminée qu'après confirmation conjointe du client et du prestataire." },
        { h: '5. Responsabilité', p: "MOSALA est une plateforme de mise en relation. Elle ne garantit pas l'exécution des prestations et n'encaisse pas les paiements des prestations." },
        { h: '6. Modération', p: "Kongonect se réserve le droit de suspendre tout compte ne respectant pas les règles de la plateforme." },
      ],
    },
    confidentialite: {
      title: 'Politique de confidentialité',
      sections: [
        { h: '1. Données collectées', p: "MOSALA collecte les informations nécessaires au fonctionnement du service : identité, coordonnées, localisation, demandes et échanges." },
        { h: '2. Protection des données', p: "Les données sont stockées sur Supabase avec un contrôle d'accès par politiques RLS. Les documents de vérification sont privés." },
        { h: '3. Visibilité publique', p: "Seules les informations professionnelles choisies par le prestataire sont visibles publiquement. Les données privées ne sont jamais exposées." },
        { h: '4. Notifications', p: "Vous pouvez gérer vos préférences de notifications depuis vos paramètres." },
        { h: '5. Suppression', p: "Vous pouvez demander la suppression de votre compte et de vos données conformément à la loi applicable." },
      ],
    },
    mentions: {
      title: 'Mentions légales',
      sections: [
        { h: 'Éditeur', p: "MOSALA est édité par Kongonect, entreprise implantée à Matadi, Kongo-Central, République démocratique du Congo." },
        { h: 'Contact', p: "contact@mosala.cd — +243 890 000 000" },
        { h: 'Propriété intellectuelle', p: "La marque MOSALA, son logo et son identité visuelle sont la propriété exclusive de Kongonect." },
        { h: 'Hébergement', p: "Frontend hébergé sur Vercel. Base de données et services backend sur Supabase." },
      ],
    },
  };

  const c = content[type];

  return (
    <div>
      <div className="bg-primary-500 text-white py-14">
        <div className="section">
          <h1 className="font-display text-3xl font-bold text-white">{c.title}</h1>
        </div>
      </div>
      <div className="section py-12 max-w-3xl">
        <div className="space-y-8">
          {c.sections.map((s, i) => (
            <div key={i}>
              <h2 className="font-display text-lg font-semibold text-ink-700">{s.h}</h2>
              <p className="mt-2 text-ink-600 leading-relaxed">{s.p}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StepBlock({ icon: Icon, title, text }: { icon: typeof Search; title: string; text: string }) {
  return (
    <div className="card p-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-semibold text-ink-700">{title}</h3>
      <p className="mt-2 text-sm text-ink-500">{text}</p>
    </div>
  );
}
