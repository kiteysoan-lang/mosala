-- Replace this email with the provider's MOSALA login email.
do $$
declare
  target_email text := 'REPLACE_WITH_PROVIDER_EMAIL';
  target_user_id uuid;
  target_metadata jsonb;
begin
  select u.id, u.email, u.raw_user_meta_data
  into target_user_id, target_email, target_metadata
  from auth.users u
  where lower(btrim(u.email)) = lower(btrim(target_email));

  if target_user_id is null then
    raise exception 'Aucun compte Supabase Auth trouve pour cet email.';
  end if;

  insert into public.profiles (id, email, first_name, last_name, phone, avatar_url)
  values (
    target_user_id,
    target_email,
    coalesce(
      nullif(target_metadata->>'first_name', ''),
      nullif(target_metadata->>'given_name', ''),
      nullif(split_part(coalesce(target_metadata->>'full_name', target_metadata->>'name', ''), ' ', 1), '')
    ),
    coalesce(
      nullif(target_metadata->>'last_name', ''),
      nullif(target_metadata->>'family_name', ''),
      nullif(regexp_replace(coalesce(target_metadata->>'full_name', target_metadata->>'name', ''), '^\S+\s*', ''), '')
    ),
    nullif(target_metadata->>'phone', ''),
    coalesce(target_metadata->>'avatar_url', target_metadata->>'picture')
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (target_user_id, 'ADMIN'::public.app_role)
  on conflict (user_id, role) do nothing;

  raise notice 'Role ADMIN accordé au compte %.', target_email;
end;
$$;
