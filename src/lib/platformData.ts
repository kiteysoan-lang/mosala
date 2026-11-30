import type {
  Category,
  City,
  Conversation,
  Job,
  Message,
  Neighborhood,
  Notification,
  ProfessionalProfile,
  Quote,
  Service,
  ServiceRequest,
} from '@/types';
import type { Payment, PlanTier, Currency } from '@/types';
import { supabase } from '@/lib/supabase';

function client() {
  if (!supabase) throw new Error('Supabase n’est pas configuré.');
  return supabase;
}

async function rows<T>(query: PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<T[]> {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as T[];
}

interface CategoryRow {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  sort_order: number;
}

interface ServiceRow {
  id: string;
  category_id: string;
  name: string;
  slug: string;
}

interface CountryRow { id: string; name: string }
interface ProvinceRow { id: string; country_id: string; name: string }
interface CityRow { id: string; province_id: string; name: string }
interface NeighborhoodRow { id: string; city_id: string; name: string }
interface ProviderRow {
  id: string;
  slug: string;
  display_name: string;
  profession: string;
  bio: string | null;
  provider_type: ProfessionalProfile['providerType'];
  city_id: string | null;
  neighborhood_id: string | null;
  availability: ProfessionalProfile['availability'];
  verification_status: ProfessionalProfile['verification'];
  plan_tier: PlanTier;
  years_experience: number;
  starting_price: number | null;
  starting_currency: Currency | null;
  phone: string | null;
  whatsapp: string | null;
  profile_views: number;
  rating: number;
  reviews_count: number;
  created_at: string;
  photo_url: string | null;
}
interface ProviderCategoryRow { professional_profile_id: string; category_id: string }
interface ProviderServiceRow { professional_profile_id: string; service_id: string }
interface ProviderLocationRow { professional_profile_id: string; city_id: string; neighborhood_id: string | null }
interface PortfolioRow { id: string; professional_profile_id: string; title: string; image_url: string }
interface PlanRow {
  id: string;
  tier: PlanTier;
  name: string;
  price: number;
  currency: Currency;
  billing_period: string;
  features: string[] | null;
  audience: ProfessionalProfile['providerType'];
}

export interface PublicCatalog {
  categories: Category[];
  services: Service[];
  cities: City[];
  neighborhoods: Neighborhood[];
  professionals: ProfessionalProfile[];
  sponsoredAds: import('@/types').SponsoredAd[];
  plans: Array<{
    id: string;
    tier: PlanTier;
    price: number;
    currency: Currency;
    period: string;
    features: string[];
    popular: boolean;
    audience: ProfessionalProfile['providerType'];
  }>;
}

export interface NearbyProviderResult {
  professional_profile_id: string;
}

export interface CategorySuggestion {
  id: string;
  proposed_name: string;
  description: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  admin_note: string | null;
  created_at: string;
}

export async function loadPublicCatalog(): Promise<PublicCatalog> {
  const db = client();
  const [categoryRows, serviceRows, countryRows, provinceRows, cityRows, neighborhoodRows, providerRows, planRows] = await Promise.all([
    rows<CategoryRow>(db.from('categories').select('id,slug,name,description,icon,sort_order').order('sort_order')),
    rows<ServiceRow>(db.from('services').select('id,category_id,name,slug').eq('is_active', true).order('name')),
    rows<CountryRow>(db.from('countries').select('id,name').order('name')),
    rows<ProvinceRow>(db.from('provinces').select('id,country_id,name').order('name')),
    rows<CityRow>(db.from('cities').select('id,province_id,name').order('name')),
    rows<NeighborhoodRow>(db.from('neighborhoods').select('id,city_id,name').order('name')),
    rows<ProviderRow>(db.from('professional_profiles').select('id,slug,display_name,profession,bio,provider_type,city_id,neighborhood_id,availability,verification_status,plan_tier,years_experience,starting_price,starting_currency,phone,whatsapp,profile_views,rating,reviews_count,created_at,photo_url').eq('published', true).order('rating', { ascending: false })),
    rows<PlanRow>(db.from('subscription_plans').select('id,tier,name,price,currency,billing_period,features,audience').eq('is_active', true).order('price')),
  ]);

  const providerIds = providerRows.map((provider) => provider.id);
  const [providerCategoryRows, providerServiceRows, providerLocationRows, portfolioRows, sponsoredRows] = providerIds.length
    ? await Promise.all([
      rows<ProviderCategoryRow>(db.from('professional_categories').select('professional_profile_id,category_id').in('professional_profile_id', providerIds)),
      rows<ProviderServiceRow>(db.from('professional_services').select('professional_profile_id,service_id').in('professional_profile_id', providerIds)),
      rows<ProviderLocationRow>(db.from('professional_locations').select('professional_profile_id,city_id,neighborhood_id').in('professional_profile_id', providerIds)),
      rows<PortfolioRow>(db.from('portfolio_items').select('id,professional_profile_id,title,image_url').in('professional_profile_id', providerIds).order('sort_order')),
      rows<{
        id: string;
        professional_profile_id: string;
        placement: string;
        title: string | null;
        image_url: string | null;
        destination_url: string | null;
        advertiser_name: string | null;
      }>(db.from('sponsored_listings')
        .select('id,professional_profile_id,placement,title,image_url,destination_url,advertiser_name')
        .eq('is_active', true)
        .lte('starts_at', new Date().toISOString())
        .gte('ends_at', new Date().toISOString())
        .in('professional_profile_id', providerIds)),
    ])
    : [[], [], [], [], []] as [ProviderCategoryRow[], ProviderServiceRow[], ProviderLocationRow[], PortfolioRow[], Array<{ id: string; professional_profile_id: string; placement: string; title: string | null; image_url: string | null; destination_url: string | null; advertiser_name: string | null }>];
  const sponsoredProviderIds = new Set(sponsoredRows.map((listing) => listing.professional_profile_id));

  const provincesById = new Map(provinceRows.map((province) => [province.id, province]));
  const countriesById = new Map(countryRows.map((country) => [country.id, country]));
  const cities: City[] = cityRows.map((city) => {
    const province = provincesById.get(city.province_id);
    const country = province ? countriesById.get(province.country_id) : undefined;
    return { id: city.id, name: city.name, province: province?.name ?? '', country: country?.name ?? '' };
  });
  const citiesById = new Map(cities.map((city) => [city.id, city]));
  const servicesById = new Map(serviceRows.map((service) => [service.id, service]));

  const professionals: ProfessionalProfile[] = providerRows.map((provider) => {
    const categoryIds = providerCategoryRows
      .filter((row) => row.professional_profile_id === provider.id)
      .map((row) => row.category_id);
    const profileServices = providerServiceRows
      .filter((row) => row.professional_profile_id === provider.id)
      .map((row) => servicesById.get(row.service_id))
      .filter((service): service is ServiceRow => !!service);
    const locations = providerLocationRows
      .filter((row) => row.professional_profile_id === provider.id)
      .map((row) => row.city_id);
    if (provider.city_id) locations.unshift(provider.city_id);
    const areas = [...new Set(locations)].map((id) => citiesById.get(id)?.name).filter((name): name is string => !!name);

    return {
      id: provider.id,
      slug: provider.slug,
      displayName: provider.display_name,
      photo: provider.photo_url ?? undefined,
      profession: provider.profession,
      bio: provider.bio ?? '',
      categoryIds,
      skills: profileServices.map((service) => service.name),
      yearsExperience: provider.years_experience,
      cityId: provider.city_id ?? '',
      cityName: provider.city_id ? citiesById.get(provider.city_id)?.name : undefined,
      neighborhoodId: provider.neighborhood_id ?? undefined,
      neighborhoodName: provider.neighborhood_id ? neighborhoodRows.find((row) => row.id === provider.neighborhood_id)?.name : undefined,
      serviceAreas: areas,
      availability: provider.availability,
      verification: provider.verification_status,
      providerType: provider.provider_type,
      plan: provider.plan_tier,
      sponsored: sponsoredProviderIds.has(provider.id),
      rating: Number(provider.rating),
      reviewsCount: provider.reviews_count,
      startingPrice: provider.starting_price !== null && provider.starting_currency
        ? { amount: Number(provider.starting_price), currency: provider.starting_currency }
        : undefined,
      phone: provider.phone ?? undefined,
      whatsapp: provider.whatsapp ?? undefined,
      portfolio: portfolioRows
        .filter((item) => item.professional_profile_id === provider.id)
        .map((item) => ({ id: item.id, title: item.title, imageUrl: item.image_url })),
      profileViews: provider.profile_views,
      joinedAt: provider.created_at.slice(0, 10),
    };
  });

  const categoryServices = new Map<string, number>();
  for (const service of serviceRows) categoryServices.set(service.category_id, (categoryServices.get(service.category_id) ?? 0) + 1);
  const categories: Category[] = categoryRows.map((category) => ({
    id: category.id,
    slug: category.slug,
    name: category.name,
    description: category.description ?? '',
    icon: category.icon ?? 'Wrench',
    servicesCount: categoryServices.get(category.id) ?? 0,
  }));
  const services: Service[] = serviceRows.map((service) => ({
    id: service.id,
    categoryId: service.category_id,
    name: service.name,
    slug: service.slug,
  }));
  const neighborhoods: Neighborhood[] = neighborhoodRows.map((neighborhood) => ({
    id: neighborhood.id,
    cityId: neighborhood.city_id,
    name: neighborhood.name,
  }));
  const sponsoredAds = sponsoredRows
    .filter((listing) => listing.placement === 'ACCUEIL')
    .map((listing) => ({
      id: listing.id,
      title: listing.title ?? 'Annonce sponsorisée',
      advertiserName: listing.advertiser_name ?? undefined,
      imageUrl: listing.image_url ?? undefined,
      destinationUrl: listing.destination_url ?? undefined,
      placement: listing.placement,
    }));

  return {
    categories,
    services,
    cities,
    neighborhoods,
    professionals,
    sponsoredAds,
    plans: planRows.map((plan) => ({
      id: plan.id,
      tier: plan.tier,
      price: Number(plan.price),
      currency: plan.currency,
      period: plan.billing_period,
      features: plan.features ?? [],
      popular: plan.tier === 'PREMIUM',
      audience: plan.audience,
    })),
  };
}

export async function loadNearbyProviders(latitude: number, longitude: number): Promise<NearbyProviderResult[]> {
  const { data, error } = await client().rpc('search_nearby_providers', {
    p_lat: latitude,
    p_lon: longitude,
    p_limit: 100,
  });
  if (error) throw new Error(error.message);
  return (data ?? []) as NearbyProviderResult[];
}

export async function findNearestCity(latitude: number, longitude: number) {
  const { data, error } = await client().rpc('find_nearest_city', {
    p_lat: latitude,
    p_lon: longitude,
  });
  if (error) throw new Error(error.message);
  const cities = (data ?? []) as Array<{ city_id: string; city_name: string }>;
  return cities[0] ?? null;
}

export async function loadReviews(professionalProfileId: string) {
  const db = client();
  return rows<Array<{
    id: string;
    rating: number;
    comment: string | null;
    reply: string | null;
    created_at: string;
    professional_profile_id: string;
    author_id: string;
    job_id: string;
  }>[number]>(
    db.from('reviews').select('id,rating,comment,reply,created_at,professional_profile_id,author_id,job_id')
      .eq('professional_profile_id', professionalProfileId).order('created_at', { ascending: false })
  );
}

export async function loadSubscriptionPlans() {
  const db = client();
  return rows<PlanRow>(db.from('subscription_plans').select('id,tier,name,price,currency,billing_period,features,audience').eq('is_active', true).order('price'));
}

export async function loadClientRequests(userId: string): Promise<ServiceRequest[]> {
  const db = client();
  const raw = await rows<{
    id: string; reference: string; title: string; description: string; category_id: string; service_id: string;
    city_id: string; neighborhood_id: string | null; budget_min: number | null; budget_max: number | null;
    budget_currency: Currency | null; status: ServiceRequest['status']; created_at: string; desired_date: string | null;
  }>(db.from('service_requests').select('id,reference,title,description,category_id,service_id,city_id,neighborhood_id,budget_min,budget_max,budget_currency,status,created_at,desired_date').eq('client_id', userId).order('created_at', { ascending: false }));
  if (!raw.length) return [];

  const [categoryRows, serviceRows, cityRows, neighborhoodRows, quoteRows] = await Promise.all([
    rows<CategoryRow>(db.from('categories').select('id,name,slug,description,icon,sort_order').in('id', raw.map((request) => request.category_id))),
    rows<ServiceRow>(db.from('services').select('id,category_id,name,slug').in('id', raw.map((request) => request.service_id))),
    rows<{ id: string; name: string }>(db.from('cities').select('id,name').in('id', raw.map((request) => request.city_id))),
    rows<{ id: string; name: string }>(db.from('neighborhoods').select('id,name').in('id', raw.map((request) => request.neighborhood_id).filter((id): id is string => !!id))),
    rows<{ request_id: string }>(db.from('quotes').select('request_id').in('request_id', raw.map((request) => request.id))),
  ]);
  const categoryMap = new Map(categoryRows.map((row) => [row.id, row.name]));
  const serviceMap = new Map(serviceRows.map((row) => [row.id, row.name]));
  const cityMap = new Map(cityRows.map((row) => [row.id, row.name]));
  const neighborhoodMap = new Map(neighborhoodRows.map((row) => [row.id, row.name]));

  return raw.map((request) => ({
    id: request.id,
    reference: request.reference,
    title: request.title,
    description: request.description,
    categoryName: categoryMap.get(request.category_id) ?? '',
    serviceName: serviceMap.get(request.service_id) ?? '',
    cityName: cityMap.get(request.city_id) ?? '',
    neighborhoodName: request.neighborhood_id ? neighborhoodMap.get(request.neighborhood_id) : undefined,
    budget: request.budget_currency ? {
      min: request.budget_min ? Number(request.budget_min) : undefined,
      max: request.budget_max ? Number(request.budget_max) : undefined,
      currency: request.budget_currency,
    } : undefined,
    status: request.status,
    clientName: 'Vous',
    createdAt: request.created_at.slice(0, 10),
    recipientsCount: 0,
    responsesCount: quoteRows.filter((quote) => quote.request_id === request.id).length,
    desiredDate: request.desired_date ?? undefined,
  }));
}

export async function createServiceRequest(input: {
  userId: string;
  categoryId: string;
  serviceId: string;
  cityId: string;
  neighborhoodId?: string;
  title: string;
  description: string;
  budgetMin?: number;
  budgetMax?: number;
  currency?: Currency;
  desiredDate?: string;
  placeType: string;
  addressNote?: string;
}) {
  const db = client();
  const reference = `DEM-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const { data, error } = await db.from('service_requests').insert({
    reference,
    client_id: input.userId,
    category_id: input.categoryId,
    service_id: input.serviceId,
    city_id: input.cityId,
    neighborhood_id: input.neighborhoodId || null,
    title: input.title,
    description: input.description,
    budget_min: input.budgetMin ?? null,
    budget_max: input.budgetMax ?? null,
    budget_currency: input.currency ?? null,
    desired_date: input.desiredDate || null,
    place_type: input.placeType,
    address_note: input.addressNote || null,
  }).select('id,reference').single();
  if (error) throw new Error(error.message);
  return data;
}

export async function loadUserProfile(userId: string) {
  const db = client();
  const { data, error } = await db.from('profiles').select('id,email,first_name,last_name,phone,avatar_url,is_active,created_at').eq('id', userId).single();
  if (error) throw new Error(error.message);
  return data;
}

export async function saveUserProfile(userId: string, profile: { first_name: string; last_name: string; phone: string }) {
  const db = client();
  const { error } = await db.from('profiles').update(profile).eq('id', userId);
  if (error) throw new Error(error.message);
}

export async function loadUserNotifications(userId: string): Promise<Notification[]> {
  const db = client();
  const notificationRows = await rows<{
    id: string; type: string; title: string; content: string | null; read: boolean; created_at: string; link: string | null;
  }>(db.from('notifications').select('id,type,title,content,read,created_at,link').eq('user_id', userId).order('created_at', { ascending: false }));
  return notificationRows.map((notification) => ({
    id: notification.id,
    type: notification.type,
    title: notification.title,
    content: notification.content ?? '',
    read: notification.read,
    createdAt: notification.created_at,
    link: notification.link ?? undefined,
  }));
}

export async function loadNotificationPreferences(userId: string) {
  const { data, error } = await client().from('notification_preferences')
    .select('internal_enabled,email_enabled,whatsapp_enabled').eq('user_id', userId).maybeSingle();
  if (error) throw new Error(error.message);
  return data ?? { internal_enabled: true, email_enabled: true, whatsapp_enabled: false };
}

export async function saveNotificationPreferences(userId: string, preferences: {
  internal_enabled: boolean;
  email_enabled: boolean;
  whatsapp_enabled: boolean;
}) {
  const { error } = await client().from('notification_preferences').upsert({ user_id: userId, ...preferences });
  if (error) throw new Error(error.message);
}

export async function loadReviewsByAuthor(userId: string) {
  const db = client();
  const reviews = await rows<{
    id: string; job_id: string; professional_profile_id: string; rating: number; comment: string | null;
    reply: string | null; created_at: string;
  }>(db.from('reviews').select('id,job_id,professional_profile_id,rating,comment,reply,created_at').eq('author_id', userId).order('created_at', { ascending: false }));
  if (!reviews.length) return [];
  const jobRows = await rows<{ id: string; request_id: string; reference: string }>(
    db.from('jobs').select('id,request_id,reference').in('id', reviews.map((review) => review.job_id))
  );
  const requests = jobRows.length
    ? await rows<{ id: string; title: string }>(db.from('service_requests').select('id,title').in('id', jobRows.map((job) => job.request_id)))
    : [];
  const requestMap = new Map(requests.map((request) => [request.id, request.title]));
  const jobMap = new Map(jobRows.map((job) => [job.id, job]));
  return reviews.map((review) => {
    const job = jobMap.get(review.job_id);
    return {
      id: review.id,
      jobId: review.job_id,
      authorName: 'Vous',
      rating: review.rating,
      comment: review.comment ?? '',
      date: review.created_at.slice(0, 10),
      reply: review.reply ?? undefined,
      jobTitle: job ? requestMap.get(job.request_id) ?? job.reference : '',
    };
  });
}

export async function markNotificationRead(notificationId: string, userId: string) {
  const { error } = await client().from('notifications').update({ read: true }).eq('id', notificationId).eq('user_id', userId);
  if (error) throw new Error(error.message);
}

export async function loadClientQuotes(userId: string): Promise<Quote[]> {
  const db = client();
  const quoteRows = await rows<{
    id: string; reference: string; request_id: string; labor: number; materials: number; extra_fees: number;
    total: number; currency: Currency; status: Quote['status']; expires_at: string | null; created_at: string;
    conditions: string | null; professional_profile_id: string;
  }>(db.from('quotes').select('id,reference,request_id,labor,materials,extra_fees,total,currency,status,expires_at,created_at,conditions,professional_profile_id').order('created_at', { ascending: false }));
  if (!quoteRows.length) return [];
  const requestIds = [...new Set(quoteRows.map((quote) => quote.request_id))];
  const profileIds = [...new Set(quoteRows.map((quote) => quote.professional_profile_id))];
  const [requests, providers] = await Promise.all([
    rows<{ id: string; title: string; client_id: string }>(db.from('service_requests').select('id,title,client_id').in('id', requestIds).eq('client_id', userId)),
    rows<{ id: string; display_name: string }>(db.from('professional_profiles').select('id,display_name').in('id', profileIds)),
  ]);
  const allowedRequestIds = new Set(requests.map((request) => request.id));
  const requestMap = new Map(requests.map((request) => [request.id, request.title]));
  const providerMap = new Map(providers.map((provider) => [provider.id, provider.display_name]));
  return quoteRows.filter((quote) => allowedRequestIds.has(quote.request_id)).map((quote) => ({
    id: quote.id, reference: quote.reference, requestId: quote.request_id,
    requestTitle: requestMap.get(quote.request_id) ?? '', providerName: providerMap.get(quote.professional_profile_id) ?? '',
    clientName: 'Vous', labor: Number(quote.labor), materials: Number(quote.materials), extraFees: Number(quote.extra_fees),
    total: Number(quote.total), currency: quote.currency, status: quote.status,
    expiresAt: quote.expires_at?.slice(0, 10) ?? '', createdAt: quote.created_at.slice(0, 10), conditions: quote.conditions ?? undefined,
  }));
}

export async function respondToQuote(quoteId: string, status: 'ACCEPTED' | 'REJECTED') {
  const { data, error } = await client().rpc('respond_to_quote', { p_quote_id: quoteId, p_status: status });
  if (error) throw new Error(error.message);
  return data;
}

export async function loadUserJobs(userId: string): Promise<Job[]> {
  const db = client();
  const providerProfile = await loadProviderProfile(userId);
  let jobsQuery = db.from('jobs').select('id,reference,request_id,professional_profile_id,status,amount,currency,started_at,completed_at,client_id').order('created_at', { ascending: false });
  jobsQuery = providerProfile
    ? jobsQuery.or(`client_id.eq.${userId},professional_profile_id.eq.${providerProfile.id}`)
    : jobsQuery.eq('client_id', userId);
  const jobRows = await rows<{
    id: string; reference: string; request_id: string; professional_profile_id: string; status: Job['status'];
    amount: number; currency: Currency; started_at: string | null; completed_at: string | null; client_id: string;
  }>(jobsQuery);
  if (!jobRows.length) return [];
  const [requestRows, providerRows, confirmationRows] = await Promise.all([
    rows<{ id: string; title: string }>(db.from('service_requests').select('id,title').in('id', jobRows.map((job) => job.request_id))),
    rows<{ id: string; display_name: string }>(db.from('professional_profiles').select('id,display_name').in('id', jobRows.map((job) => job.professional_profile_id))),
    rows<{ job_id: string; confirmer_role: string }>(db.from('job_confirmations').select('job_id,confirmer_role').in('job_id', jobRows.map((job) => job.id))),
  ]);
  const requestMap = new Map(requestRows.map((row) => [row.id, row.title]));
  const providerMap = new Map(providerRows.map((row) => [row.id, row.display_name]));
  return jobRows.map((job) => ({
    id: job.id, reference: job.reference, title: requestMap.get(job.request_id) ?? '',
    providerName: providerMap.get(job.professional_profile_id) ?? '', clientName: 'Vous', status: job.status,
    clientConfirmed: confirmationRows.some((confirmation) => confirmation.job_id === job.id && confirmation.confirmer_role === 'CLIENT'),
    providerConfirmed: confirmationRows.some((confirmation) => confirmation.job_id === job.id && confirmation.confirmer_role === 'PROVIDER'),
    startedAt: job.started_at ?? undefined, completedAt: job.completed_at ?? undefined,
    amount: Number(job.amount), currency: job.currency,
  }));
}

export async function confirmJob(jobId: string) {
  const { error } = await client().rpc('confirm_job', { p_job_id: jobId });
  if (error) throw new Error(error.message);
}

export async function startConversation(requestId: string, quoteId?: string) {
  const { data, error } = await client().rpc('start_conversation', {
    p_request_id: requestId,
    p_quote_id: quoteId ?? null,
  });
  if (error) throw new Error(error.message);
  if (typeof data !== 'string') throw new Error('Supabase n’a pas retourné la conversation créée.');
  return data;
}

export async function createReviewForJob(userId: string, jobId: string, rating: number, comment: string) {
  const db = client();
  const { data: job, error: jobError } = await db.from('jobs')
    .select('professional_profile_id,status').eq('id', jobId).eq('client_id', userId).maybeSingle();
  if (jobError) throw new Error(jobError.message);
  if (!job || job.status !== 'COMPLETED') throw new Error('Seules les prestations terminées peuvent recevoir un avis.');
  const { error } = await db.from('reviews').insert({
    job_id: jobId,
    author_id: userId,
    professional_profile_id: job.professional_profile_id,
    rating,
    comment: comment.trim() || null,
  });
  if (error) throw new Error(error.message);
}

export async function loadCompletedJobsNeedingReview(userId: string) {
  const db = client();
  const jobs = await rows<{ id: string; request_id: string; professional_profile_id: string }>(
    db.from('jobs').select('id,request_id,professional_profile_id')
      .eq('client_id', userId).eq('status', 'COMPLETED').order('completed_at', { ascending: false })
  );
  if (!jobs.length) return [];
  const existingReviews = await rows<{ job_id: string }>(
    db.from('reviews').select('job_id').eq('author_id', userId).in('job_id', jobs.map((job) => job.id))
  );
  const reviewedJobIds = new Set(existingReviews.map((review) => review.job_id));
  const pendingJobs = jobs.filter((job) => !reviewedJobIds.has(job.id));
  if (!pendingJobs.length) return [];
  const [requests, providers] = await Promise.all([
    rows<{ id: string; title: string }>(db.from('service_requests').select('id,title').in('id', [...new Set(pendingJobs.map((job) => job.request_id))])),
    rows<{ id: string; display_name: string }>(db.from('professional_profiles').select('id,display_name').in('id', [...new Set(pendingJobs.map((job) => job.professional_profile_id))])),
  ]);
  const requestMap = new Map(requests.map((request) => [request.id, request.title]));
  const providerMap = new Map(providers.map((provider) => [provider.id, provider.display_name]));
  return pendingJobs.map((job) => ({
    id: job.id,
    title: requestMap.get(job.request_id) ?? '',
    providerName: providerMap.get(job.professional_profile_id) ?? 'Prestataire',
  }));
}

export async function loadFavorites(userId: string): Promise<ProfessionalProfile[]> {
  const db = client();
  const favorites = await rows<{ professional_profile_id: string }>(db.from('favorites').select('professional_profile_id').eq('user_id', userId));
  if (!favorites.length) return [];
  const catalog = await loadPublicCatalog();
  const ids = new Set(favorites.map((favorite) => favorite.professional_profile_id));
  return catalog.professionals.filter((professional) => ids.has(professional.id));
}

export async function toggleFavorite(userId: string, professionalId: string, isFavorite: boolean) {
  const db = client();
  const result = isFavorite
    ? await db.from('favorites').delete().eq('user_id', userId).eq('professional_profile_id', professionalId)
    : await db.from('favorites').insert({ user_id: userId, professional_profile_id: professionalId });
  if (result.error) throw new Error(result.error.message);
}

export async function loadFavoriteStatus(userId: string, professionalId: string): Promise<boolean> {
  const { data, error } = await client().from('favorites').select('professional_profile_id')
    .eq('user_id', userId).eq('professional_profile_id', professionalId).maybeSingle();
  if (error) throw new Error(error.message);
  return Boolean(data);
}

export async function loadClientConversations(userId: string): Promise<{ conversations: Conversation[]; messages: Message[] }> {
  const db = client();
  const memberships = await rows<{ conversation_id: string }>(db.from('conversation_participants').select('conversation_id').eq('user_id', userId));
  if (!memberships.length) return { conversations: [], messages: [] };
  const ids = memberships.map((membership) => membership.conversation_id);
  const [conversationRows, participantRows, messageRows] = await Promise.all([
    rows<{ id: string; subject_request_id: string | null; created_at: string }>(db.from('conversations').select('id,subject_request_id,created_at').in('id', ids).order('created_at', { ascending: false })),
    rows<{ conversation_id: string; user_id: string }>(db.from('conversation_participants').select('conversation_id,user_id').in('conversation_id', ids).neq('user_id', userId)),
    rows<{ id: string; conversation_id: string; sender_id: string; text: string; created_at: string }>(db.from('messages').select('id,conversation_id,sender_id,text,created_at').in('conversation_id', ids).order('created_at')),
  ]);
  const otherUserIds = [...new Set(participantRows.map((participant) => participant.user_id))];
  const [otherProfiles, professionalProfiles] = otherUserIds.length
    ? await Promise.all([
      rows<{ id: string; first_name: string | null; last_name: string | null }>(db.from('profiles').select('id,first_name,last_name').in('id', otherUserIds)),
      rows<{ user_id: string; display_name: string }>(db.from('professional_profiles').select('user_id,display_name').in('user_id', otherUserIds)),
    ])
    : [[], []] as [{ id: string; first_name: string | null; last_name: string | null }[], { user_id: string; display_name: string }[]];
  const nameById = new Map(otherProfiles.map((profile) => [profile.id, [profile.first_name, profile.last_name].filter(Boolean).join(' ')]));
  for (const profile of professionalProfiles) nameById.set(profile.user_id, profile.display_name);
  const lastMessageByConversation = new Map<string, typeof messageRows[number]>();
  for (const message of messageRows) lastMessageByConversation.set(message.conversation_id, message);
  return {
    conversations: conversationRows.map((conversation) => {
      const message = lastMessageByConversation.get(conversation.id);
      const participantId = participantRows.find((participant) => participant.conversation_id === conversation.id)?.user_id;
      return {
        id: conversation.id,
        participantName: participantId ? nameById.get(participantId) || 'Utilisateur MOSALA' : 'Conversation',
        participantRole: 'client',
        lastMessage: message?.text ?? '',
        lastMessageAt: message?.created_at ?? conversation.created_at,
        unread: 0,
        relatedRequest: conversation.subject_request_id ?? undefined,
      };
    }),
    messages: messageRows.map((message) => ({
      id: message.id,
      conversationId: message.conversation_id,
      sender: message.sender_id === userId ? 'me' : 'them',
      text: message.text,
      sentAt: message.created_at,
    })),
  };
}

export async function sendMessage(conversationId: string, senderId: string, text: string) {
  const { error } = await client().from('messages').insert({
    conversation_id: conversationId,
    sender_id: senderId,
    text: text.trim(),
  });
  if (error) throw new Error(error.message);
}

export async function createContactMessage(input: { name: string; email: string; subject: string; message: string }) {
  const { error } = await client().from('contact_messages').insert(input);
  if (error) throw new Error(error.message);
}

export async function loadContactMessages() {
  return rows<{
    id: string; name: string; email: string; subject: string; message: string;
    status: 'OPEN' | 'IN_REVIEW' | 'RESOLVED'; created_at: string;
  }>(client().from('contact_messages').select('id,name,email,subject,message,status,created_at').order('created_at', { ascending: false }));
}

export async function updateContactMessageStatus(id: string, status: 'IN_REVIEW' | 'RESOLVED') {
  const { error } = await client().from('contact_messages').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function markJobConfirmation(jobId: string) {
  return confirmJob(jobId);
}

export async function loadProviderProfile(userId: string) {
  const db = client();
  const { data, error } = await db.from('professional_profiles').select('*').eq('user_id', userId).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function loadProviderLocationSharing(userId: string) {
  const db = client();
  const { data: profile, error: profileError } = await db.from('professional_profiles').select('id').eq('user_id', userId).maybeSingle();
  if (profileError) throw new Error(profileError.message);
  if (!profile) return false;
  const locations = await rows<{ professional_profile_id: string }>(
    db.from('professional_private_locations').select('professional_profile_id').eq('professional_profile_id', profile.id)
  );
  return locations.length > 0;
}

async function syncProviderCategories(profileId: string, categoryIds: Set<string>) {
  const db = client();
  const existingCategories = await rows<{ category_id: string }>(
    db.from('professional_categories').select('category_id').eq('professional_profile_id', profileId)
  );
  const existingIds = new Set(existingCategories.map((category) => category.category_id));
  const additions = [...categoryIds].filter((categoryId) => !existingIds.has(categoryId));
  if (additions.length) {
    const { error } = await db.from('professional_categories').insert(
      additions.map((category_id) => ({ professional_profile_id: profileId, category_id }))
    );
    if (error) throw new Error(error.message);
  }
  const removals = [...existingIds].filter((categoryId) => !categoryIds.has(categoryId));
  if (removals.length) {
    const { error } = await db.from('professional_categories').delete()
      .eq('professional_profile_id', profileId).in('category_id', removals);
    if (error) throw new Error(error.message);
  }
}

export async function saveProviderProfile(userId: string, profile: {
  slug: string;
  display_name: string;
  profession: string;
  primary_category_id: string | null;
  bio: string;
  provider_type: ProfessionalProfile['providerType'];
  city_id: string | null;
  neighborhood_id: string | null;
  years_experience: number;
  availability: ProfessionalProfile['availability'];
  phone: string | null;
  whatsapp: string | null;
  photo_url: string | null;
  service_city_ids?: string[];
}) {
  const db = client();
  const { service_city_ids: serviceCityIds, ...profileData } = profile;
  const { data: existing, error: existingError } = await db.from('professional_profiles').select('id').eq('user_id', userId).maybeSingle();
  if (existingError) throw new Error(existingError.message);
  let profileId: string | undefined = existing?.id;
  if (existing) {
    const { error } = await db.from('professional_profiles').update(profileData).eq('user_id', userId);
    if (error) throw new Error(error.message);
  } else {
    const { data, error } = await db.from('professional_profiles').insert({ ...profileData, user_id: userId }).select('id').single();
    if (error) throw new Error(error.message);
    profileId = data.id;
  }
  if (!profileId) throw new Error('Impossible de retrouver le profil professionnel enregistré.');

  const serviceAssignments = await rows<{ service_id: string }>(
    db.from('professional_services').select('service_id').eq('professional_profile_id', profileId)
  );
  const serviceCategories = serviceAssignments.length
    ? await rows<{ category_id: string }>(
      db.from('services').select('category_id').in('id', serviceAssignments.map((assignment) => assignment.service_id))
    )
    : [];
  const categories = new Set(serviceCategories.map((service) => service.category_id));
  if (profile.primary_category_id) categories.add(profile.primary_category_id);
  await syncProviderCategories(profileId, categories);

  if (serviceCityIds) {
    const cityIds = [...new Set(serviceCityIds.filter(Boolean))];
    const existingLocations = await rows<{ city_id: string; neighborhood_id: string | null }>(
      db.from('professional_locations').select('city_id,neighborhood_id').eq('professional_profile_id', profileId)
    );
    const existingCityIds = new Set(existingLocations.map((location) => location.city_id));
    const removedCityIds = [...existingCityIds].filter((cityId) => !cityIds.includes(cityId));
    if (removedCityIds.length) {
      const { error } = await db.from('professional_locations').delete()
        .eq('professional_profile_id', profileId).in('city_id', removedCityIds);
      if (error) throw new Error(error.message);
    }

    const addedCityIds = cityIds.filter((cityId) => !existingCityIds.has(cityId));
    if (addedCityIds.length) {
      const { error } = await db.from('professional_locations').insert(addedCityIds.map((city_id) => ({
        professional_profile_id: profileId,
        city_id,
        neighborhood_id: null,
      })));
      if (error) throw new Error(error.message);
    }
  }
}

export async function loadProviderServiceCities(userId: string) {
  const db = client();
  const profile = await loadProviderProfile(userId);
  if (!profile) return [];
  const locations = await rows<{ city_id: string }>(
    db.from('professional_locations').select('city_id').eq('professional_profile_id', profile.id)
  );
  return [...new Set(locations.map((location) => location.city_id))];
}

export async function setProviderLocationSharing(
  userId: string,
  coordinates: { latitude: number; longitude: number } | null,
) {
  const db = client();
  const { data: profile, error: profileError } = await db.from('professional_profiles').select('id').eq('user_id', userId).maybeSingle();
  if (profileError) throw new Error(profileError.message);
  if (!profile) throw new Error('Créez votre profil professionnel avant d’activer la proximité.');

  if (coordinates) {
    const { error } = await db.from('professional_private_locations').upsert({
      professional_profile_id: profile.id,
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'professional_profile_id' });
    if (error) throw new Error(error.message);
  } else {
    const { error } = await db.from('professional_private_locations').delete().eq('professional_profile_id', profile.id);
    if (error) throw new Error(error.message);
  }
}

export async function saveProviderRates(userId: string, startingPrice: number | null, currency: Currency) {
  const { error } = await client().from('professional_profiles').update({
    starting_price: startingPrice,
    starting_currency: startingPrice === null ? null : currency,
  }).eq('user_id', userId);
  if (error) throw new Error(error.message);
}

export async function replyToReview(reviewId: string, reply: string) {
  const { error } = await client().rpc('reply_to_review', { p_review_id: reviewId, p_reply: reply });
  if (error) throw new Error(error.message);
}

export async function loadProviderServices(userId: string) {
  const db = client();
  const profile = await loadProviderProfile(userId);
  if (!profile) return { profileId: null, services: [], selectedIds: [] as string[] };
  const [serviceRows, assignments] = await Promise.all([
    rows<ServiceRow>(db.from('services').select('id,category_id,name,slug').eq('is_active', true).order('name')),
    rows<{ service_id: string }>(db.from('professional_services').select('service_id').eq('professional_profile_id', profile.id)),
  ]);
  return { profileId: profile.id, services: serviceRows, selectedIds: assignments.map((assignment) => assignment.service_id) };
}

export async function saveProviderServices(profileId: string, serviceIds: string[]) {
  const db = client();
  const existing = await rows<{ service_id: string }>(
    db.from('professional_services').select('service_id').eq('professional_profile_id', profileId)
  );
  const existingIds = new Set(existing.map((assignment) => assignment.service_id));
  const requestedIds = new Set(serviceIds);
  const additions = serviceIds.filter((serviceId) => !existingIds.has(serviceId));
  if (additions.length) {
    const { error } = await db.from('professional_services').insert(
      additions.map((serviceId) => ({ professional_profile_id: profileId, service_id: serviceId }))
    );
    if (error) throw new Error(error.message);
  }
  const removals = [...existingIds].filter((serviceId) => !requestedIds.has(serviceId));
  if (removals.length) {
    const { error } = await db.from('professional_services').delete()
      .eq('professional_profile_id', profileId).in('service_id', removals);
    if (error) throw new Error(error.message);
  }

  const categories = serviceIds.length
    ? await rows<{ category_id: string }>(db.from('services').select('category_id').in('id', serviceIds))
    : [];
  const requestedCategoryIds = new Set(categories.map((service) => service.category_id));
  const primaryCategory = await rows<{ primary_category_id: string | null }>(
    db.from('professional_profiles').select('primary_category_id').eq('id', profileId)
  );
  if (primaryCategory[0]?.primary_category_id) requestedCategoryIds.add(primaryCategory[0].primary_category_id);
  await syncProviderCategories(profileId, requestedCategoryIds);
}

export async function loadProviderPortfolio(userId: string) {
  const db = client();
  const profile = await loadProviderProfile(userId);
  if (!profile) return [];
  return rows<PortfolioRow>(
    db.from('portfolio_items').select('id,professional_profile_id,title,image_url').eq('professional_profile_id', profile.id).order('sort_order')
  );
}

export async function addPortfolioItem(userId: string, input: { title: string; imageUrl: string }) {
  const db = client();
  const profile = await loadProviderProfile(userId);
  if (!profile) throw new Error('Créez votre profil professionnel avant d’ajouter des réalisations.');
  const { error } = await db.from('portfolio_items').insert({
    professional_profile_id: profile.id,
    title: input.title,
    image_url: input.imageUrl,
  });
  if (error) throw new Error(error.message);
}

export async function deletePortfolioItem(profileId: string, itemId: string) {
  const { error } = await client().from('portfolio_items').delete().eq('id', itemId).eq('professional_profile_id', profileId);
  if (error) throw new Error(error.message);
}

export async function loadProviderSubscription(userId: string) {
  const db = client();
  type Subscription = { id: string; plan_id: string; status: string; starts_at: string | null; expires_at: string | null };
  const [subscriptions, plans, provider] = await Promise.all([
    rows<Subscription>(
      db.from('subscriptions').select('id,plan_id,status,starts_at,expires_at').eq('user_id', userId).order('created_at', { ascending: false })
    ),
    loadSubscriptionPlans(),
    rows<{
      provider_type: ProfessionalProfile['providerType'];
      company_trial_started_at: string | null;
      company_trial_ends_at: string | null;
    }>(db.from('professional_profiles').select('provider_type,company_trial_started_at,company_trial_ends_at').eq('user_id', userId).limit(1)),
  ]);
  const providerType = provider[0]?.provider_type ?? 'INDIVIDUAL';
  const providerPlans = plans.filter((plan) => plan.audience === providerType);
  const planMap = new Map(providerPlans.map((plan) => [plan.id, plan]));
  const current: Subscription | null = subscriptions.length ? subscriptions[0] : null;
  return {
    current,
    providerType,
    companyTrialStartedAt: provider[0]?.company_trial_started_at ?? null,
    companyTrialEndsAt: provider[0]?.company_trial_ends_at ?? null,
    plans: providerPlans.map((plan) => ({
      id: plan.id,
      tier: plan.tier,
      name: plan.name,
      price: Number(plan.price),
      currency: plan.currency,
      period: plan.billing_period,
      features: plan.features ?? [],
      popular: plan.tier === 'PREMIUM',
      audience: plan.audience,
      selected: subscriptions.some((subscription) => subscription.plan_id === plan.id && subscription.status === 'ACTIVE'),
      pending: subscriptions.some((subscription) => subscription.plan_id === plan.id && subscription.status === 'PENDING'),
    })),
    currentPlan: subscriptions[0] ? planMap.get(subscriptions[0].plan_id) ?? null : null,
  };
}

export async function requestSubscription(planId: string, method?: string, details?: string) {
  const { error } = await client().rpc('request_subscription', {
    p_plan_id: planId,
    p_method: method ?? null,
    p_payment_details: details ?? null,
  });
  if (error) throw new Error(error.message);
}

export async function loadProviderRequests(userId: string): Promise<ServiceRequest[]> {
  const db = client();
  const profile = await loadProviderProfile(userId);
  if (!profile) return [];
  const recipients = await rows<{ request_id: string; status: ServiceRequest['status'] }>(
    db.from('request_recipients').select('request_id,status').eq('professional_profile_id', profile.id)
  );
  if (!recipients.length) return [];
  const requests = await rows<{
    id: string; reference: string; title: string; description: string; category_id: string; service_id: string;
    city_id: string; neighborhood_id: string | null; budget_min: number | null; budget_max: number | null;
    budget_currency: Currency | null; status: ServiceRequest['status']; created_at: string; desired_date: string | null;
  }>(db.from('service_requests').select('id,reference,title,description,category_id,service_id,city_id,neighborhood_id,budget_min,budget_max,budget_currency,status,created_at,desired_date').in('id', recipients.map((recipient) => recipient.request_id)).order('created_at', { ascending: false }));
  const [categoryRows, serviceRows, cityRows, neighborhoodRows, quoteRows] = await Promise.all([
    rows<CategoryRow>(db.from('categories').select('id,name,slug,description,icon,sort_order').in('id', requests.map((request) => request.category_id))),
    rows<ServiceRow>(db.from('services').select('id,category_id,name,slug').in('id', requests.map((request) => request.service_id))),
    rows<{ id: string; name: string }>(db.from('cities').select('id,name').in('id', requests.map((request) => request.city_id))),
    rows<{ id: string; name: string }>(db.from('neighborhoods').select('id,name').in('id', requests.map((request) => request.neighborhood_id).filter((id): id is string => !!id))),
    rows<{ request_id: string }>(db.from('quotes').select('request_id').in('request_id', requests.map((request) => request.id))),
  ]);
  const recipientStatus = new Map(recipients.map((recipient) => [recipient.request_id, recipient.status]));
  const categoryMap = new Map(categoryRows.map((row) => [row.id, row.name]));
  const serviceMap = new Map(serviceRows.map((row) => [row.id, row.name]));
  const cityMap = new Map(cityRows.map((row) => [row.id, row.name]));
  const neighborhoodMap = new Map(neighborhoodRows.map((row) => [row.id, row.name]));
  return requests.map((request) => ({
    id: request.id, reference: request.reference, title: request.title, description: request.description,
    categoryName: categoryMap.get(request.category_id) ?? '', serviceName: serviceMap.get(request.service_id) ?? '',
    cityName: cityMap.get(request.city_id) ?? '',
    neighborhoodName: request.neighborhood_id ? neighborhoodMap.get(request.neighborhood_id) : undefined,
    budget: request.budget_currency ? { min: request.budget_min ? Number(request.budget_min) : undefined, max: request.budget_max ? Number(request.budget_max) : undefined, currency: request.budget_currency } : undefined,
    status: recipientStatus.get(request.id) ?? request.status, clientName: 'Client MOSALA',
    createdAt: request.created_at.slice(0, 10), recipientsCount: 1,
    responsesCount: quoteRows.filter((quote) => quote.request_id === request.id).length,
    desiredDate: request.desired_date ?? undefined,
  }));
}

export async function createOrUpdateQuote(input: {
  quoteId?: string;
  requestId: string;
  professionalProfileId: string;
  labor: number;
  materials: number;
  extraFees: number;
  currency: Currency;
  conditions: string;
  expiresAt: string;
}) {
  const db = client();
  const total = input.labor + input.materials + input.extraFees;
  const payload = {
    request_id: input.requestId,
    professional_profile_id: input.professionalProfileId,
    labor: input.labor,
    materials: input.materials,
    extra_fees: input.extraFees,
    total,
    currency: input.currency,
    conditions: input.conditions,
    expires_at: input.expiresAt,
    status: 'SENT',
  };
  const query = input.quoteId
    ? db.from('quotes').update(payload).eq('id', input.quoteId)
    : db.from('quotes').insert({
      ...payload,
      reference: `DEV-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    });
  const { error } = await query;
  if (error) throw new Error(error.message);
}

