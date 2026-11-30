-- Déploie MOSALA sur les provinces pilotes nationales demandées.
insert into public.provinces (country_id, name)
select c.id, province_name
from public.countries c
cross join (
  values ('Kongo-Central'), ('Kinshasa'), ('Katanga'), ('Lualaba')
) as seeded(province_name)
where c.code = 'CD'
on conflict (country_id, name) do nothing;

insert into public.cities (province_id, name)
select p.id, city_name
from public.provinces p
cross join (
  values
    ('Kinshasa'),
    ('Matadi'),
    ('Boma'),
    ('Mbanza-Ngungu'),
    ('Lubumbashi'),
    ('Kolwezi')
) as seeded(city_name)
where
  (p.name = 'Kinshasa' and city_name = 'Kinshasa')
  or (p.name = 'Kongo-Central' and city_name in ('Matadi', 'Boma', 'Mbanza-Ngungu'))
  or (p.name = 'Katanga' and city_name = 'Lubumbashi')
  or (p.name = 'Lualaba' and city_name = 'Kolwezi')
on conflict (province_id, name) do nothing;

update public.cities c
set latitude = seed.latitude, longitude = seed.longitude
from public.provinces p, (
  values
    ('Kinshasa', -4.3276::double precision, 15.3136::double precision),
    ('Lubumbashi', -11.6876::double precision, 27.5026::double precision),
    ('Kolwezi', -10.7167::double precision, 25.4667::double precision)
) as seed(name, latitude, longitude)
where c.province_id = p.id
  and c.name = seed.name
  and c.latitude is null
  and c.longitude is null;

alter table public.sponsored_listings
  add column if not exists title text,
  add column if not exists image_url text,
  add column if not exists destination_url text,
  add column if not exists advertiser_name text;

alter table public.professional_profiles
  add column if not exists photo_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('mosala-provider-photos', 'mosala-provider-photos', true, 240000, array['image/webp']),
  ('mosala-sponsored-banners', 'mosala-sponsored-banners', true, 240000, array['image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public read provider photos" on storage.objects;
create policy "public read provider photos"
  on storage.objects for select
  using (bucket_id = 'mosala-provider-photos');

drop policy if exists "public read sponsored banners" on storage.objects;
create policy "public read sponsored banners"
  on storage.objects for select
  using (bucket_id = 'mosala-sponsored-banners');

drop policy if exists "providers manage own photos" on storage.objects;
create policy "providers manage own photos"
  on storage.objects for all
  using (
    bucket_id = 'mosala-provider-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'mosala-provider-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "admins manage sponsored banners" on storage.objects;
create policy "admins manage sponsored banners"
  on storage.objects for all
  using (bucket_id = 'mosala-sponsored-banners' and public.is_admin())
  with check (bucket_id = 'mosala-sponsored-banners' and public.is_admin());
