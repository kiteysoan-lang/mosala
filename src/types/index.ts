export type Currency = 'CDF' | 'USD';

export type VerificationStatus = 'NOT_SUBMITTED' | 'PENDING' | 'VERIFIED' | 'REJECTED' | 'EXPIRED';

export type ProviderType = 'INDIVIDUAL' | 'COMPANY';

export type RequestStatus =
  | 'SENT'
  | 'VIEWED'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'IN_PROGRESS'
  | 'COMPLETION_PENDING'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'DISPUTED';

export type QuoteStatus =
  | 'DRAFT'
  | 'SENT'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'REVISION_REQUESTED'
  | 'EXPIRED'
  | 'CANCELLED';

export type JobStatus =
  | 'PENDING'
  | 'IN_PROGRESS'
  | 'COMPLETION_PENDING'
  | 'COMPLETED'
  | 'DISPUTED'
  | 'CANCELLED';

export type PlanTier = 'GRATUIT' | 'PREMIUM' | 'BUSINESS' | 'SPONSORISÉ';

export type AdminRole = 'SUPER_ADMIN' | 'ADMIN' | 'MODERATOR' | 'SUPPORT';

export interface Category {
  id: string;
  slug: string;
  name: string;
  icon: string;
  description: string;
  servicesCount: number;
}

export interface Service {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
}

export interface City {
  id: string;
  name: string;
  province: string;
  country: string;
}

export interface Neighborhood {
  id: string;
  cityId: string;
  name: string;
}

export interface ProfessionalProfile {
  id: string;
  slug: string;
  displayName: string;
  photo?: string;
  profession: string;
  bio: string;
  categoryIds: string[];
  skills: string[];
  yearsExperience: number;
  cityId: string;
  cityName?: string;
  neighborhoodId?: string;
  neighborhoodName?: string;
  serviceAreas: string[];
  availability: 'AVAILABLE' | 'BUSY' | 'UNAVAILABLE';
  verification: VerificationStatus;
  providerType: ProviderType;
  plan: PlanTier;
  sponsored?: boolean;
  rating: number;
  reviewsCount: number;
  startingPrice?: { amount: number; currency: Currency };
  phone?: string;
  whatsapp?: string;
  portfolio: PortfolioItem[];
  profileViews: number;
  joinedAt: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  imageUrl: string;
}

export interface ServiceRequest {
  id: string;
  reference: string;
  title: string;
  description: string;
  categoryName: string;
  serviceName: string;
  cityName: string;
  neighborhoodName?: string;
  budget?: { min?: number; max?: number; currency: Currency };
  status: RequestStatus;
  clientName: string;
  createdAt: string;
  recipientsCount: number;
  responsesCount: number;
  desiredDate?: string;
}

export interface Quote {
  id: string;
  reference: string;
  requestId: string;
  requestTitle: string;
  providerName: string;
  clientName: string;
  labor: number;
  materials: number;
  extraFees?: number;
  total: number;
  currency: Currency;
  status: QuoteStatus;
  expiresAt: string;
  createdAt: string;
  conditions?: string;
}

export interface Job {
  id: string;
  reference: string;
  title: string;
  providerName: string;
  clientName: string;
  status: JobStatus;
  clientConfirmed: boolean;
  providerConfirmed: boolean;
  startedAt?: string;
  completedAt?: string;
  amount: number;
  currency: Currency;
}

export interface Review {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  date: string;
  reply?: string;
  jobTitle: string;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  content: string;
  read: boolean;
  createdAt: string;
  link?: string;
}

export interface Conversation {
  id: string;
  participantName: string;
  participantRole: 'client' | 'provider';
  lastMessage: string;
  lastMessageAt: string;
  unread: number;
  relatedRequest?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  sender: 'me' | 'them';
  text: string;
  sentAt: string;
}

export interface Payment {
  id: string;
  reference: string;
  user: string;
  plan: PlanTier;
  amount: number;
  currency: Currency;
  method: string;
  details?: string;
  status: 'PENDING' | 'VALIDATED' | 'REJECTED';
  date: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
  ip: string;
}

export interface Report {
  id: string;
  reporter: string;
  subject: string;
  reason: string;
  status: 'OPEN' | 'IN_REVIEW' | 'RESOLVED' | 'DISMISSED';
  date: string;
}

export interface SponsoredAd {
  id: string;
  title: string;
  advertiserName?: string;
  imageUrl?: string;
  destinationUrl?: string;
  placement: string;
}