export async function loadProviderQuotes(userId: string): Promise<Quote[]> {
  const db = client();
  const profile = await loadProviderProfile(userId);
  if (!profile) return [];
  const quoteRows = await rows<{
    id: string; reference: string; request_id: string; labor: number; materials: number; extra_fees: number;
    total: number; currency: Currency; status: Quote['status']; expires_at: string | null; created_at: string;
    conditions: string | null;
  }>(db.from('quotes').select('id,reference,request_id,labor,materials,extra_fees,total,currency,status,expires_at,created_at,conditions').eq('professional_profile_id', profile.id).order('created_at', { ascending: false }));
  const requests = quoteRows.length
    ? await rows<{ id: string; title: string }>(db.from('service_requests').select('id,title').in('id', quoteRows.map((quote) => quote.request_id)))
    : [];
  const requestMap = new Map(requests.map((request) => [request.id, request.title]));
  return quoteRows.map((quote) => ({
    id: quote.id, reference: quote.reference, requestId: quote.request_id,
    requestTitle: requestMap.get(quote.request_id) ?? '', providerName: 'Vous', clientName: 'Client MOSALA',
    labor: Number(quote.labor), materials: Number(quote.materials), extraFees: Number(quote.extra_fees),
    total: Number(quote.total), currency: quote.currency, status: quote.status,
    expiresAt: quote.expires_at?.slice(0, 10) ?? '', createdAt: quote.created_at.slice(0, 10), conditions: quote.conditions ?? undefined,
  }));
}

