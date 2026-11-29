drop policy if exists "admins manage disputes" on public.disputes;
drop policy if exists "admins read disputes" on public.disputes;
create policy "admins read disputes"
  on public.disputes for select
  using (public.is_admin());

drop policy if exists "admins resolve disputes" on public.disputes;
create policy "admins resolve disputes"
  on public.disputes for update
  using (public.is_admin())
  with check (public.is_admin());
