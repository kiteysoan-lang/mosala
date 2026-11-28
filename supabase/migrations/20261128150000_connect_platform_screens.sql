insert into public.categories (name, slug, description, icon, sort_order)
values
  ('Formation et enseignement', 'formation-enseignement', 'Formateurs, répétiteurs et enseignants.', 'GraduationCap', 9),
  ('Événementiel', 'evenementiel', 'Organisateurs, traiteurs et décorateurs.', 'PartyPopper', 10),
  ('Réparation et maintenance', 'reparation-maintenance', 'Techniciens de réparation et maintenance.', 'Wrench', 11),
  ('Services professionnels', 'services-professionnels', 'Comptables, juristes et consultants.', 'Briefcase', 12)
on conflict (slug) do nothing;

insert into public.services (category_id, name, slug)
select c.id, s.name, s.slug
from (values
  ('batiment-construction', 'Maçonnerie générale', 'maconnerie-generale'),
  ('batiment-construction', 'Construction résidentielle', 'construction-residentielle'),
  ('electricite', 'Installation électrique', 'installation-electrique'),
  ('electricite', 'Dépannage électrique', 'depannage-electrique'),
  ('plomberie', 'Installation sanitaire', 'installation-sanitaire'),
  ('plomberie', 'Réparation fuites', 'reparation-fuites'),
  ('informatique-technologie', 'Réparation ordinateur', 'reparation-ordinateur'),
  ('informatique-technologie', 'Création de site web', 'creation-site-web'),
  ('beaute-bien-etre', 'Coiffure à domicile', 'coiffure-domicile'),
  ('beaute-bien-etre', 'Soins esthétiques', 'soins-esthetiques'),
  ('transport-logistique', 'Transport de marchandises', 'transport-marchandises'),
  ('transport-logistique', 'Déménagement', 'demenagement')
) as s(category_slug, name, slug)
join public.categories c on c.slug = s.category_slug
on conflict (category_id, slug) do nothing;

drop policy if exists "public portfolio read" on public.portfolio_items;
create policy "public portfolio read"
  on public.portfolio_items for select
  using (
    exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.published
    )
  );

drop policy if exists "public published provider categories read" on public.professional_categories;
create policy "public published provider categories read"
  on public.professional_categories for select
  using (
    exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.published
    )
  );

drop policy if exists "public published provider services read" on public.professional_services;
create policy "public published provider services read"
  on public.professional_services for select
  using (
    exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.published
    )
  );

drop policy if exists "public published provider locations read" on public.professional_locations;
create policy "public published provider locations read"
  on public.professional_locations for select
  using (
    exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.published
    )
  );

drop policy if exists "providers manage own categories" on public.professional_categories;
create policy "providers manage own categories"
  on public.professional_categories for all
  using (
    exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.user_id = auth.uid()
    )
  );

drop policy if exists "providers manage own services" on public.professional_services;
create policy "providers manage own services"
  on public.professional_services for all
  using (
    exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.user_id = auth.uid()
    )
  );

drop policy if exists "providers create quote" on public.quotes;
drop policy if exists "providers create assigned request quotes" on public.quotes;
create policy "providers create assigned request quotes"
  on public.quotes for insert
  with check (
    exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.user_id = auth.uid()
    )
    and exists (
      select 1 from public.request_recipients rr
      join public.service_requests r on r.id = rr.request_id
      where rr.request_id = quotes.request_id
        and rr.professional_profile_id = quotes.professional_profile_id
        and r.status in ('SENT', 'VIEWED')
    )
  );

drop policy if exists "providers update quote" on public.quotes;
drop policy if exists "providers update assigned request quotes" on public.quotes;
create policy "providers update assigned request quotes"
  on public.quotes for update
  using (
    exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.user_id = auth.uid()
    )
    and exists (
      select 1 from public.request_recipients rr
      join public.service_requests r on r.id = rr.request_id
      where rr.request_id = quotes.request_id
        and rr.professional_profile_id = quotes.professional_profile_id
        and r.status in ('SENT', 'VIEWED')
    )
  )
  with check (
    exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.user_id = auth.uid()
    )
    and exists (
      select 1 from public.request_recipients rr
      join public.service_requests r on r.id = rr.request_id
      where rr.request_id = quotes.request_id
        and rr.professional_profile_id = quotes.professional_profile_id
        and r.status in ('SENT', 'VIEWED')
    )
  );