export async function loadReviewsForProvider(userId: string) {
  const profile = await loadProviderProfile(userId);
  if (!profile) return [];
  return loadReviews(profile.id);
}

export async function loadAdminUsers() {
  const db = client();
  const profileRows = await rows<{
    id: string; email: string | null; first_name: string | null; last_name: string | null; is_active: boolean; created_at: string;
  }>(db.from('profiles').select('id,email,first_name,last_name,is_active,created_at').order('created_at', { ascending: false }));
  if (!profileRows.length) return [];
  const roleRows = await rows<{ user_id: string; role: string }>(db.from('user_roles').select('user_id,role').in('user_id', profileRows.map((profile) => profile.id)));
  return profileRows.map((profile) => ({
    id: profile.id,
    name: [profile.first_name, profile.last_name].filter(Boolean).join(' ') || profile.email || 'Utilisateur',
    email: profile.email ?? '',
    role: roleRows.filter((role) => role.user_id === profile.id).map((role) => role.role).join(', ') || 'USER',
    status: profile.is_active ? 'active' : 'suspended',
    joinedAt: profile.created_at.slice(0, 10),
  }));
}

export async function loadAdminUserDetail(userId: string) {
  const db = client();
  const [profiles, roleRows, providerRows] = await Promise.all([
    rows<{
      id: string; email: string | null; first_name: string | null; last_name: string | null;
      phone: string | null; avatar_url: string | null; is_active: boolean; created_at: string;
    }>(db.from('profiles').select('id,email,first_name,last_name,phone,avatar_url,is_active,created_at').eq('id', userId)),
    rows<{ role: string }>(db.from('user_roles').select('role').eq('user_id', userId)),
    rows<{ id: string; display_name: string }>(db.from('professional_profiles').select('id,display_name').eq('user_id', userId)),
  ]);
  const profile = profiles[0];
  if (!profile) return null;
  return {
    ...profile,
    roles: roleRows.map((role) => role.role),
    provider: providerRows[0] ?? null,
  };
}

