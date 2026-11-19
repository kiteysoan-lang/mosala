import { Link } from 'react-router-dom';
import { Star, BadgeCheck, MapPin, Phone } from 'lucide-react';
import type { ProfessionalProfile } from '@/types';
import { formatPrice } from '@/lib/utils';
import { cities, neighborhoods } from '@/data/mock';

export function ProfessionalCard({ profile, sponsored = false }: { profile: ProfessionalProfile; sponsored?: boolean }) {
  const city = cities.find((c) => c.id === profile.cityId);
  const neighborhood = neighborhoods.find((n) => n.id === profile.neighborhoodId);

  return (
    <article
      className="card group flex h-full min-w-0 flex-col overflow-hidden rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
    >
      <Link
        to={`/professionnels/${profile.slug}`}
        className="relative h-36 w-full shrink-0 overflow-hidden bg-gradient-to-br from-primary-50 to-accent-50 sm:h-32 lg:h-36"
      >
        {profile.photo ? (
          <img
            src={profile.photo}
            alt={profile.displayName}
            className="h-full w-full object-cover object-[center_28%]"
          />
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
      </Link>

      <div className="flex flex-1 flex-col p-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link
              to={`/professionnels/${profile.slug}`}
              className="truncate font-display text-sm font-bold text-ink-700 group-hover:text-primary-600"
            >
              {profile.displayName}
            </Link>
            <p className="truncate text-xs text-ink-500">{profile.profession}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1 text-xs font-bold text-warning">
            <Star className="h-3.5 w-3.5 fill-warning text-warning" />
            {profile.rating.toFixed(1)}
          </div>
        </div>

        <div className="mt-2 flex items-center gap-1 text-[11px] text-ink-500">
          <MapPin className="h-3 w-3 text-primary-500" />
          <span className="truncate">{city?.name}{neighborhood ? ` — ${neighborhood.name}` : ''}</span>
        </div>

        <div className="mt-1 text-[11px] text-ink-500">
            {profile.startingPrice ? (
              <span>À partir de <span className="font-bold text-ink-700">{formatPrice(profile.startingPrice.amount, profile.startingPrice.currency)}</span></span>
            ) : (
              <span>Prix sur devis</span>
            )}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          {profile.whatsapp ? (
            <a
              href={`https://wa.me/${profile.whatsapp.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-8 items-center justify-center rounded-md bg-accent-500 text-[11px] font-bold text-white"
            >
              WhatsApp
            </a>
          ) : (
            <span />
          )}
          {profile.phone ? (
            <a
              href={`tel:${profile.phone}`}
              className="flex h-8 items-center justify-center gap-1 rounded-md bg-primary-500 text-[11px] font-bold text-white"
            >
              <Phone className="h-3 w-3" /> Appeler
            </a>
          ) : (
            <span />
          )}
        </div>
      </div>
    </article>
  );
}