drop policy if exists "providers manage own locations" on public.professional_locations;
create policy "providers manage own locations"
  on public.professional_locations for all
  using (
    exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.user_id = auth.uid()
    )
  );

drop policy if exists "providers manage own portfolio" on public.portfolio_items;
create policy "providers manage own portfolio"
  on public.portfolio_items for all
  using (
    exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.user_id = auth.uid()
    )
  );

drop policy if exists "providers read assigned requests" on public.service_requests;
create policy "providers read assigned requests"
  on public.service_requests for select
  using (
    exists (
      select 1
      from public.request_recipients rr
      join public.professional_profiles pp on pp.id = rr.professional_profile_id
      where rr.request_id = service_requests.id and pp.user_id = auth.uid()
    )
  );

drop policy if exists "clients manage own requests" on public.service_requests;
drop policy if exists "clients read own requests" on public.service_requests;
create policy "clients read own requests"
  on public.service_requests for select
  using (client_id = auth.uid());

drop policy if exists "clients create own requests" on public.service_requests;
create policy "clients create own requests"
  on public.service_requests for insert
  with check (client_id = auth.uid() and status = 'SENT');

drop policy if exists "request participants read job confirmations" on public.job_confirmations;
create policy "request participants read job confirmations"
  on public.job_confirmations for select
  using (
    exists (
      select 1 from public.jobs j
      where j.id = job_id
        and (
          j.client_id = auth.uid()
          or exists (
            select 1 from public.professional_profiles pp
            where pp.id = j.professional_profile_id and pp.user_id = auth.uid()
          )
        )
    )
  );

drop policy if exists "clients upload request attachments" on public.request_attachments;
create policy "clients upload request attachments"
  on public.request_attachments for insert
  with check (
    exists (
      select 1 from public.service_requests r
      where r.id = request_id and r.client_id = auth.uid()
    )
  );

drop policy if exists "request participants read attachments" on public.request_attachments;
create policy "request participants read attachments"
  on public.request_attachments for select
  using (
    exists (
      select 1 from public.service_requests r
      where r.id = request_id and r.client_id = auth.uid()
    )
    or exists (
      select 1
      from public.request_recipients rr
      join public.professional_profiles pp on pp.id = rr.professional_profile_id
      where rr.request_id = request_attachments.request_id and pp.user_id = auth.uid()
    )
  );

drop policy if exists "clients review completed jobs" on public.reviews;
create policy "clients review completed jobs"
  on public.reviews for insert
  with check (
    author_id = auth.uid()
    and exists (
      select 1 from public.jobs j
      where j.id = job_id and j.client_id = auth.uid() and j.status = 'COMPLETED'
    )
  );

drop policy if exists "users read own roles" on public.user_roles;
create policy "users read own roles"
  on public.user_roles for select
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "admins manage profiles" on public.profiles;
create policy "admins manage profiles"
  on public.profiles for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins manage professional profiles" on public.professional_profiles;
create policy "admins manage professional profiles"
  on public.professional_profiles for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins manage categories" on public.categories;
create policy "admins manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins manage services" on public.services;
create policy "admins manage services"
  on public.services for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins manage countries" on public.countries;
create policy "admins manage countries"
  on public.countries for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins manage provinces" on public.provinces;
create policy "admins manage provinces"
  on public.provinces for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins manage cities" on public.cities;
create policy "admins manage cities"
  on public.cities for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins manage neighborhoods" on public.neighborhoods;
create policy "admins manage neighborhoods"
  on public.neighborhoods for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins manage provider categories" on public.professional_categories;
create policy "admins manage provider categories"
  on public.professional_categories for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins manage provider services" on public.professional_services;
create policy "admins manage provider services"
  on public.professional_services for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins manage provider locations" on public.professional_locations;