export async function saveAdminUserDetail(userId: string, profile: {
  first_name: string; last_name: string; phone: string;
}) {
  const { error } = await client().from('profiles').update(profile).eq('id', userId);
  if (error) throw new Error(error.message);
}

export async function loadAdminProviderDetail(profileId: string) {
  const db = client();
  const providerRows = await rows<{
    id: string; user_id: string; slug: string; display_name: string; profession: string; bio: string | null;
    provider_type: ProfessionalProfile['providerType']; city_id: string | null; neighborhood_id: string | null;
    availability: string; verification_status: ProfessionalProfile['verification']; plan_tier: PlanTier;
    years_experience: number; starting_price: number | null; starting_currency: Currency | null;
    phone: string | null; whatsapp: string | null; published: boolean; created_at: string;
  }>(db.from('professional_profiles').select('id,user_id,slug,display_name,profession,bio,provider_type,city_id,neighborhood_id,availability,verification_status,plan_tier,years_experience,starting_price,starting_currency,phone,whatsapp,published,created_at').eq('id', profileId));
  const provider = providerRows[0];
  if (!provider) return null;
  const [profiles, cities] = await Promise.all([
    rows<{
      id: string; email: string | null; first_name: string | null; last_name: string | null;
      phone: string | null; is_active: boolean;
    }>(db.from('profiles').select('id,email,first_name,last_name,phone,is_active').eq('id', provider.user_id)),
    provider.city_id
      ? rows<{ id: string; name: string }>(db.from('cities').select('id,name').eq('id', provider.city_id))
      : Promise.resolve([]),
  ]);
  return {
    ...provider,
    cityName: cities[0]?.name ?? 'Non renseignée',
    account: profiles[0] ?? null,
  };
}

