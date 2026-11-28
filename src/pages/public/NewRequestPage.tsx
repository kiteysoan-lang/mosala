import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check, ChevronRight, ChevronLeft, CheckCircle2, FileText,
  MapPin, ClipboardList, Send
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePublicCatalog } from '@/lib/usePublicCatalog';
import { createServiceRequest } from '@/lib/platformData';
import { useAuth } from '@/lib/auth';
import type { Currency } from '@/types';
import { RemoteStatus } from '@/lib/useRemoteData';

const steps = [
  { id: 1, label: 'Service', icon: FileText },
  { id: 2, label: 'Détails', icon: ClipboardList },
  { id: 3, label: 'Localisation', icon: MapPin },
  { id: 4, label: 'Récapitulatif', icon: Check },
];

export function NewRequestPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: catalog, loading: catalogLoading, error: catalogError } = usePublicCatalog();
  const categories = catalog?.categories ?? [];
  const services = catalog?.services ?? [];
  const cities = useMemo(() => catalog?.cities ?? [], [catalog?.cities]);
  const neighborhoods = catalog?.neighborhoods ?? [];
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [reference, setReference] = useState('');

  // form state
  const [categoryId, setCategoryId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [currency, setCurrency] = useState<Currency>('CDF');
  const [hasBudget, setHasBudget] = useState(false);
  const [desiredDate, setDesiredDate] = useState('');
  const [cityId, setCityId] = useState('');
  const [neighborhoodId, setNeighborhoodId] = useState('');
  const [addressNote, setAddressNote] = useState('');
  const [placeType, setPlaceType] = useState('domicile');

  useEffect(() => {
    if (!cityId && cities.length) setCityId(cities[0].id);
  }, [cityId, cities]);

  const catServices = services.filter((s) => s.categoryId === categoryId);
  const cityNeighborhoods = neighborhoods.filter((n) => n.cityId === cityId);
  const selectedCategory = categories.find((c) => c.id === categoryId);
  const selectedService = services.find((s) => s.id === serviceId);
  const selectedCity = cities.find((c) => c.id === cityId);
  const selectedNeighborhood = neighborhoods.find((n) => n.id === neighborhoodId);

  const canNext = () => {
    if (step === 1) return categoryId && serviceId;
    if (step === 2) return title && description;
    if (step === 3) return cityId;
    return true;
  };

  const handleSubmit = async () => {
    if (!user) {
      setSubmitError('Connectez-vous pour envoyer une demande.');
      return;
    }
    setSubmitError(null);
    setSubmitting(true);
    try {
      const request = await createServiceRequest({
        userId: user.id,
        categoryId,
        serviceId,
        cityId,
        neighborhoodId,
        title,
        description,
        budgetMin: hasBudget && budgetMin ? Number(budgetMin) : undefined,
        budgetMax: hasBudget && budgetMax ? Number(budgetMax) : undefined,
        currency: hasBudget ? currency : undefined,
        desiredDate,
        placeType,
        addressNote,
      });
      setReference(request.reference);
      setSubmitted(true);
    } catch (error: unknown) {
      setSubmitError(error instanceof Error ? error.message : 'Impossible d’envoyer la demande.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="section py-12">
        <div className="max-w-lg mx-auto card p-8 text-center">
          <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-2xl bg-accent-50 text-accent-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-ink-700">Demande envoyée !</h1>
          <p className="mt-2 text-sm text-ink-500">
            Votre demande a été enregistrée et sera distribuée à plusieurs prestataires qualifiés à {selectedCity?.name}. Vous recevrez des réponses par messagerie et notification.
          </p>
          <div className="mt-4 rounded-xl bg-ink-50 p-4 text-left text-sm">
            <p className="text-ink-400">Référence</p>
            <p className="font-display text-lg font-bold text-primary-600">{reference}</p>
          </div>
          <div className="mt-6 flex flex-col gap-2">
            <button onClick={() => navigate('/client/demandes')} className="btn-primary w-full">Suivre ma demande</button>
            <button onClick={() => navigate('/')} className="btn-ghost w-full">Retour à l'accueil</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="section py-6 max-w-3xl">
      <h1 className="font-display text-2xl font-bold text-ink-700">Nouvelle demande de prestation</h1>
      <p className="mt-1 text-sm text-ink-500">Votre demande sera partagée avec jusqu'à 5 prestataires qualifiés.</p>
      <RemoteStatus loading={catalogLoading} error={catalogError} />

      {/* Stepper */}
      <div className="mt-6 flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s.id} className="flex items-center gap-2 flex-1">
            <div className={cn(
              'flex h-9 w-9 items-center justify-center rounded-xl text-sm font-semibold transition-colors',
              step > s.id ? 'bg-accent-500 text-white' : step === s.id ? 'bg-primary-500 text-white' : 'bg-ink-100 text-ink-400'
            )}>
              {step > s.id ? <Check className="h-4 w-4" /> : s.id}
            </div>
            <span className={cn('text-sm font-medium hidden sm:inline', step >= s.id ? 'text-ink-700' : 'text-ink-400')}>{s.label}</span>
            {i < steps.length - 1 && <div className={cn('h-0.5 flex-1 rounded', step > s.id ? 'bg-accent-500' : 'bg-ink-100')} />}
          </div>
        ))}
      </div>

      <div className="mt-6 card p-6">
        {/* Step 1: Service */}
        {step === 1 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="font-display text-lg font-semibold text-ink-700">Quel service recherchez-vous ?</h2>
            <div>
              <label className="label">Catégorie *</label>
              <div className="grid gap-2 sm:grid-cols-2">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => { setCategoryId(c.id); setServiceId(''); }}
                    className={cn(
                      'flex items-center gap-3 rounded-xl border p-3 text-left transition-all',
                      categoryId === c.id ? 'border-primary-400 bg-primary-50' : 'border-ink-200 hover:border-primary-300'
                    )}
                  >
                    <span className={cn('flex h-8 w-8 items-center justify-center rounded-lg', categoryId === c.id ? 'bg-primary-500 text-white' : 'bg-ink-100 text-ink-500')}>
                      <FileText className="h-4 w-4" />
                    </span>
                    <span className="text-sm font-medium text-ink-700">{c.name}</span>
                  </button>
                ))}
              </div>
            </div>
            {categoryId && (
              <div>
                <label className="label">Service *</label>
                <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} className="input">
                  <option value="">Choisir un service...</option>
                  {catServices.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Details */}
        {step === 2 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="font-display text-lg font-semibold text-ink-700">Décrivez votre besoin</h2>
            <div>
              <label className="label">Titre de la demande *</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="input" placeholder="Ex: Construction d'un mur de clôture" />
            </div>
            <div>
              <label className="label">Description *</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="input min-h-[120px]" placeholder="Décrivez votre besoin en détail..." />
            </div>
            <div>
              <p className="text-sm text-ink-500">Les pièces jointes seront bientôt disponibles.</p>
            </div>
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={hasBudget} onChange={(e) => setHasBudget(e.target.checked)} className="h-4 w-4 rounded text-primary-500" />
                <span className="text-sm font-medium text-ink-600">J'ai un budget indicatif</span>
              </label>
              {hasBudget && (
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="label">Budget min.</label>
                    <input type="number" value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)} className="input" placeholder="0" />
                  </div>
                  <div>
                    <label className="label">Budget max.</label>
                    <input type="number" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)} className="input" placeholder="0" />
                  </div>
                  <div>
                    <label className="label">Devise</label>
                    <select value={currency} onChange={(e) => setCurrency(e.target.value as Currency)} className="input">
                      <option value="CDF">CDF (FC)</option>
                      <option value="USD">USD</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
            <div>
              <label className="label">Date souhaitée (facultatif)</label>
              <input type="date" value={desiredDate} onChange={(e) => setDesiredDate(e.target.value)} className="input" />
            </div>
          </div>
        )}

        {/* Step 3: Location */}
        {step === 3 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="font-display text-lg font-semibold text-ink-700">Localisation du service</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Ville *</label>
                <select value={cityId} onChange={(e) => { setCityId(e.target.value); setNeighborhoodId(''); }} className="input">
                  {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Quartier (facultatif)</label>
                <select value={neighborhoodId} onChange={(e) => setNeighborhoodId(e.target.value)} className="input">
                  <option value="">Tous les quartiers</option>
                  {cityNeighborhoods.map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Indication complémentaire</label>
              <input value={addressNote} onChange={(e) => setAddressNote(e.target.value)} className="input" placeholder="Ex: près du marché central" />
            </div>
            <div>
              <label className="label">Type de lieu</label>
              <div className="flex gap-2">
                {['domicile', 'entreprise', 'autre'].map((t) => (
                  <button key={t} onClick={() => setPlaceType(t)} className={cn('rounded-xl border px-4 py-2.5 text-sm font-medium capitalize transition-all', placeType === t ? 'border-primary-400 bg-primary-50 text-primary-600' : 'border-ink-200 text-ink-500 hover:border-primary-300')}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Summary */}
        {step === 4 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="font-display text-lg font-semibold text-ink-700">Récapitulatif</h2>
            <div className="rounded-xl border border-ink-100 divide-y divide-ink-100">
              <SummaryRow label="Catégorie" value={selectedCategory?.name} />
              <SummaryRow label="Service" value={selectedService?.name} />
              <SummaryRow label="Titre" value={title} />
              <SummaryRow label="Description" value={description} />
              <SummaryRow label="Budget" value={hasBudget ? `${budgetMin || '0'} — ${budgetMax || '0'} ${currency}` : 'Non renseigné'} />
              <SummaryRow label="Date souhaitée" value={desiredDate || 'Non précisée'} />
              <SummaryRow label="Ville" value={selectedCity?.name} />
              <SummaryRow label="Quartier" value={selectedNeighborhood?.name || 'Tous'} />
              <SummaryRow label="Type de lieu" value={placeType} />
            </div>
            <div className="rounded-xl bg-primary-50 p-4 text-sm text-primary-700">
              Votre demande sera envoyée à jusqu'à 5 prestataires qualifiés. Vos coordonnées personnelles ne sont pas exposées publiquement.
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={() => step > 1 ? setStep(step - 1) : navigate(-1)}
            className="btn-ghost"
          >
            <ChevronLeft className="h-4 w-4" /> {step > 1 ? 'Précédent' : 'Annuler'}
          </button>
          {step < 4 ? (
            <button onClick={() => canNext() && setStep(step + 1)} disabled={!canNext() || catalogLoading || !!catalogError} className="btn-primary">
              Suivant <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={submitting || !!catalogError} className="btn-accent">
              <Send className="h-4 w-4" /> {submitting ? 'Envoi…' : 'Envoyer la demande'}
            </button>
          )}
        </div>
        {submitError && <p className="mt-4 text-sm text-error" role="alert">{submitError}</p>}
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-start justify-between gap-4 p-3.5">
      <span className="text-sm text-ink-400 shrink-0">{label}</span>
      <span className="text-sm font-medium text-ink-700 text-right">{value || '—'}</span>
    </div>
  );
}
