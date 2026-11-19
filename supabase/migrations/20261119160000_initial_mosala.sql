create extension if not exists "pgcrypto";

create type public.app_role as enum ('USER', 'SUPER_ADMIN', 'ADMIN', 'MODERATOR', 'SUPPORT');
create type public.provider_type as enum ('INDIVIDUAL', 'COMPANY');
create type public.verification_status as enum ('NOT_SUBMITTED', 'PENDING', 'VERIFIED', 'REJECTED', 'EXPIRED');
create type public.request_status as enum ('SENT', 'VIEWED', 'ACCEPTED', 'REJECTED', 'IN_PROGRESS', 'COMPLETION_PENDING', 'COMPLETED', 'CANCELLED', 'EXPIRED', 'DISPUTED');
create type public.quote_status as enum ('DRAFT', 'SENT', 'ACCEPTED', 'REJECTED', 'REVISION_REQUESTED', 'EXPIRED', 'CANCELLED');
create type public.job_status as enum ('PENDING', 'IN_PROGRESS', 'COMPLETION_PENDING', 'COMPLETED', 'DISPUTED', 'CANCELLED');
create type public.plan_tier as enum ('GRATUIT', 'PREMIUM', 'BUSINESS', 'SPONSORISÉ');
create type public.currency_code as enum ('CDF', 'USD');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  first_name text,
  last_name text,
  phone text,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null,
  primary key (user_id, role)
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = auth.uid()
      and role in ('SUPER_ADMIN', 'ADMIN', 'MODERATOR', 'SUPPORT')
  );
$$;

create or replace function public.has_role(required_role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = required_role
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, first_name, last_name, phone)
  values (
    new.id,
    new.email,
    nullif(new.raw_user_meta_data->>'first_name', ''),
    nullif(new.raw_user_meta_data->>'last_name', ''),
    nullif(new.raw_user_meta_data->>'phone', '')
  );
  insert into public.user_roles (user_id, role)
  values (new.id, 'USER')
  on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create table public.countries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  is_active boolean not null default true
);

create table public.provinces (
  id uuid primary key default gen_random_uuid(),
  country_id uuid not null references public.countries(id),
  name text not null,
  is_active boolean not null default true,
  unique (country_id, name)
);

create table public.cities (
  id uuid primary key default gen_random_uuid(),
  province_id uuid not null references public.provinces(id),
  name text not null,
  is_active boolean not null default true,
  unique (province_id, name)
);

create table public.neighborhoods (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id),
  name text not null,
  is_active boolean not null default true,
  unique (city_id, name)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  icon text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  deleted_at timestamptz
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null,
  slug text not null,
  is_active boolean not null default true,
  unique (category_id, slug)
);