create policy "admins manage provider locations"
  on public.professional_locations for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins manage portfolio" on public.portfolio_items;
create policy "admins manage portfolio"
  on public.portfolio_items for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins read roles" on public.user_roles;
create policy "admins read roles"
  on public.user_roles for select
  using (public.is_admin());

drop policy if exists "admins manage reports" on public.reports;
create policy "admins manage reports"
  on public.reports for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins manage reviews" on public.reviews;
create policy "admins manage reviews"
  on public.reviews for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins read notifications" on public.notifications;
create policy "admins read notifications"
  on public.notifications for select
  using (public.is_admin());

drop policy if exists "admins manage subscription plans" on public.subscription_plans;
create policy "admins manage subscription plans"
  on public.subscription_plans for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "users request own subscriptions" on public.subscriptions;
create policy "users request own subscriptions"
  on public.subscriptions for insert
  with check (user_id = auth.uid() and status = 'PENDING');

drop policy if exists "providers create verification requests" on public.verification_records;
create policy "providers create verification requests"
  on public.verification_records for insert
  with check (
    status = 'PENDING'
    and exists (
      select 1 from public.professional_profiles pp
      where pp.id = professional_profile_id and pp.user_id = auth.uid()
    )
  );

drop policy if exists "admins manage attachments" on public.request_attachments;
create policy "admins manage attachments"
  on public.request_attachments for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  status text not null default 'OPEN' check (status in ('OPEN', 'IN_REVIEW', 'RESOLVED')),
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

drop policy if exists "public create contact messages" on public.contact_messages;
create policy "public create contact messages"
  on public.contact_messages for insert
  with check (
    char_length(name) between 1 and 200
    and char_length(email) between 3 and 254
    and char_length(subject) between 1 and 200
    and char_length(message) between 1 and 10000
  );

drop policy if exists "admins manage contact messages" on public.contact_messages;
create policy "admins manage contact messages"
  on public.contact_messages for all
  using (public.is_admin())
  with check (public.is_admin());

alter table public.payments add column if not exists payment_details text;

create or replace function public.request_subscription(
  p_plan_id uuid,
  p_method text default null,
  p_payment_details text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_plan public.subscription_plans%rowtype;
  v_subscription_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select * into v_plan
  from public.subscription_plans
  where id = p_plan_id and is_active;

  if not found then
    raise exception 'Subscription plan is not available';
  end if;
  if v_plan.price > 0 and (
    char_length(trim(coalesce(p_method, ''))) not between 2 and 100
    or char_length(trim(coalesce(p_payment_details, ''))) not between 1 and 1000
  ) then
    raise exception 'A payment method and transaction reference are required';
  end if;

  insert into public.subscriptions (user_id, plan_id, status, starts_at)
  values (
    auth.uid(),
    v_plan.id,
    case when v_plan.price = 0 then 'ACTIVE' else 'PENDING' end,
    case when v_plan.price = 0 then now() else null end
  )
  returning id into v_subscription_id;

  if v_plan.price = 0 then
    update public.professional_profiles
    set plan_tier = v_plan.tier
    where user_id = auth.uid();
  else
    insert into public.payments (reference, user_id, subscription_id, amount, currency, method, payment_details)
    values (
      'PAY-' || to_char(now(), 'YYYYMMDD') || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8),
      auth.uid(),
      v_subscription_id,
      v_plan.price,
      v_plan.currency,
      trim(p_method),
      trim(p_payment_details)
    );
  end if;

  return v_subscription_id;
end;
$$;

grant execute on function public.request_subscription(uuid, text, text) to authenticated;

create or replace function public.is_registration_open()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select (value #>> '{}')::boolean from public.platform_settings where key = 'registrations_open'),
    true
  );
$$;

grant execute on function public.is_registration_open() to anon, authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_full_name text;
  v_first_name text;
  v_last_name text;