export async function saveAdminProviderDetail(profileId: string, profile: {
  display_name: string; profession: string; bio: string; phone: string; whatsapp: string;
}) {
  const { error } = await client().from('professional_profiles').update(profile).eq('id', profileId);
  if (error) throw new Error(error.message);
}

export async function loadAdminDisputesForUser(userId: string) {
  const db = client();
  const providers = await rows<{ id: string }>(
    db.from('professional_profiles').select('id').eq('user_id', userId)
  );
  const jobs = await Promise.all([
    rows<{
      id: string; reference: string; request_id: string; status: string;
    }>(db.from('jobs').select('id,reference,request_id,status').eq('client_id', userId)),
    providers.length
      ? rows<{
        id: string; reference: string; request_id: string; status: string;
      }>(db.from('jobs').select('id,reference,request_id,status').in('professional_profile_id', providers.map((provider) => provider.id)))
      : Promise.resolve([]),
  ]);
  const jobMap = new Map([...jobs[0], ...jobs[1]].map((job) => [job.id, job]));
  const jobIds = [...jobMap.keys()];
  if (!jobIds.length) return [];
  const disputes = await rows<{
    id: string; job_id: string; opened_by: string; reason: string; status: string;
    resolution: string | null; created_at: string; resolved_at: string | null;
  }>(db.from('disputes').select('id,job_id,opened_by,reason,status,resolution,created_at,resolved_at').in('job_id', jobIds).order('created_at', { ascending: false }));
  const requestIds = [...new Set(disputes.map((dispute) => jobMap.get(dispute.job_id)?.request_id).filter((id): id is string => !!id))];
  const requests = requestIds.length
    ? await rows<{ id: string; title: string }>(db.from('service_requests').select('id,title').in('id', requestIds))
    : [];
  const requestMap = new Map(requests.map((request) => [request.id, request.title]));
  return disputes.map((dispute) => {
    const job = jobMap.get(dispute.job_id);
    return {
      ...dispute,
      jobReference: job?.reference ?? '',
      jobStatus: job?.status ?? '',
      requestTitle: job ? requestMap.get(job.request_id) ?? 'Demande sans titre' : 'Demande inconnue',
    };
  });
}

