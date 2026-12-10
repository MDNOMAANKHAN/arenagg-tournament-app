-- Consolidate the remaining new-platform permissive policies and cover remaining FKs.
drop policy if exists teams_admin_all on public.teams;
drop policy if exists teams_public_read on public.teams;
drop policy if exists teams_member_create on public.teams;
drop policy if exists teams_creator_update on public.teams;
create policy teams_read on public.teams for select to anon,authenticated using (is_public=true or created_by=(select auth.uid()) or public.is_admin());
create policy teams_insert on public.teams for insert to authenticated with check (created_by=(select auth.uid()) or public.is_admin());
create policy teams_update on public.teams for update to authenticated using (created_by=(select auth.uid()) or public.is_admin()) with check (created_by=(select auth.uid()) or public.is_admin());
create policy teams_delete on public.teams for delete to authenticated using (public.is_admin());

drop policy if exists team_members_admin_manage on public.team_members;
drop policy if exists team_members_public_roster on public.team_members;
drop policy if exists team_members_self_read on public.team_members;
drop policy if exists team_members_creator_add_captain on public.team_members;
drop policy if exists team_members_creator_invite on public.team_members;
drop policy if exists team_members_accept_invite on public.team_members;
create policy team_members_read on public.team_members for select to anon,authenticated using (
  (status='active' and exists (select 1 from public.teams t where t.id=team_members.team_id and t.is_public=true))
  or user_id=(select auth.uid())
  or public.is_admin()
);
create policy team_members_insert on public.team_members for insert to authenticated with check (
  public.is_admin()
  or (
    user_id=(select auth.uid()) and role='captain' and status='active'
    and exists (select 1 from public.teams t where t.id=team_members.team_id and t.created_by=(select auth.uid()))
  )
  or (
    status='invited' and role in ('player','substitute')
    and exists (select 1 from public.teams t where t.id=team_members.team_id and t.created_by=(select auth.uid()))
  )
);
create policy team_members_update on public.team_members for update to authenticated
using (public.is_admin() or (user_id=(select auth.uid()) and status='invited'))
with check (public.is_admin() or (user_id=(select auth.uid()) and status in ('active','left') and role in ('player','substitute')));
create policy team_members_delete on public.team_members for delete to authenticated using (public.is_admin());

drop policy if exists tournament_seasons_admin_manage on public.tournament_seasons;
drop policy if exists tournament_seasons_public_read on public.tournament_seasons;
create policy tournament_seasons_read on public.tournament_seasons for select to anon,authenticated using (true);
create policy tournament_seasons_insert on public.tournament_seasons for insert to authenticated with check (public.is_admin());
create policy tournament_seasons_update on public.tournament_seasons for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy tournament_seasons_delete on public.tournament_seasons for delete to authenticated using (public.is_admin());

create index if not exists result_submissions_reviewed_by_idx on public.result_submissions(reviewed_by);
create index if not exists result_submissions_submitted_by_idx on public.result_submissions(submitted_by);
create index if not exists result_submissions_tournament_id_idx on public.result_submissions(tournament_id);
create index if not exists seasons_created_by_idx on public.seasons(created_by);
create index if not exists teams_created_by_idx on public.teams(created_by);
create index if not exists teams_game_id_idx on public.teams(game_id);
create index if not exists tournament_disputes_tournament_id_idx on public.tournament_disputes(tournament_id);
create index if not exists tournament_results_registration_id_idx on public.tournament_results(registration_id);
create index if not exists tournaments_created_by_idx on public.tournaments(created_by);
