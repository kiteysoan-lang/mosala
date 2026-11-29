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
  if p_status is null or p_status not in ('VERIFIED', 'REJECTED') then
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
      published = false
  where id = v_profile_id;

  insert into public.audit_logs (actor_id, action, target_type, target_id)
  values (auth.uid(), 'verification_' || lower(p_status::text), 'verification_record', p_record_id::text);
end;
$$;

create or replace function public.admin_set_provider_verification(
  p_profile_id uuid,
  p_status public.verification_status,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_record_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Administrator access required';
  end if;
  if p_status is null or p_status not in ('VERIFIED', 'REJECTED') then
    raise exception 'Unsupported verification decision';
  end if;

  update public.professional_profiles
  set verification_status = p_status,
      published = false
  where id = p_profile_id;

  if not found then
    raise exception 'Provider profile not found';
  end if;

  select id
  into v_record_id
  from public.verification_records
  where professional_profile_id = p_profile_id
  order by submitted_at desc
  limit 1;

  if v_record_id is null then
    insert into public.verification_records (
      professional_profile_id, status, reviewer_id, reason, reviewed_at
    )
    values (
      p_profile_id, p_status, auth.uid(), nullif(trim(p_reason), ''), now()
    )
    returning id into v_record_id;
  else
    update public.verification_records
    set status = p_status,
        reviewer_id = auth.uid(),
        reason = nullif(trim(p_reason), ''),
        reviewed_at = now()
    where id = v_record_id;
  end if;

  insert into public.audit_logs (actor_id, action, target_type, target_id)
  values (auth.uid(), 'verification_' || lower(p_status::text), 'professional_profile', p_profile_id::text);
end;
$$;

grant execute on function public.admin_set_provider_verification(uuid, public.verification_status, text) to authenticated;

create or replace function public.admin_set_provider_published(
  p_profile_id uuid,
  p_published boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status public.verification_status;
begin
  if not public.is_admin() then
    raise exception 'Administrator access required';
  end if;
  if p_published is null then
    raise exception 'Publication state is required';
  end if;

  select verification_status
  into v_status
  from public.professional_profiles
  where id = p_profile_id
  for update;

  if not found then
    raise exception 'Provider profile not found';
  end if;
  if p_published and v_status <> 'VERIFIED' then
    raise exception 'Verify the provider before publishing the profile';
  end if;

  update public.professional_profiles
  set published = p_published
  where id = p_profile_id;

  insert into public.audit_logs (actor_id, action, target_type, target_id)
  values (
    auth.uid(),
    case when p_published then 'provider_published' else 'provider_unpublished' end,
    'professional_profile',
    p_profile_id::text
  );
end;
$$;

grant execute on function public.admin_set_provider_published(uuid, boolean) to authenticated;
