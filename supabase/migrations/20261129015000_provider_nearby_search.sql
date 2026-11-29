create table if not exists public.professional_private_locations (
  professional_profile_id uuid primary key references public.professional_profiles(id) on delete cascade,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  updated_at timestamptz not null default now()
);

alter table public.professional_private_locations enable row level security;

drop policy if exists "providers manage own private location" on public.professional_private_locations;
create policy "providers manage own private location"
  on public.professional_private_locations for all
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

revoke all on table public.professional_private_locations from anon, public;
grant select, insert, update, delete on table public.professional_private_locations to authenticated;

alter table public.cities
  add column if not exists latitude double precision,
  add column if not exists longitude double precision;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'cities_location_pair_check'
      and conrelid = 'public.cities'::regclass
  ) then
    alter table public.cities
      add constraint cities_location_pair_check
      check ((latitude is null) = (longitude is null));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'cities_latitude_check'
      and conrelid = 'public.cities'::regclass
  ) then
    alter table public.cities
      add constraint cities_latitude_check
      check (latitude is null or latitude between -90 and 90);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'cities_longitude_check'
      and conrelid = 'public.cities'::regclass
  ) then
    alter table public.cities
      add constraint cities_longitude_check
      check (longitude is null or longitude between -180 and 180);
  end if;
end;
$$;

update public.cities c
set latitude = seed.latitude, longitude = seed.longitude
from public.provinces p, (
  values
    ('Matadi', -5.8167::double precision, 13.4500::double precision),
    ('Boma', -5.8500::double precision, 13.0500::double precision),
    ('Mbanza-Ngungu', -5.2500::double precision, 14.8667::double precision)
) as seed(name, latitude, longitude)
where c.province_id = p.id
  and p.name = 'Kongo-Central'
  and c.name = seed.name
  and c.latitude is null
  and c.longitude is null;

create or replace function public.round_provider_location()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.latitude := round(new.latitude::numeric, 2)::double precision;
  new.longitude := round(new.longitude::numeric, 2)::double precision;
  return new;
end;
$$;

drop trigger if exists round_provider_location on public.professional_private_locations;
create trigger round_provider_location
  before insert or update of latitude, longitude
  on public.professional_private_locations
  for each row execute function public.round_provider_location();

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
  ) ranked
  order by ranked.distance_km, ranked.id
  limit p_limit;
end;
$$;

revoke all on function public.search_nearby_providers(double precision, double precision, integer) from public;
grant execute on function public.search_nearby_providers(double precision, double precision, integer) to anon, authenticated;

create or replace function public.find_nearest_city(
  p_lat double precision,
  p_lon double precision
)
returns table (city_id uuid, city_name text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if p_lat is null or p_lon is null or p_lat not between -90 and 90 or p_lon not between -180 and 180 then
    raise exception 'Invalid coordinates';
  end if;

  return query
  select ranked.id, ranked.name
  from (
    select
      c.id,
      c.name,
      6371.0 * 2.0 * asin(sqrt(least(1.0::double precision,
        power(sin(radians(c.latitude - p_lat) / 2.0), 2)
        + cos(radians(p_lat)) * cos(radians(c.latitude))
        * power(sin(radians(c.longitude - p_lon) / 2.0), 2)
      ))) as distance_km
    from public.cities c
    where c.is_active and c.latitude is not null and c.longitude is not null
  ) ranked
  where ranked.distance_km <= 50
  order by ranked.distance_km, ranked.id
  limit 1;
end;
$$;

revoke all on function public.find_nearest_city(double precision, double precision) from public;
grant execute on function public.find_nearest_city(double precision, double precision) to anon, authenticated;