export async function resolveAdminDispute(disputeId: string, resolution: string) {
  const trimmedResolution = resolution.trim();
  if (!trimmedResolution) throw new Error('Une décision doit être renseignée.');
  const { error } = await client().from('disputes').update({
    status: 'RESOLVED',
    resolution: trimmedResolution,
    resolved_at: new Date().toISOString(),
  }).eq('id', disputeId);
  if (error) throw new Error(error.message);
}

export async function loadAdminRequests() {
  const db = client();
  const requestRows = await rows<{
    id: string; reference: string; title: string; category_id: string; service_id: string; city_id: string;
    neighborhood_id: string | null; description: string; budget_min: number | null; budget_max: number | null;
    budget_currency: Currency | null; status: ServiceRequest['status']; created_at: string; desired_date: string | null;
  }>(db.from('service_requests').select('id,reference,title,category_id,service_id,city_id,neighborhood_id,description,budget_min,budget_max,budget_currency,status,created_at,desired_date').order('created_at', { ascending: false }));
  if (!requestRows.length) return [];
  const [categories, services, cities, neighborhoods, recipients, quotes] = await Promise.all([
    rows<{ id: string; name: string }>(db.from('categories').select('id,name').in('id', requestRows.map((request) => request.category_id))),
    rows<{ id: string; name: string }>(db.from('services').select('id,name').in('id', requestRows.map((request) => request.service_id))),
    rows<{ id: string; name: string }>(db.from('cities').select('id,name').in('id', requestRows.map((request) => request.city_id))),
    rows<{ id: string; name: string }>(db.from('neighborhoods').select('id,name').in('id', requestRows.map((request) => request.neighborhood_id).filter((id): id is string => !!id))),
    rows<{ request_id: string }>(db.from('request_recipients').select('request_id').in('request_id', requestRows.map((request) => request.id))),
    rows<{ request_id: string }>(db.from('quotes').select('request_id').in('request_id', requestRows.map((request) => request.id))),
  ]);
  const categoryMap = new Map(categories.map((row) => [row.id, row.name]));
  const serviceMap = new Map(services.map((row) => [row.id, row.name]));
  const cityMap = new Map(cities.map((row) => [row.id, row.name]));
  const neighborhoodMap = new Map(neighborhoods.map((row) => [row.id, row.name]));
  return requestRows.map((request) => ({
    id: request.id, reference: request.reference, title: request.title, description: request.description,
    categoryName: categoryMap.get(request.category_id) ?? '', serviceName: serviceMap.get(request.service_id) ?? '',
    cityName: cityMap.get(request.city_id) ?? '',
    neighborhoodName: request.neighborhood_id ? neighborhoodMap.get(request.neighborhood_id) : undefined,
    budget: request.budget_currency ? { min: request.budget_min ? Number(request.budget_min) : undefined, max: request.budget_max ? Number(request.budget_max) : undefined, currency: request.budget_currency } : undefined,
    status: request.status, clientName: 'Client MOSALA', createdAt: request.created_at.slice(0, 10),
    recipientsCount: recipients.filter((row) => row.request_id === request.id).length,
    responsesCount: quotes.filter((row) => row.request_id === request.id).length,
    desiredDate: request.desired_date ?? undefined,
  }));
}

export async function loadPayments(): Promise<Payment[]> {
  const db = client();
  const payments = await rows<{
    id: string; reference: string; user_id: string; subscription_id: string | null; amount: number;
    currency: Currency; method: string; payment_details: string | null; status: Payment['status']; created_at: string;
  }>(db.from('payments').select('id,reference,user_id,subscription_id,amount,currency,method,payment_details,status,created_at').order('created_at', { ascending: false }));
  const userIds = [...new Set(payments.map((payment) => payment.user_id))];
  const subscriptionIds = [...new Set(payments.map((payment) => payment.subscription_id).filter((id): id is string => !!id))];
  const [profiles, subscriptions] = userIds.length
    ? await Promise.all([
      rows<{ id: string; first_name: string | null; last_name: string | null; email: string | null }>(db.from('profiles').select('id,first_name,last_name,email').in('id', userIds)),
      subscriptionIds.length
        ? rows<{ id: string; plan_id: string }>(db.from('subscriptions').select('id,plan_id').in('id', subscriptionIds))
        : Promise.resolve([]),
    ])
    : [[], []] as [{ id: string; first_name: string | null; last_name: string | null; email: string | null }[], { id: string; plan_id: string }[]];
  const planIds = [...new Set(subscriptions.map((subscription) => subscription.plan_id))];
  const plans = planIds.length
    ? await rows<{ id: string; tier: PlanTier }>(db.from('subscription_plans').select('id,tier').in('id', planIds))
    : [];
  const profileMap = new Map(profiles.map((profile) => [profile.id, [profile.first_name, profile.last_name].filter(Boolean).join(' ') || profile.email || 'Utilisateur']));
  const subscriptionMap = new Map(subscriptions.map((subscription) => [subscription.id, subscription.plan_id]));
  const planMap = new Map(plans.map((plan) => [plan.id, plan.tier]));
  return payments.map((payment) => ({
    id: payment.id, reference: payment.reference, user: profileMap.get(payment.user_id) ?? 'Utilisateur',
    plan: payment.subscription_id ? planMap.get(subscriptionMap.get(payment.subscription_id) ?? '') ?? 'GRATUIT' : 'GRATUIT',
    amount: Number(payment.amount), currency: payment.currency, method: payment.method, details: payment.payment_details ?? '', status: payment.status,
    date: payment.created_at.slice(0, 10),
  }));
}

