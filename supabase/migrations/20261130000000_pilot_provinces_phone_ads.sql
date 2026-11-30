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