begin
  if not public.is_registration_open() then
    raise exception 'Les inscriptions sont temporairement fermées.';
  end if;

  v_full_name := coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', '');
  v_first_name := coalesce(
    nullif(new.raw_user_meta_data->>'first_name', ''),
    nullif(new.raw_user_meta_data->>'given_name', ''),
    nullif(split_part(v_full_name, ' ', 1), '')
  );
  v_last_name := coalesce(
    nullif(new.raw_user_meta_data->>'last_name', ''),
    nullif(new.raw_user_meta_data->>'family_name', ''),
    nullif(regexp_replace(v_full_name, '^\S+\s*', ''), '')
  );

  insert into public.profiles (id, email, first_name, last_name, phone, avatar_url)
  values (
    new.id,
    new.email,
    v_first_name,
    v_last_name,
    nullif(new.raw_user_meta_data->>'phone', ''),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture')
  );
  insert into public.user_roles (user_id, role)
  values (new.id, 'USER')
  on conflict do nothing;
  return new;
end;
$$;

create or replace function public.respond_to_quote(
  p_quote_id uuid,
  p_status public.quote_status
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_quote public.quotes%rowtype;
  v_client_id uuid;
  v_job_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  if p_status not in ('ACCEPTED', 'REJECTED') then
    raise exception 'Unsupported quote response';
  end if;

  select q.* into v_quote
  from public.quotes q
  where q.id = p_quote_id
  for update;

  if not found or v_quote.status <> 'SENT' then
    raise exception 'Quote is not available for response';
  end if;

  select r.client_id into v_client_id
  from public.service_requests r
  where r.id = v_quote.request_id;

  if v_client_id <> auth.uid() then
    raise exception 'Only the request owner may respond to this quote';
  end if;

  update public.quotes
  set status = p_status, updated_at = now()
  where id = p_quote_id;

  insert into public.quote_status_history (quote_id, status, changed_by)
  values (p_quote_id, p_status, auth.uid());

  if p_status = 'ACCEPTED' then
    with rejected_quotes as (
      update public.quotes
      set status = 'REJECTED', updated_at = now()
      where request_id = v_quote.request_id
        and id <> p_quote_id
        and status = 'SENT'
      returning id
    )
    insert into public.quote_status_history (quote_id, status, changed_by)
    select id, 'REJECTED', auth.uid()
    from rejected_quotes;

    update public.service_requests
    set status = 'ACCEPTED', updated_at = now()
    where id = v_quote.request_id;

    insert into public.request_status_history (request_id, status, changed_by)
    values (v_quote.request_id, 'ACCEPTED', auth.uid());

    insert into public.jobs (
      reference, request_id, quote_id, client_id, professional_profile_id, amount, currency
    )
    values (
      'JOB-' || to_char(now(), 'YYYYMMDD') || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8),
      v_quote.request_id,
      v_quote.id,
      v_client_id,
      v_quote.professional_profile_id,
      v_quote.total,
      v_quote.currency
    )
    returning id into v_job_id;
  end if;

  return v_job_id;
end;
$$;

grant execute on function public.respond_to_quote(uuid, public.quote_status) to authenticated;

create or replace function public.confirm_job(p_job_id uuid)
returns public.job_status
language plpgsql
security definer
set search_path = public
as $$
declare
  v_job public.jobs%rowtype;
  v_role text;
  v_status public.job_status;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select * into v_job
  from public.jobs
  where id = p_job_id
  for update;

  if not found then
    raise exception 'Job not found';
  end if;

  if v_job.client_id = auth.uid() then
    v_role := 'CLIENT';
  elsif exists (
    select 1 from public.professional_profiles pp
    where pp.id = v_job.professional_profile_id and pp.user_id = auth.uid()
  ) then
    v_role := 'PROVIDER';
  else
    raise exception 'Only a job participant may confirm completion';
  end if;

  if v_job.status in ('COMPLETED', 'CANCELLED', 'DISPUTED') then
    raise exception 'Job cannot be confirmed in its current state';
  end if;

  insert into public.job_confirmations (job_id, confirmer_id, confirmer_role)
  values (p_job_id, auth.uid(), v_role)
  on conflict (job_id, confirmer_role) do nothing;

  if exists (select 1 from public.job_confirmations where job_id = p_job_id and confirmer_role = 'CLIENT')
    and exists (select 1 from public.job_confirmations where job_id = p_job_id and confirmer_role = 'PROVIDER') then
    v_status := 'COMPLETED';
    update public.jobs set status = v_status, completed_at = now() where id = p_job_id;
  else
    v_status := 'COMPLETION_PENDING';
    update public.jobs set status = v_status where id = p_job_id;
  end if;

  insert into public.job_status_history (job_id, status, changed_by)
  values (p_job_id, v_status, auth.uid());

  return v_status;