export async function loadAdminProviders() {
  const db = client();
  const providers = await rows<{
    id: string; user_id: string; display_name: string; profession: string; city_id: string | null;
    verification_status: ProfessionalProfile['verification']; plan_tier: PlanTier; published: boolean; created_at: string;
  }>(db.from('professional_profiles').select('id,user_id,display_name,profession,city_id,verification_status,plan_tier,published,created_at').order('created_at', { ascending: false }));
  const cityIds = [...new Set(providers.map((provider) => provider.city_id).filter((id): id is string => !!id))];
  const cities = cityIds.length
    ? await rows<{ id: string; name: string }>(db.from('cities').select('id,name').in('id', cityIds))
    : [];
  return providers.map((provider) => ({
    ...provider,
    cityName: cities.find((city) => city.id === provider.city_id)?.name ?? 'Non renseignée',
  }));
}

export async function loadAdminVerifications() {
  const db = client();
  const records = await rows<{
    id: string; professional_profile_id: string; status: ProfessionalProfile['verification'];
    documents: unknown; reason: string | null; submitted_at: string; reviewed_at: string | null;
  }>(db.from('verification_records').select('id,professional_profile_id,status,documents,reason,submitted_at,reviewed_at').order('submitted_at', { ascending: false }));
  if (!records.length) return [];
  const profiles = await rows<{
    id: string; display_name: string; profession: string;
  }>(db.from('professional_profiles').select('id,display_name,profession').in('id', [...new Set(records.map((record) => record.professional_profile_id))]));
  const profileMap = new Map(profiles.map((profile) => [profile.id, profile]));
  return records.map((record) => {
    const profile = profileMap.get(record.professional_profile_id);
    return {
      ...record,
      provider: profile?.display_name ?? 'Prestataire',
      profession: profile?.profession ?? '',
      documentCount: Array.isArray(record.documents) ? record.documents.length : 0,
    };
  });
}

export async function reviewVerification(recordId: string, status: 'VERIFIED' | 'REJECTED', reason = '') {
  const { error } = await client().rpc('review_verification', {
    p_record_id: recordId,
    p_status: status,
    p_reason: reason.trim() || null,
  });
  if (error) throw new Error(error.message);
}

export async function loadAdminQuotes() {
  const db = client();
  const quoteRows = await rows<{
    id: string; reference: string; request_id: string; professional_profile_id: string; total: number;
    currency: Currency; status: Quote['status']; created_at: string;
  }>(db.from('quotes').select('id,reference,request_id,professional_profile_id,total,currency,status,created_at').order('created_at', { ascending: false }));
  if (!quoteRows.length) return [];
  const [requests, providers] = await Promise.all([
    rows<{ id: string; title: string }>(db.from('service_requests').select('id,title').in('id', [...new Set(quoteRows.map((quote) => quote.request_id))])),
    rows<{ id: string; display_name: string }>(db.from('professional_profiles').select('id,display_name').in('id', [...new Set(quoteRows.map((quote) => quote.professional_profile_id))])),
  ]);
  const requestMap = new Map(requests.map((request) => [request.id, request.title]));
  const providerMap = new Map(providers.map((provider) => [provider.id, provider.display_name]));
  return quoteRows.map((quote) => ({
    ...quote,
    requestTitle: requestMap.get(quote.request_id) ?? '',
    providerName: providerMap.get(quote.professional_profile_id) ?? 'Prestataire',
    total: Number(quote.total),
  }));
}

export async function loadAdminJobs() {
  const db = client();
  const jobRows = await rows<{
    id: string; reference: string; request_id: string; professional_profile_id: string;
    client_id: string; status: Job['status']; amount: number; currency: Currency; created_at: string;
  }>(db.from('jobs').select('id,reference,request_id,professional_profile_id,client_id,status,amount,currency,created_at').order('created_at', { ascending: false }));
  if (!jobRows.length) return [];
  const [requests, providers, clients] = await Promise.all([
    rows<{ id: string; title: string }>(db.from('service_requests').select('id,title').in('id', [...new Set(jobRows.map((job) => job.request_id))])),
    rows<{ id: string; display_name: string }>(db.from('professional_profiles').select('id,display_name').in('id', [...new Set(jobRows.map((job) => job.professional_profile_id))])),
    rows<{ id: string; first_name: string | null; last_name: string | null; email: string | null }>(db.from('profiles').select('id,first_name,last_name,email').in('id', [...new Set(jobRows.map((job) => job.client_id))])),
  ]);
  const requestMap = new Map(requests.map((request) => [request.id, request.title]));
  const providerMap = new Map(providers.map((provider) => [provider.id, provider.display_name]));
  const clientMap = new Map(clients.map((profile) => [profile.id, [profile.first_name, profile.last_name].filter(Boolean).join(' ') || profile.email || 'Client']));
  return jobRows.map((job) => ({
    ...job,
    title: requestMap.get(job.request_id) ?? '',
    providerName: providerMap.get(job.professional_profile_id) ?? 'Prestataire',
    clientName: clientMap.get(job.client_id) ?? 'Client',
    amount: Number(job.amount),
  }));
}

export async function loadAdminReviews() {
  const db = client();
  const reviewRows = await rows<{
    id: string; job_id: string; author_id: string; professional_profile_id: string;
    rating: number; comment: string | null; created_at: string;
  }>(db.from('reviews').select('id,job_id,author_id,professional_profile_id,rating,comment,created_at').order('created_at', { ascending: false }));
  if (!reviewRows.length) return [];
  const [jobs, authors, providers] = await Promise.all([
    rows<{ id: string; request_id: string }>(db.from('jobs').select('id,request_id').in('id', [...new Set(reviewRows.map((review) => review.job_id))])),
    rows<{ id: string; first_name: string | null; last_name: string | null; email: string | null }>(db.from('profiles').select('id,first_name,last_name,email').in('id', [...new Set(reviewRows.map((review) => review.author_id))])),
    rows<{ id: string; display_name: string }>(db.from('professional_profiles').select('id,display_name').in('id', [...new Set(reviewRows.map((review) => review.professional_profile_id))])),
  ]);
  const jobMap = new Map(jobs.map((job) => [job.id, job.request_id]));
  const requestIds = [...new Set(jobs.map((job) => job.request_id))];
  const requests = requestIds.length ? await rows<{ id: string; title: string }>(db.from('service_requests').select('id,title').in('id', requestIds)) : [];
  const requestMap = new Map(requests.map((request) => [request.id, request.title]));
  const authorMap = new Map(authors.map((profile) => [profile.id, [profile.first_name, profile.last_name].filter(Boolean).join(' ') || profile.email || 'Client']));
  const providerMap = new Map(providers.map((provider) => [provider.id, provider.display_name]));
  return reviewRows.map((review) => ({
    ...review,
    author: authorMap.get(review.author_id) ?? 'Client',
    provider: providerMap.get(review.professional_profile_id) ?? 'Prestataire',
    jobTitle: requestMap.get(jobMap.get(review.job_id) ?? '') ?? '',
  }));
}

export async function loadAdminReports() {
  const db = client();
  const reportRows = await rows<{
    id: string; reporter_id: string; subject_type: string; subject_id: string;
    reason: string; status: string; resolution: string | null; created_at: string;
  }>(db.from('reports').select('id,reporter_id,subject_type,subject_id,reason,status,resolution,created_at').order('created_at', { ascending: false }));
  if (!reportRows.length) return [];
  const reporters = await rows<{ id: string; first_name: string | null; last_name: string | null; email: string | null }>(
    db.from('profiles').select('id,first_name,last_name,email').in('id', [...new Set(reportRows.map((report) => report.reporter_id))])
  );
  const reporterMap = new Map(reporters.map((profile) => [profile.id, [profile.first_name, profile.last_name].filter(Boolean).join(' ') || profile.email || 'Utilisateur']));
  return reportRows.map((report) => ({
    ...report,
    reporter: reporterMap.get(report.reporter_id) ?? 'Utilisateur',
    subject: `${report.subject_type} • ${report.subject_id.slice(0, 8)}`,
  }));
}

export async function updateReport(reportId: string, status: 'IN_REVIEW' | 'RESOLVED' | 'DISMISSED', resolution = '') {
  const { error } = await client().from('reports').update({ status, resolution: resolution.trim() || null }).eq('id', reportId);
  if (error) throw new Error(error.message);
}

export async function loadAdminNotifications() {
  return rows<{
    id: string; title: string; content: string | null; type: string; read: boolean; created_at: string;
  }>(client().from('notifications').select('id,title,content,type,read,created_at').order('created_at', { ascending: false }).limit(200));
}

export async function loadAdminSubscriptionPlans() {
  return rows<PlanRow & { is_active: boolean }>(
    client().from('subscription_plans').select('id,tier,name,price,currency,billing_period,features,audience,is_active').order('price')
  );
}

export async function setAdminSubscriptionPlanActive(planId: string, isActive: boolean) {
  const db = client();
  if (isActive) {
    const plan = await rows<{ audience: ProfessionalProfile['providerType']; price: number }>(
      db.from('subscription_plans').select('audience,price').eq('id', planId).limit(1)
    );
    if (plan[0]?.audience === 'COMPANY' && Number(plan[0].price) <= 0) {
      throw new Error('Définissez un tarif supérieur à zéro avant d’activer l’offre Entreprise.');
    }
  }
  const { error } = await db.from('subscription_plans').update({ is_active: isActive }).eq('id', planId);
  if (error) throw new Error(error.message);
}

