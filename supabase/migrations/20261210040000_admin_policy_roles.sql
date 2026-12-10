-- Keep administrator-only registration/result policies off the anon role.
drop policy if exists reg_admin_read on public.registrations;
create policy reg_admin_read on public.registrations for select to authenticated using (public.is_admin());
drop policy if exists reg_admin_upd on public.registrations;
create policy reg_admin_upd on public.registrations for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists res_admin on public.tournament_results;
create policy res_admin on public.tournament_results for all to authenticated using (public.is_admin()) with check (public.is_admin());