end;
$$;

grant execute on function public.confirm_job(uuid) to authenticated;

create or replace function public.start_conversation(p_request_id uuid, p_quote_id uuid default null)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_request public.service_requests%rowtype;
  v_provider_id uuid;
  v_provider_user_id uuid;
  v_conversation_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select * into v_request
  from public.service_requests
  where id = p_request_id;

  if not found then
    raise exception 'Request not found';
  end if;

  if v_request.client_id = auth.uid() then
    select q.professional_profile_id, pp.user_id
    into v_provider_id, v_provider_user_id
    from public.quotes q
    join public.professional_profiles pp on pp.id = q.professional_profile_id
    where q.request_id = p_request_id
      and (p_quote_id is null or q.id = p_quote_id)
      and q.status <> 'CANCELLED'
    order by q.created_at desc
    limit 1;
  else
    select pp.id, pp.user_id
    into v_provider_id, v_provider_user_id
    from public.professional_profiles pp
    join public.request_recipients rr on rr.professional_profile_id = pp.id
    where rr.request_id = p_request_id and pp.user_id = auth.uid()
    limit 1;
  end if;

  if v_provider_id is null or v_provider_user_id is null then
    raise exception 'No conversation participant available for this request';
  end if;

  select c.id into v_conversation_id
  from public.conversations c
  join public.conversation_participants client_participant
    on client_participant.conversation_id = c.id and client_participant.user_id = v_request.client_id
  join public.conversation_participants provider_participant
    on provider_participant.conversation_id = c.id and provider_participant.user_id = v_provider_user_id
  where c.subject_request_id = p_request_id
  limit 1;

  if v_conversation_id is null then
    insert into public.conversations (subject_request_id)
    values (p_request_id)
    returning id into v_conversation_id;

    insert into public.conversation_participants (conversation_id, user_id)
    values (v_conversation_id, v_request.client_id), (v_conversation_id, v_provider_user_id);
  end if;

  return v_conversation_id;
end;
$$;

grant execute on function public.start_conversation(uuid, uuid) to authenticated;