export async function updateAdminSubscriptionPlan(planId: string, price: number, currency: Currency, billingPeriod: 'month' | 'year') {
  if (!Number.isFinite(price) || price < 0) throw new Error('Le tarif doit être un nombre positif ou nul.');
  const db = client();
  const plans = await rows<{ audience: ProfessionalProfile['providerType']; is_active: boolean }>(
    db.from('subscription_plans').select('audience,is_active').eq('id', planId).limit(1)
  );
  if (!plans.length) throw new Error('Cette formule d’abonnement n’existe plus.');
  if (plans[0].audience === 'COMPANY' && plans[0].is_active && price <= 0) {
    throw new Error('Désactivez l’offre Entreprise avant de supprimer son tarif.');
  }
  const { error } = await db.from('subscription_plans')
    .update({ price, currency, billing_period: billingPeriod })
    .eq('id', planId);
  if (error) throw new Error(error.message);
}

export async function loadAdminSponsored() {
  const db = client();
  const listings = await rows<{
    id: string; professional_profile_id: string; placement: string; starts_at: string;
    ends_at: string; is_active: boolean; title: string | null; image_url: string | null;
    destination_url: string | null; advertiser_name: string | null;
  }>(db.from('sponsored_listings').select('id,professional_profile_id,placement,starts_at,ends_at,is_active,title,image_url,destination_url,advertiser_name').order('created_at', { ascending: false }));
  if (!listings.length) return [];
  const profiles = await rows<{ id: string; display_name: string; plan_tier: PlanTier }>(
    db.from('professional_profiles').select('id,display_name,plan_tier').in('id', [...new Set(listings.map((item) => item.professional_profile_id))])
  );
  const profileMap = new Map(profiles.map((profile) => [profile.id, profile]));
  return listings.map((listing) => ({
    ...listing,
    provider: profileMap.get(listing.professional_profile_id)?.display_name ?? 'Prestataire',
    plan: profileMap.get(listing.professional_profile_id)?.plan_tier ?? 'GRATUIT',
  }));
}

export async function setSponsoredListingActive(listingId: string, isActive: boolean) {
  const { error } = await client().from('sponsored_listings').update({ is_active: isActive }).eq('id', listingId);
  if (error) throw new Error(error.message);
}

export async function createAdminSponsoredListing(input: {
  professional_profile_id: string;
  advertiser_name: string;
  title: string;
  image_url: string;
  destination_url: string;
  starts_at: string;
  ends_at: string;
}) {
  const { error } = await client().from('sponsored_listings').insert({
    professional_profile_id: input.professional_profile_id,
    placement: 'ACCUEIL',
    advertiser_name: input.advertiser_name.trim() || null,
    title: input.title.trim(),
    image_url: input.image_url.trim() || null,
    destination_url: input.destination_url.trim() || null,
    starts_at: input.starts_at,
    ends_at: input.ends_at,
    is_active: true,
  });
  if (error) throw new Error(error.message);
}

export async function loadAdminAuditLogs() {
  const db = client();
  const logs = await rows<{
    id: string; actor_id: string | null; action: string; target_type: string | null;
    target_id: string | null; ip_address: string | null; created_at: string;
  }>(db.from('audit_logs').select('id,actor_id,action,target_type,target_id,ip_address,created_at').order('created_at', { ascending: false }).limit(200));
  const actorIds = [...new Set(logs.map((log) => log.actor_id).filter((id): id is string => !!id))];
  const profiles = actorIds.length ? await rows<{ id: string; first_name: string | null; last_name: string | null; email: string | null }>(
    db.from('profiles').select('id,first_name,last_name,email').in('id', actorIds)
  ) : [];
  const profileMap = new Map(profiles.map((profile) => [profile.id, [profile.first_name, profile.last_name].filter(Boolean).join(' ') || profile.email || 'Utilisateur']));
  return logs.map((log) => ({
    ...log,
    actor: log.actor_id ? profileMap.get(log.actor_id) ?? 'Utilisateur' : 'Système',
    target: [log.target_type, log.target_id].filter(Boolean).join(' • ') || '—',
    ip: log.ip_address ?? '—',
  }));
}

export async function loadAdminSettings() {
  return rows<{ key: string; value: unknown; updated_at: string }>(
    client().from('platform_settings').select('key,value,updated_at').order('key')
  );
}

export async function saveAdminSetting(key: string, value: unknown) {
  const { error } = await client().from('platform_settings').upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}

export async function reviewPayment(paymentId: string, status: 'VALIDATED' | 'REJECTED') {
  const { error } = await client().rpc('review_payment', { p_payment_id: paymentId, p_status: status });
  if (error) throw new Error(error.message);
}

export async function setProviderPublished(profileId: string, published: boolean) {
  const { error } = await client().rpc('admin_set_provider_published', {
    p_profile_id: profileId,
    p_published: published,
  });
  if (error) throw new Error(error.message);
}

export async function setProviderVerification(
  profileId: string,
  status: 'VERIFIED' | 'REJECTED',
  reason = '',
) {
  const { error } = await client().rpc('admin_set_provider_verification', {
    p_profile_id: profileId,
    p_status: status,
    p_reason: reason.trim() || null,
  });
  if (error) throw new Error(error.message);
}

export async function loadAdminLocations() {
  const db = client();
  const [provinces, cities, neighborhoods] = await Promise.all([
    rows<{ id: string; country_id: string; name: string }>(db.from('provinces').select('id,country_id,name').order('name')),
    rows<{ id: string; province_id: string; name: string; latitude: number | null; longitude: number | null }>(db.from('cities').select('id,province_id,name,latitude,longitude').order('name')),
    rows<{ id: string; city_id: string; name: string }>(db.from('neighborhoods').select('id,city_id,name').order('name')),
  ]);
  const countryIds = [...new Set(provinces.map((province) => province.country_id))];
  const countries = countryIds.length
    ? await rows<{ id: string; name: string }>(db.from('countries').select('id,name').in('id', countryIds))
    : [];
  const provinceMap = new Map(provinces.map((province) => [province.id, province]));
  const countryMap = new Map(countries.map((country) => [country.id, country.name]));
  const cityMap = new Map(cities.map((city) => [city.id, city]));
  return {
    provinces: provinces.map((province) => ({ ...province, countryName: countryMap.get(province.country_id) ?? '' })),
    cities: cities.map((city) => ({ ...city, provinceName: provinceMap.get(city.province_id)?.name ?? '' })),
    neighborhoods: neighborhoods.map((neighborhood) => ({
      ...neighborhood,
      cityName: cityMap.get(neighborhood.city_id)?.name ?? '',
    })),
  };
}

export async function submitCategorySuggestion(userId: string, name: string, description: string) {
  const proposedName = name.trim();
  if (proposedName.length < 2 || proposedName.length > 100) {
    throw new Error('Le nom du métier doit contenir entre 2 et 100 caractères.');
  }
  const { error } = await client().from('category_suggestions').insert({
    submitted_by: userId,
    proposed_name: proposedName,
    description: description.trim() || null,
  });
  if (error) throw new Error(error.message);
}

export async function loadAdminCategorySuggestions() {
  return rows<CategorySuggestion>(
    client().from('category_suggestions')
      .select('id,proposed_name,description,status,admin_note,created_at')
      .order('created_at', { ascending: false })
  );
}

function categorySlug(name: string) {
  return name.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export async function reviewCategorySuggestion(
  suggestion: CategorySuggestion,
  decision: 'APPROVED' | 'REJECTED',
  correctedName: string,
) {
  const name = correctedName.trim();
  if (decision === 'APPROVED' && !categorySlug(name)) {
    throw new Error('Saisissez un nom de catégorie valide avant de l’approuver.');
  }
  const { error } = await client().rpc('review_category_suggestion', {
    p_suggestion_id: suggestion.id,
    p_decision: decision,
    p_corrected_name: decision === 'APPROVED' ? name : null,
    p_slug: decision === 'APPROVED' ? categorySlug(name) : null,
    p_description: suggestion.description,
    p_admin_note: null,
  });
  if (error) throw new Error(error.message);
}

export async function createAdminCategory(input: { name: string; description: string }) {
  const slug = categorySlug(input.name);
  if (!slug) throw new Error('Le nom de la catégorie est obligatoire.');
  const { error } = await client().from('categories').insert({
    name: input.name.trim(),
    slug,
    description: input.description.trim(),
    icon: 'Wrench',
  });
  if (error) throw new Error(error.message);
}

export async function createAdminCity(provinceId: string, name: string) {
  const { error } = await client().from('cities').insert({ province_id: provinceId, name: name.trim() });
  if (error) throw new Error(error.message);
}

export async function updateAdminCityCoordinates(cityId: string, latitude: number, longitude: number) {
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    throw new Error('La latitude doit être comprise entre -90 et 90.');
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new Error('La longitude doit être comprise entre -180 et 180.');
  }
  const { error } = await client().from('cities').update({ latitude, longitude }).eq('id', cityId);
  if (error) throw new Error(error.message);
}

export async function createAdminNeighborhood(cityId: string, name: string) {
  const { error } = await client().from('neighborhoods').insert({ city_id: cityId, name: name.trim() });
  if (error) throw new Error(error.message);
}

export async function loadAdminDistributionStats() {
  const db = client();
  const [requests, recipients] = await Promise.all([
    rows<{ id: string; created_at: string }>(db.from('service_requests').select('id,created_at')),
    rows<{ request_id: string }>(db.from('request_recipients').select('request_id')),
  ]);
  const counts = new Map<string, number>();
  for (const recipient of recipients) counts.set(recipient.request_id, (counts.get(recipient.request_id) ?? 0) + 1);
  const totalRecipients = recipients.length;
  return {
    requests: requests.length,
    averageRecipients: requests.length ? Number((totalRecipients / requests.length).toFixed(1)) : 0,
    withoutRecipients: requests.filter((request) => !counts.has(request.id)).length,
  };
}