create table public.professional_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  slug text not null unique,
  display_name text not null,
  profession text not null,
  bio text,
  provider_type public.provider_type not null default 'INDIVIDUAL',
  city_id uuid references public.cities(id),
  neighborhood_id uuid references public.neighborhoods(id),
  availability text not null default 'AVAILABLE' check (availability in ('AVAILABLE', 'BUSY', 'UNAVAILABLE')),
  verification_status public.verification_status not null default 'NOT_SUBMITTED',
  plan_tier public.plan_tier not null default 'GRATUIT',
  years_experience integer not null default 0 check (years_experience >= 0),
  starting_price numeric(12,2),
  starting_currency public.currency_code,
  phone text,
  whatsapp text,
  profile_views bigint not null default 0,
  rating numeric(3,2) not null default 0,
  reviews_count integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.professional_categories (
  professional_profile_id uuid not null references public.professional_profiles(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (professional_profile_id, category_id)
);

create table public.professional_services (
  professional_profile_id uuid not null references public.professional_profiles(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete cascade,
  primary key (professional_profile_id, service_id)
);

create table public.professional_locations (
  professional_profile_id uuid not null references public.professional_profiles(id) on delete cascade,
  city_id uuid not null references public.cities(id),
  neighborhood_id uuid references public.neighborhoods(id),
  primary key (professional_profile_id, city_id, neighborhood_id)
);

create table public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  professional_profile_id uuid not null references public.professional_profiles(id) on delete cascade,
  title text not null,
  description text,
  image_url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.verification_records (
  id uuid primary key default gen_random_uuid(),
  professional_profile_id uuid not null references public.professional_profiles(id) on delete cascade,
  status public.verification_status not null default 'PENDING',
  documents jsonb not null default '[]'::jsonb,
  reviewer_id uuid references public.profiles(id),
  reason text,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table public.service_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  client_id uuid not null references public.profiles(id),
  category_id uuid not null references public.categories(id),
  service_id uuid not null references public.services(id),
  city_id uuid not null references public.cities(id),
  neighborhood_id uuid references public.neighborhoods(id),
  title text not null,
  description text not null,
  budget_min numeric(12,2),
  budget_max numeric(12,2),
  budget_currency public.currency_code,
  desired_date date,
  place_type text,
  address_note text,
  status public.request_status not null default 'SENT',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.request_attachments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.service_requests(id) on delete cascade,
  file_url text not null,
  file_name text not null,
  file_type text,
  file_size bigint,
  created_at timestamptz not null default now()
);

create table public.request_recipients (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.service_requests(id) on delete cascade,
  professional_profile_id uuid not null references public.professional_profiles(id) on delete cascade,
  status public.request_status not null default 'SENT',
  distributed_at timestamptz not null default now(),
  viewed_at timestamptz,
  unique (request_id, professional_profile_id)
);

create table public.request_status_history (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.service_requests(id) on delete cascade,
  status public.request_status not null,
  changed_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  request_id uuid not null references public.service_requests(id),
  professional_profile_id uuid not null references public.professional_profiles(id),
  labor numeric(12,2) not null default 0,
  materials numeric(12,2) not null default 0,
  extra_fees numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  currency public.currency_code not null,
  status public.quote_status not null default 'DRAFT',
  conditions text,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.quote_items (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes(id) on delete cascade,
  label text not null,
  quantity numeric(12,2) not null default 1,
  unit_price numeric(12,2) not null,
  sort_order integer not null default 0
);

create table public.quote_status_history (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes(id) on delete cascade,
  status public.quote_status not null,
  changed_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  request_id uuid not null references public.service_requests(id),
  quote_id uuid not null references public.quotes(id),
  client_id uuid not null references public.profiles(id),
  professional_profile_id uuid not null references public.professional_profiles(id),
  status public.job_status not null default 'PENDING',
  amount numeric(12,2) not null,
  currency public.currency_code not null,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.job_confirmations (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  confirmer_id uuid not null references public.profiles(id),
  confirmer_role text not null check (confirmer_role in ('CLIENT', 'PROVIDER')),
  confirmed_at timestamptz not null default now(),
  unique (job_id, confirmer_role)
);

create table public.job_status_history (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  status public.job_status not null,
  changed_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.disputes (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  opened_by uuid not null references public.profiles(id),
  reason text not null,
  status text not null default 'OPEN',
  resolution text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create table public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  professional_profile_id uuid not null references public.professional_profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, professional_profile_id)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null unique references public.jobs(id) on delete cascade,
  author_id uuid not null references public.profiles(id),
  professional_profile_id uuid not null references public.professional_profiles(id),
  rating integer not null check (rating between 1 and 5),
  comment text,
  reply text,
  created_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id),
  subject_type text not null,
  subject_id uuid not null,
  reason text not null,
  status text not null default 'OPEN' check (status in ('OPEN', 'IN_REVIEW', 'RESOLVED', 'DISMISSED')),
  resolution text,
  created_at timestamptz not null default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  subject_request_id uuid references public.service_requests(id),
  created_at timestamptz not null default now()
);

create table public.conversation_participants (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  primary key (conversation_id, user_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id),
  text text not null check (char_length(text) between 1 and 5000),
  created_at timestamptz not null default now()
);

create table public.message_attachments (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages(id) on delete cascade,
  file_url text not null,
  file_name text,
  file_type text,
  file_size bigint
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  content text,
  data jsonb not null default '{}'::jsonb,
  link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.notification_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  internal_enabled boolean not null default true,
  email_enabled boolean not null default true,
  whatsapp_enabled boolean not null default false
);

create table public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  tier public.plan_tier not null unique,
  name text not null,
  price numeric(12,2) not null default 0,
  currency public.currency_code not null default 'USD',
  billing_period text not null default 'month',
  features jsonb not null default '[]'::jsonb,
  is_active boolean not null default true
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id uuid not null references public.subscription_plans(id),
  status text not null default 'PENDING',
  starts_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  user_id uuid not null references public.profiles(id),
  subscription_id uuid references public.subscriptions(id),
  amount numeric(12,2) not null,
  currency public.currency_code not null,
  method text not null,
  status text not null default 'PENDING' check (status in ('PENDING', 'VALIDATED', 'REJECTED')),
  validated_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  validated_at timestamptz
);

create table public.sponsored_listings (
  id uuid primary key default gen_random_uuid(),
  professional_profile_id uuid not null references public.professional_profiles(id) on delete cascade,
  placement text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action text not null,
  target_type text,
  target_id text,
  metadata jsonb not null default '{}'::jsonb,
  ip_address text,
  created_at timestamptz not null default now()
);

create table public.platform_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index on public.professional_profiles (city_id);
create index on public.professional_profiles (verification_status);
create index on public.professional_profiles (plan_tier);
create index on public.service_requests (client_id);
create index on public.service_requests (city_id);
create index on public.request_recipients (professional_profile_id);
create index on public.quotes (request_id);
create index on public.jobs (client_id);
create index on public.jobs (professional_profile_id);
create index on public.messages (conversation_id, created_at);
create index on public.notifications (user_id, read, created_at);

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.countries enable row level security;
alter table public.provinces enable row level security;
alter table public.cities enable row level security;
alter table public.neighborhoods enable row level security;
alter table public.categories enable row level security;
alter table public.services enable row level security;
alter table public.professional_profiles enable row level security;
alter table public.professional_categories enable row level security;
alter table public.professional_services enable row level security;
alter table public.professional_locations enable row level security;
alter table public.portfolio_items enable row level security;
alter table public.verification_records enable row level security;
alter table public.service_requests enable row level security;
alter table public.request_attachments enable row level security;
alter table public.request_recipients enable row level security;
alter table public.request_status_history enable row level security;
alter table public.quotes enable row level security;
alter table public.quote_items enable row level security;
alter table public.quote_status_history enable row level security;
alter table public.jobs enable row level security;
alter table public.job_confirmations enable row level security;
alter table public.job_status_history enable row level security;
alter table public.disputes enable row level security;
alter table public.favorites enable row level security;
alter table public.reviews enable row level security;
alter table public.reports enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;
alter table public.message_attachments enable row level security;
alter table public.notifications enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.sponsored_listings enable row level security;
alter table public.audit_logs enable row level security;
alter table public.platform_settings enable row level security;

-- Public geographic and catalog data
create policy "public catalog read" on public.categories for select using (is_active and deleted_at is null);
create policy "public services read" on public.services for select using (is_active);
create policy "public countries read" on public.countries for select using (is_active);
create policy "public provinces read" on public.provinces for select using (is_active);
create policy "public cities read" on public.cities for select using (is_active);
create policy "public neighborhoods read" on public.neighborhoods for select using (is_active);
create policy "public provider read" on public.professional_profiles for select using (published);
create policy "public portfolio read" on public.portfolio_items for select using (true);
create policy "public subscription plans read" on public.subscription_plans for select using (is_active);
create policy "public sponsored read" on public.sponsored_listings for select using (is_active and starts_at <= now() and ends_at >= now());

-- Profiles
create policy "profiles read own or admin" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles update own" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

create policy "providers manage own profile" on public.professional_profiles
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "favorites own" on public.favorites
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Requests and recipients
create policy "clients manage own requests" on public.service_requests
  for all using (client_id = auth.uid()) with check (client_id = auth.uid());

create policy "recipients read distributed requests" on public.request_recipients
  for select using (
    exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.user_id = auth.uid()
    )
  );

create policy "quotes participant read" on public.quotes
  for select using (
    exists (select 1 from public.service_requests r where r.id = request_id and r.client_id = auth.uid())
    or exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.user_id = auth.uid()
    )
  );