create or replace function public.reply_to_review(p_review_id uuid, p_reply text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or char_length(trim(p_reply)) not between 1 and 2000 then
    raise exception 'A valid reply and authenticated account are required';
  end if;

  update public.reviews r
  set reply = trim(p_reply)
  where r.id = p_review_id
    and exists (
      select 1 from public.professional_profiles pp
      where pp.id = r.professional_profile_id and pp.user_id = auth.uid()
    );

  if not found then
    raise exception 'Review not found or not owned by this provider';
  end if;
end;
$$;

grant execute on function public.reply_to_review(uuid, text) to authenticated;

create or replace function public.review_verification(
  p_record_id uuid,
  p_status public.verification_status,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Administrator access required';
  end if;
  if p_status not in ('VERIFIED', 'REJECTED') then
    raise exception 'Unsupported verification decision';
  end if;

  update public.verification_records
  set status = p_status,
      reviewer_id = auth.uid(),
      reason = nullif(trim(p_reason), ''),
      reviewed_at = now()
  where id = p_record_id
  returning professional_profile_id into v_profile_id;

  if v_profile_id is null then
    raise exception 'Verification record not found';
  end if;

  update public.professional_profiles
  set verification_status = p_status,
      published = (p_status = 'VERIFIED')
  where id = v_profile_id;

  insert into public.audit_logs (actor_id, action, target_type, target_id)
  values (auth.uid(), 'verification_' || lower(p_status::text), 'verification_record', p_record_id::text);
end;
$$;

grant execute on function public.review_verification(uuid, public.verification_status, text) to authenticated;

create or replace function public.review_payment(p_payment_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_subscription_id uuid;
  v_period text;
  v_user_id uuid;
  v_tier public.plan_tier;
begin
  if not public.is_admin() then
    raise exception 'Administrator access required';
  end if;
  if p_status not in ('VALIDATED', 'REJECTED') then
    raise exception 'Unsupported payment decision';
  end if;

  update public.payments
  set status = p_status,
      validated_by = auth.uid(),
      validated_at = now()
  where id = p_payment_id
  returning subscription_id into v_subscription_id;

  if not found then
    raise exception 'Payment not found';
  end if;

  if v_subscription_id is not null then
    if p_status = 'VALIDATED' then
      select sp.billing_period, sp.tier, s.user_id into v_period, v_tier, v_user_id
      from public.subscriptions s
      join public.subscription_plans sp on sp.id = s.plan_id
      where s.id = v_subscription_id;

      update public.subscriptions
      set status = 'ACTIVE',
          starts_at = now(),
          expires_at = case
            when v_period = 'year' then now() + interval '1 year'
            when v_period = 'month' then now() + interval '1 month'
            else null
          end
      where id = v_subscription_id;

      update public.professional_profiles
      set plan_tier = v_tier
      where user_id = v_user_id;
    else
      update public.subscriptions set status = 'REJECTED' where id = v_subscription_id;
    end if;
  end if;

  insert into public.audit_logs (actor_id, action, target_type, target_id)
  values (auth.uid(), 'payment_' || lower(p_status), 'payment', p_payment_id::text);
end;
$$;

grant execute on function public.review_payment(uuid, text) to authenticated;

create or replace function public.distribute_service_request()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.request_recipients (request_id, professional_profile_id, status)
  select new.id, candidate.id, 'SENT'
  from public.professional_profiles candidate
  where candidate.published
    and candidate.availability = 'AVAILABLE'
    and exists (
      select 1
      from public.professional_categories pc
      where pc.professional_profile_id = candidate.id
        and pc.category_id = new.category_id
    )
    and (
      candidate.city_id = new.city_id
      or exists (
        select 1 from public.professional_locations pl
        where pl.professional_profile_id = candidate.id and pl.city_id = new.city_id
      )
    )
    and (
      not exists (
        select 1 from public.professional_services ps
        where ps.professional_profile_id = candidate.id
      )
      or exists (
        select 1 from public.professional_services ps
        where ps.professional_profile_id = candidate.id and ps.service_id = new.service_id
      )
    )
  order by candidate.rating desc, candidate.created_at asc
  limit 5
  on conflict (request_id, professional_profile_id) do nothing;

  insert into public.request_status_history (request_id, status, changed_by)
  values (new.id, new.status, new.client_id);

  return new;
end;
$$;

drop trigger if exists distribute_service_request_after_insert on public.service_requests;
create trigger distribute_service_request_after_insert
  after insert on public.service_requests
  for each row execute function public.distribute_service_request();

alter table public.professional_profiles alter column published set default false;

create or replace function public.protect_provider_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and new.user_id = auth.uid() and not public.is_admin() then
    new.verification_status := case when tg_op = 'UPDATE' then old.verification_status else 'NOT_SUBMITTED' end;
    new.plan_tier := case when tg_op = 'UPDATE' then old.plan_tier else 'GRATUIT' end;
    new.published := case when tg_op = 'UPDATE' then old.published else false end;
    new.rating := case when tg_op = 'UPDATE' then old.rating else 0 end;
    new.reviews_count := case when tg_op = 'UPDATE' then old.reviews_count else 0 end;
    new.profile_views := case when tg_op = 'UPDATE' then old.profile_views else 0 end;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists protect_provider_profile_fields on public.professional_profiles;
create trigger protect_provider_profile_fields
  before insert or update on public.professional_profiles
  for each row execute function public.protect_provider_profile_fields();

create or replace function public.protect_user_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and new.id = auth.uid() and not public.is_admin() then
    new.email := old.email;
    new.is_active := old.is_active;
    new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists protect_user_profile_fields on public.profiles;
create trigger protect_user_profile_fields
  before update on public.profiles
  for each row execute function public.protect_user_profile_fields();
