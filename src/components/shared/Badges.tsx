import { BadgeCheck, Star, AlertCircle, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export function VerificationBadge({ status }: { status: string }) {
  if (status === 'VERIFIED') {
    return (
      <span className="badge-verified">
        <BadgeCheck className="h-3.5 w-3.5" /> Vérifié
      </span>
    );
  }
  if (status === 'PENDING') {
    return (
      <span className="badge-warning">
        <Clock className="h-3.5 w-3.5" /> Vérification en cours
      </span>
    );
  }
  if (status === 'REJECTED') {
    return (
      <span className="badge-error">
        <XCircle className="h-3.5 w-3.5" /> Vérification refusée
      </span>
    );
  }
  return (
    <span className="badge-neutral">
      <AlertCircle className="h-3.5 w-3.5" /> Non vérifié
    </span>
  );
}

export function AvailabilityBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string; icon: typeof Star }> = {
    AVAILABLE: { label: 'Disponible', cls: 'badge-success', icon: CheckCircle2 },
    BUSY: { label: 'Occupé', cls: 'badge-warning', icon: Clock },
    UNAVAILABLE: { label: 'Indisponible', cls: 'badge-neutral', icon: XCircle },
  };
  const cfg = map[status] ?? map.UNAVAILABLE;
  const Icon = cfg.icon;
  return <span className={cfg.cls}><Icon className="h-3.5 w-3.5" /> {cfg.label}</span>;
}

const statusStyles: Record<string, string> = {
  SENT: 'badge-primary',
  VIEWED: 'badge-neutral',
  ACCEPTED: 'badge-success',
  REJECTED: 'badge-error',
  IN_PROGRESS: 'badge-primary',
  COMPLETION_PENDING: 'badge-warning',
  COMPLETED: 'badge-success',
  CANCELLED: 'badge-neutral',
  EXPIRED: 'badge-neutral',
  DISPUTED: 'badge-error',
  DRAFT: 'badge-neutral',
  REVISION_REQUESTED: 'badge-warning',
  PENDING: 'badge-warning',
  OPEN: 'badge-warning',
  IN_REVIEW: 'badge-primary',
  RESOLVED: 'badge-success',
  DISMISSED: 'badge-neutral',
  VALIDATED: 'badge-success',
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const cls = statusStyles[status] ?? 'badge-neutral';
  return <span className={cls}>{label ?? status}</span>;
}

export function RatingStars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          style={{ width: size, height: size }}
          className={cn(i <= Math.round(rating) ? 'fill-accent-500 text-accent-500' : 'text-ink-200')}
        />
      ))}
    </span>
  );
}