create policy "providers create quote" on public.quotes
  for insert with check (
    exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.user_id = auth.uid()
    )
  );

create policy "providers update quote" on public.quotes
  for update using (
    exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.user_id = auth.uid()
    )
  );

create policy "jobs participant read" on public.jobs
  for select using (
    client_id = auth.uid()
    or exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.user_id = auth.uid()
    )
  );

-- Conversations and messages
create policy "conversation participant read" on public.conversations
  for select using (
    exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id = id and cp.user_id = auth.uid()
    )
  );

create policy "conversation participant membership read" on public.conversation_participants
  for select using (user_id = auth.uid());

create policy "messages participant read" on public.messages
  for select using (
    exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id = conversation_id and cp.user_id = auth.uid()
    )
  );

create policy "messages participant send" on public.messages
  for insert with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id = conversation_id and cp.user_id = auth.uid()
    )
  );

-- Private user data
create policy "notifications own" on public.notifications
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "notification preferences own" on public.notification_preferences
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "subscriptions own" on public.subscriptions
  for select using (user_id = auth.uid());

create policy "payments own" on public.payments
  for select using (user_id = auth.uid());

create policy "reviews public read" on public.reviews for select using (true);

create policy "reports own create" on public.reports
  for insert with check (reporter_id = auth.uid());

