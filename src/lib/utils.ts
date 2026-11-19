export function cn(...classes: (string | false | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function timeAgo(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "À l'instant";
  if (mins < 60) return `Il y a ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Il y a ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `Il y a ${days} j`;
  return formatDate(iso);
}

export function formatPrice(amount: number, currency: 'CDF' | 'USD'): string {
  const cdfAmount = currency === 'USD' ? amount * 2800 : amount;
  return `${Math.round(cdfAmount).toLocaleString('fr-FR')} FC`;
}

export function statusLabel(status: string): string {
  const map: Record<string, string> = {
    SENT: 'Envoyée',
    VIEWED: 'Consultée',
    ACCEPTED: 'Acceptée',
    REJECTED: 'Refusée',
    IN_PROGRESS: 'En cours',
    COMPLETION_PENDING: 'Confirmation en attente',
    COMPLETED: 'Terminée',
    CANCELLED: 'Annulée',
    EXPIRED: 'Expirée',
    DISPUTED: 'En litige',
    DRAFT: 'Brouillon',
    REVISION_REQUESTED: 'Modification demandée',
    PENDING: 'En attente',
    AVAILABLE: 'Disponible',
    BUSY: 'Occupé',
    UNAVAILABLE: 'Indisponible',
    NOT_SUBMITTED: 'Non soumise',
    VERIFIED: 'Vérifié',
    PENDING_VERIF: 'En cours de vérification',
    REJECTED_VERIF: 'Refusée',
    EXPIRED_VERIF: 'Expirée',
    OPEN: 'Ouvert',
    IN_REVIEW: 'En examen',
    RESOLVED: 'Résolu',
    DISMISSED: 'Rejeté',
    VALIDATED: 'Validé',
  };
  return map[status] ?? status;
}
