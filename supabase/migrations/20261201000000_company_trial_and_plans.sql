alter table public.professional_profiles
  add column if not exists company_trial_started_at timestamptz,
  add column if not exists company_trial_ends_at timestamptz;

update public.professional_profiles
set company_trial_started_at = coalesce(company_trial_started_at, now()),
    company_trial_ends_at = coalesce(company_trial_ends_at, coalesce(company_trial_started_at, now()) + interval '1 month')
where provider_type = 'COMPANY';

create or replace function public.start_company_trial()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.provider_type = 'COMPANY' then
    if tg_op = 'INSERT' then
      new.company_trial_started_at := now();
      new.company_trial_ends_at := now() + interval '1 month';
      new.plan_tier := 'BUSINESS';
    elsif old.provider_type is distinct from 'COMPANY' and new.company_trial_started_at is null then
      new.company_trial_started_at := now();
      new.company_trial_ends_at := now() + interval '1 month';
      new.plan_tier := 'BUSINESS';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists start_company_trial on public.professional_profiles;
create trigger start_company_trial
  before insert or update of provider_type on public.professional_profiles
  for each row execute function public.start_company_trial();

create or replace function public.protect_company_trial()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() = old.user_id and not public.is_admin() then
    if new.company_trial_started_at is distinct from old.company_trial_started_at
      or new.company_trial_ends_at is distinct from old.company_trial_ends_at then
      raise exception 'Company trial dates cannot be changed by the account owner';
    end if;
    if old.company_trial_started_at is not null and new.provider_type is distinct from old.provider_type then
      raise exception 'Provider type cannot be changed after company trial begins';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists a_protect_company_trial on public.professional_profiles;
create trigger a_protect_company_trial
  before update on public.professional_profiles
  for each row execute function public.protect_company_trial();

create or replace function public.prevent_company_trial_profile_deletion()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() = old.user_id
    and not public.is_admin()
    and old.company_trial_started_at is not null then
    raise exception 'A company profile with a trial history cannot be deleted by its owner';
  end if;
  return old;
end;
$$;

drop trigger if exists prevent_company_trial_profile_deletion on public.professional_profiles;
create trigger prevent_company_trial_profile_deletion
  before delete on public.professional_profiles
  for each row execute function public.prevent_company_trial_profile_deletion();

alter table public.subscription_plans
  add column if not exists audience text not null default 'INDIVIDUAL',
  add constraint subscription_plans_audience_check check (audience in ('INDIVIDUAL', 'COMPANY'));

do $$
declare
  constraint_name text;
begin
  for constraint_name in
    select constraint_record.conname
    from pg_constraint constraint_record
    join pg_attribute attribute_record
      on attribute_record.attrelid = constraint_record.conrelid
     and attribute_record.attnum = any(constraint_record.conkey)
    where constraint_record.conrelid = 'public.subscription_plans'::regclass
      and constraint_record.contype = 'u'
    group by constraint_record.conname
    having array_agg(attribute_record.attname order by attribute_record.attnum) = array['tier']::name[]
  loop
    execute format('alter table public.subscription_plans drop constraint %I', constraint_name);
  end loop;
end;
$$;

create unique index if not exists subscription_plans_tier_audience_key
  on public.subscription_plans (tier, audience);

insert into public.subscription_plans (tier, name, price, currency, billing_period, features, is_active, audience)
values (
  'BUSINESS',
  'Entreprise',
  0,
  'USD',
  'month',
  '["Profil entreprise","Présence dans plusieurs villes","Services multiples","Un mois d’essai gratuit"]'::jsonb,
  false,
  'COMPANY'
)
on conflict (tier, audience) do nothing;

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
  v_provider_type public.provider_type;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select provider_type into v_provider_type
  from public.professional_profiles
  where user_id = auth.uid();
  v_provider_type := coalesce(v_provider_type, 'INDIVIDUAL');

  select * into v_plan
  from public.subscription_plans
  where id = p_plan_id and is_active;

  if not found then
    raise exception 'Subscription plan is not available';
  end if;
  if (v_plan.audience = 'COMPANY' and v_provider_type <> 'COMPANY')
    or (v_plan.audience = 'INDIVIDUAL' and v_provider_type = 'COMPANY') then
    raise exception 'This subscription plan is not available for your provider type';
  end if;
  if v_plan.audience = 'COMPANY' and v_plan.price <= 0 then
    raise exception 'The company plan must have a price configured by an administrator';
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
    and (
      candidate.provider_type <> 'COMPANY'
      or candidate.company_trial_ends_at > now()
      or exists (
        select 1
        from public.subscriptions subscription
        join public.subscription_plans plan on plan.id = subscription.plan_id
        where subscription.user_id = candidate.user_id
          and subscription.status = 'ACTIVE'
          and (subscription.expires_at is null or subscription.expires_at > now())
          and plan.audience = 'COMPANY'
      )
    )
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

create or replace function public.search_nearby_providers(
  p_lat double precision,
  p_lon double precision,
  p_limit integer default 100
)
returns table (professional_profile_id uuid)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if p_lat is null or p_lon is null or p_lat not between -90 and 90 or p_lon not between -180 and 180 then
    raise exception 'Invalid coordinates';
  end if;
  if p_limit is null or p_limit < 1 or p_limit > 100 then
    raise exception 'Result limit must be between 1 and 100';
  end if;

  return query
  select ranked.id
  from (
    select
      pp.id,
      6371.0 * 2.0 * asin(sqrt(least(1.0::double precision,
        power(sin(radians(location.latitude - p_lat) / 2.0), 2)
        + cos(radians(p_lat)) * cos(radians(location.latitude))
        * power(sin(radians(location.longitude - p_lon) / 2.0), 2)
      ))) as distance_km
    from public.professional_profiles pp
    join public.professional_private_locations location
      on location.professional_profile_id = pp.id
    where pp.published
      and pp.verification_status = 'VERIFIED'
      and pp.availability = 'AVAILABLE'
      and (
        pp.provider_type <> 'COMPANY'
        or pp.company_trial_ends_at > now()
        or exists (
          select 1
          from public.subscriptions subscription
          join public.subscription_plans plan on plan.id = subscription.plan_id
          where subscription.user_id = pp.user_id
            and subscription.status = 'ACTIVE'
            and (subscription.expires_at is null or subscription.expires_at > now())
            and plan.audience = 'COMPANY'
        )
      )
  ) ranked
  order by ranked.distance_km, ranked.id
  limit p_limit;
end;
$$;

drop policy if exists "public provider read" on public.professional_profiles;
create policy "public provider read" on public.professional_profiles
  for select using (
    published and (
      provider_type <> 'COMPANY'
      or company_trial_ends_at > now()
      or exists (
        select 1
        from public.subscriptions subscription
        join public.subscription_plans plan on plan.id = subscription.plan_id
        where subscription.user_id = professional_profiles.user_id
          and subscription.status = 'ACTIVE'
          and (subscription.expires_at is null or subscription.expires_at > now())
          and plan.audience = 'COMPANY'
      )
    )
  );