create policy "reports own read" on public.reports
  for select using (reporter_id = auth.uid() or public.is_admin());

-- Administrative access
create policy "admin read all profiles" on public.profiles for select using (public.is_admin());
create policy "admin manage requests" on public.service_requests for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manage recipients" on public.request_recipients for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manage quotes" on public.quotes for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manage jobs" on public.jobs for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manage verifications" on public.verification_records for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manage payments" on public.payments for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manage subscriptions" on public.subscriptions for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manage sponsored" on public.sponsored_listings for all using (public.is_admin()) with check (public.is_admin());
create policy "admin audit read" on public.audit_logs for select using (public.is_admin());
create policy "admin settings manage" on public.platform_settings for all using (public.is_admin()) with check (public.is_admin());

insert into public.countries (name, code) values ('République démocratique du Congo', 'CD')
on conflict (code) do nothing;

insert into public.provinces (country_id, name)
select c.id, 'Kongo-Central'
from public.countries c where c.code = 'CD'
on conflict (country_id, name) do nothing;

insert into public.cities (province_id, name)
select p.id, city_name
from public.provinces p
cross join (values ('Matadi'), ('Boma'), ('Mbanza-Ngungu')) as seeded(city_name)
where p.name = 'Kongo-Central'
on conflict (province_id, name) do nothing;

insert into public.neighborhoods (city_id, name)
select c.id, neighborhood_name
from public.cities c
cross join (values ('Centre-ville'), ('Nzanza'), ('Salongo'), ('Likuala'), ('Plateau')) as seeded(neighborhood_name)
where c.name = 'Matadi'
on conflict (city_id, name) do nothing;

insert into public.categories (name, slug, description, icon, sort_order) values
  ('Bâtiment et construction', 'batiment-construction', 'Maçons, architectes et entrepreneurs.', 'Building2', 1),
  ('Électricité', 'electricite', 'Installations, réparations et maintenance.', 'Zap', 2),
  ('Plomberie', 'plomberie', 'Installation sanitaire et assainissement.', 'Droplets', 3),
  ('Informatique et technologie', 'informatique-technologie', 'Techniciens, développeurs et spécialistes IT.', 'Laptop', 4),
  ('Beauté et bien-être', 'beaute-bien-etre', 'Coiffeurs, esthéticiens et soins.', 'Sparkles', 5),
  ('Transport et logistique', 'transport-logistique', 'Transport, livraison et déménagement.', 'Truck', 6),
  ('Ménage et entretien', 'menage-entretien', 'Nettoyage et entretien.', 'Brush', 7),
  ('Multimédia et communication', 'multimedia-communication', 'Photographes, vidéastes et graphistes.', 'Camera', 8)
on conflict (slug) do nothing;

insert into public.subscription_plans (tier, name, price, currency, features) values
  ('GRATUIT', 'Gratuit', 0, 'USD', '["Profil public","Messagerie"]'::jsonb),
  ('PREMIUM', 'Premium', 15, 'USD', '["Demandes illimitées","Statistiques","Portfolio"]'::jsonb),
  ('BUSINESS', 'Business', 30, 'USD', '["Profil entreprise","Multi-utilisateurs","Support"]'::jsonb),
  ('SPONSORISÉ', 'Sponsorisé', 50, 'USD', '["Mise en avant","Badge sponsorisé","Bannière"]'::jsonb)
on conflict (tier) do nothing;
