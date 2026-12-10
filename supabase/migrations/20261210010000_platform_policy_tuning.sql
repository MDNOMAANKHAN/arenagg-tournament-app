-- ARENAGG platform policy and index tuning.
-- Consolidates overlapping permissive policies without widening access.
drop policy if exists achievements_admin_manage on public.achievements;
drop policy if exists achievements_public_verified on public.achievements;
create policy achievements_read on public.achievements for select to anon,authenticated using (status='verified' or public.is_admin() or user_id=(select auth.uid()));
create policy achievements_admin_insert on public.achievements for insert to authenticated with check (public.is_admin());
create policy achievements_admin_update on public.achievements for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy achievements_admin_delete on public.achievements for delete to authenticated using (public.is_admin());

drop policy if exists announcements_admin_manage on public.announcements;
drop policy if exists announcements_published_read on public.announcements;
create policy announcements_read on public.announcements for select to anon,authenticated using (status='published' or public.is_admin());
create policy announcements_admin_insert on public.announcements for insert to authenticated with check (public.is_admin());
create policy announcements_admin_update on public.announcements for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy announcements_admin_delete on public.announcements for delete to authenticated using (public.is_admin());

drop policy if exists seasons_admin_manage on public.seasons;
drop policy if exists seasons_public_read on public.seasons;
create policy seasons_read on public.seasons for select to anon,authenticated using (status <> 'archived' or public.is_admin());
create policy seasons_admin_insert on public.seasons for insert to authenticated with check (public.is_admin());
create policy seasons_admin_update on public.seasons for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy seasons_admin_delete on public.seasons for delete to authenticated using (public.is_admin());

drop policy if exists player_game_accounts_owner on public.player_game_accounts;
drop policy if exists player_game_accounts_admin on public.player_game_accounts;
create policy player_game_accounts_owner_or_admin on public.player_game_accounts for all to authenticated
using (user_id=(select auth.uid()) or public.is_admin())
with check (user_id=(select auth.uid()) or public.is_admin());

drop policy if exists prizes_finance_super_admin_write on public.prize_distributions;
create policy prizes_finance_super_admin_insert on public.prize_distributions for insert to authenticated with check (public.is_super_admin());
create policy prizes_finance_super_admin_update on public.prize_distributions for update to authenticated using (public.is_super_admin()) with check (public.is_super_admin());
create policy prizes_finance_super_admin_delete on public.prize_distributions for delete to authenticated using (public.is_super_admin());

drop policy if exists result_submissions_admin_insert on public.result_submissions;
drop policy if exists result_submissions_player_insert on public.result_submissions;
create policy result_submissions_submit on public.result_submissions for insert to authenticated with check (
  public.is_admin()
  or (
    submitted_by=(select auth.uid())
    and exists (
      select 1 from public.registration_members rm
      where rm.registration_id=result_submissions.registration_id
        and rm.player_user_id=(select auth.uid())
    )
  )
);

drop policy if exists leaderboard_admin_write on public.leaderboard_entries;
create policy leaderboard_admin_insert on public.leaderboard_entries for insert to authenticated with check (public.is_admin());
create policy leaderboard_admin_update on public.leaderboard_entries for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy leaderboard_admin_delete on public.leaderboard_entries for delete to authenticated using (public.is_admin());

-- Cover new foreign-key access paths and organizer queues.
create index if not exists achievements_team_id_idx on public.achievements(team_id);
create index if not exists achievements_tournament_id_idx on public.achievements(tournament_id);
create index if not exists achievements_user_id_idx on public.achievements(user_id);
create index if not exists achievements_verified_by_idx on public.achievements(verified_by);
create index if not exists announcements_created_by_idx on public.announcements(created_by);
create index if not exists leaderboard_entries_team_id_idx on public.leaderboard_entries(team_id);
create index if not exists platform_audit_events_actor_id_idx on public.platform_audit_events(actor_id);
create index if not exists player_game_accounts_game_id_idx on public.player_game_accounts(game_id);
create index if not exists prize_distributions_approved_by_idx on public.prize_distributions(approved_by);
create index if not exists prize_distributions_paid_by_idx on public.prize_distributions(paid_by);
create index if not exists prize_distributions_recipient_team_id_idx on public.prize_distributions(recipient_team_id);
create index if not exists prize_distributions_recipient_user_id_idx on public.prize_distributions(recipient_user_id);
create index if not exists prize_distributions_registration_id_idx on public.prize_distributions(registration_id);
create index if not exists prize_distributions_tournament_id_idx on public.prize_distributions(tournament_id);
create index if not exists registration_claims_user_id_idx on public.registration_claims(user_id);
create index if not exists registration_members_player_user_id_idx on public.registration_members(player_user_id);
create index if not exists registrations_team_id_idx on public.registrations(team_id);
create index if not exists result_submissions_match_id_idx on public.result_submissions(match_id);
create index if not exists result_submissions_registration_id_idx on public.result_submissions(registration_id);
create index if not exists result_submissions_registration_tournament_idx on public.result_submissions(registration_id,tournament_id);
create index if not exists tournament_disputes_opened_by_idx on public.tournament_disputes(opened_by);
create index if not exists tournament_disputes_registration_id_idx on public.tournament_disputes(registration_id);
create index if not exists tournament_disputes_result_submission_id_idx on public.tournament_disputes(result_submission_id);
create index if not exists tournament_disputes_resolved_by_idx on public.tournament_disputes(resolved_by);
