import { Link } from 'react-router-dom';
import { Star, BadgeCheck, MapPin, Clock } from 'lucide-react';
import type { ProfessionalProfile } from '@/types';
import { formatPrice } from '@/lib/utils';
import { cities, neighborhoods } from '@/data/mock';
import { AvailabilityBadge, VerificationBadge } from '@/components/shared/Badges';

export function ProfessionalCard({ profile, sponsored = false }: { profile: ProfessionalProfile; sponsored?: boolean }) {
  const city = cities.find((c) => c.id === profile.cityId);
  const neighborhood = neighborhoods.find((n) => n.id === profile.neighborhoodId);

  return (
    <Link
      to={`/professionnels/${profile.slug}`}
      className="card group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
    >
      <div className="relative aspect-[4/2.4] bg-gradient-to-br from-primary-50 to-accent-50">
        {profile.photo ? (
          <img src={profile.photo} alt={profile.displayName} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="font-display text-3xl font-bold text-primary-300">
              {profile.displayName.split(' ').map((p) => p[0]).slice(0, 2).join('')}
            </span>
          </div>
        )}
        {sponsored && (
          <span className="absolute left-3 top-3 badge-sponsor">Sponsorisé</span>
        )}
        {profile.verification === 'VERIFIED' && (
          <span className="absolute right-3 top-3 badge-verified">
            <BadgeCheck className="h-3.5 w-3.5" /> Vérifié
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-ink-700 group-hover:text-primary-600">
              {profile.displayName}
            </h3>
            <p className="text-sm text-ink-500">{profile.profession}</p>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-accent-50 px-2 py-1 text-sm font-semibold text-accent-700">
            <Star className="h-3.5 w-3.5 fill-accent-500 text-accent-500" />
            {profile.rating.toFixed(1)}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-400">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" /> {city?.name}{neighborhood ? ` — ${neighborhood.name}` : ''}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {profile.yearsExperience} ans d'exp.
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {profile.skills.slice(0, 3).map((s) => (
            <span key={s} className="badge-neutral">{s}</span>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between pt-4">
          <div className="text-sm">
            {profile.startingPrice ? (
              <span className="text-ink-500">À partir de <span className="font-semibold text-ink-700">{formatPrice(profile.startingPrice.amount, profile.startingPrice.currency)}</span></span>
            ) : (
              <span className="text-ink-400">Prix sur devis</span>
            )}
          </div>
          <AvailabilityBadge status={profile.availability} />
        </div>
      </div>
    </Link>
  );
}
