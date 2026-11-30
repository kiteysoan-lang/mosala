alter table public.professional_locations
  add column if not exists id uuid;

update public.professional_locations
set id = gen_random_uuid()
where id is null;

alter table public.professional_locations
  alter column id set default gen_random_uuid(),
  alter column id set not null;

do $$
declare
  id_attribute smallint;
  has_id_primary_key boolean;
  primary_key_name text;
begin
  select attnum into id_attribute
  from pg_attribute
  where attrelid = 'public.professional_locations'::regclass
    and attname = 'id'
    and not attisdropped;

  select exists (
    select 1
    from pg_constraint
    where conrelid = 'public.professional_locations'::regclass
      and contype = 'p'
      and conkey = array[id_attribute]::smallint[]
  ) into has_id_primary_key;

  if not has_id_primary_key then
    for primary_key_name in
      select conname
      from pg_constraint
      where conrelid = 'public.professional_locations'::regclass
        and contype = 'p'
    loop
      execute format('alter table public.professional_locations drop constraint %I', primary_key_name);
    end loop;

    alter table public.professional_locations
      add constraint professional_locations_pkey primary key (id);
  end if;
end;
$$;

alter table public.professional_locations
  alter column neighborhood_id drop not null;

create unique index if not exists professional_locations_citywide_unique
  on public.professional_locations (professional_profile_id, city_id)
  where neighborhood_id is null;

create unique index if not exists professional_locations_neighborhood_unique
  on public.professional_locations (professional_profile_id, city_id, neighborhood_id)
  where neighborhood_id is not null;
