-- Replace this placeholder email in both places with the provider's MOSALA email.
do $$
declare
  target_user_id uuid;
begin
  select p.id
  into target_user_id
  from public.professional_profiles pp
  join public.profiles p on p.id = pp.user_id
  where lower(p.email) = lower('REPLACE_WITH_PROVIDER_EMAIL');

  if target_user_id is null then
    raise exception 'Aucun compte MOSALA trouve pour cet email.';
  end if;

  insert into public.user_roles (user_id, role)
  values (target_user_id, 'ADMIN'::public.app_role)
  on conflict (user_id, role) do nothing;
end;
$$;

select p.email, r.role
from public.profiles p
join public.user_roles r on r.user_id = p.id
join public.professional_profiles pp on pp.user_id = p.id
where lower(p.email) = lower('REPLACE_WITH_PROVIDER_EMAIL')
  and r.role = 'ADMIN'::public.app_role;
