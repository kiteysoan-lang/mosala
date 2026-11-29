alter table public.professional_profiles
  add column if not exists primary_category_id uuid references public.categories(id);

update public.professional_profiles pp
set primary_category_id = c.id
from public.categories c
where pp.primary_category_id is null
  and lower(btrim(pp.profession)) = lower(btrim(c.name));

create table if not exists public.category_suggestions (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid not null references public.profiles(id) on delete cascade,
  proposed_name text not null check (char_length(btrim(proposed_name)) between 2 and 100),
  description text,
  status text not null default 'PENDING' check (status in ('PENDING', 'APPROVED', 'REJECTED')),
  category_id uuid references public.categories(id),
  admin_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists category_suggestions_status_created_idx
  on public.category_suggestions (status, created_at desc);

alter table public.category_suggestions enable row level security;

drop policy if exists "users submit category suggestions" on public.category_suggestions;
create policy "users submit category suggestions"
  on public.category_suggestions for insert
  with check (submitted_by = auth.uid() and status = 'PENDING' and category_id is null);

drop policy if exists "users read own category suggestions" on public.category_suggestions;
create policy "users read own category suggestions"
  on public.category_suggestions for select
  using (submitted_by = auth.uid());

drop policy if exists "admins manage category suggestions" on public.category_suggestions;
create policy "admins manage category suggestions"
  on public.category_suggestions for all
  using (public.is_admin())
  with check (public.is_admin());

grant select, insert, update on public.category_suggestions to authenticated;

create or replace function public.review_category_suggestion(
  p_suggestion_id uuid,
  p_decision text,
  p_corrected_name text default null,
  p_slug text default null,
  p_description text default null,
  p_admin_note text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_suggestion public.category_suggestions%rowtype;
  v_category_id uuid;
  v_name text;
  v_slug text;
  v_description text;
begin
  if not public.is_admin() then
    raise exception 'Accès réservé à l’administration.';
  end if;

  if p_decision is null or p_decision not in ('APPROVED', 'REJECTED') then
    raise exception 'Décision invalide.';
  end if;

  select *
  into v_suggestion
  from public.category_suggestions
  where id = p_suggestion_id
  for update;

  if not found then
    raise exception 'Proposition de catégorie introuvable.';
  end if;

  if v_suggestion.status <> 'PENDING' then
    raise exception 'Cette proposition a déjà été traitée.';
  end if;

  if p_decision = 'APPROVED' then
    v_name := btrim(coalesce(p_corrected_name, v_suggestion.proposed_name));
    v_slug := lower(btrim(coalesce(p_slug, '')));
    v_description := nullif(btrim(coalesce(p_description, v_suggestion.description, '')), '');

    if char_length(v_name) not between 2 and 100
      or v_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then
      raise exception 'Nom ou identifiant de catégorie invalide.';
    end if;

    insert into public.categories (name, slug, description, icon)
    values (v_name, v_slug, v_description, 'Wrench')
    on conflict (slug) do nothing;

    select id into v_category_id
    from public.categories
    where slug = v_slug;

    if v_category_id is null then
      raise exception 'Impossible de créer ou retrouver la catégorie.';
    end if;
  end if;

  update public.category_suggestions
  set status = p_decision,
      category_id = v_category_id,
      admin_note = nullif(btrim(coalesce(p_admin_note, '')), ''),
      reviewed_by = auth.uid(),
      reviewed_at = now()
  where id = p_suggestion_id;
end;
$$;

grant execute on function public.review_category_suggestion(uuid, text, text, text, text, text) to authenticated;
